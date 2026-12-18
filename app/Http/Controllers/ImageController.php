<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\Response;

class ImageController extends Controller
{
    private const ALLOWED_WIDTHS = [240, 400, 640, 960, 1280];

    public function show(Request $request, int $width, string $path): Response
    {
        if (!in_array($width, self::ALLOWED_WIDTHS, true)) {
            abort(404);
        }

        $cleanPath = ltrim($path, '/');
        if ($cleanPath === '' || str_contains($cleanPath, '..') || str_contains($cleanPath, '\\')) {
            abort(404);
        }

        $disk = Storage::disk('public');
        if (!$disk->exists($cleanPath)) {
            abort(404);
        }

        $sourcePath = $disk->path($cleanPath);
        if (!is_file($sourcePath)) {
            abort(404);
        }

        $acceptsWebp = str_contains((string) $request->header('Accept', ''), 'image/webp') && function_exists('imagewebp');
        $sourceExt = strtolower(pathinfo($cleanPath, PATHINFO_EXTENSION));
        $targetFormat = $acceptsWebp ? 'webp' : ($sourceExt === 'png' ? 'png' : 'jpeg');

        $cacheRelPath = "_media/{$width}/{$targetFormat}/" . preg_replace('/\.[^.]+$/', ".{$targetFormat}", $cleanPath);
        $cacheFullPath = $disk->path($cacheRelPath);

        $sourceMtime = filemtime($sourcePath) ?: time();
        $cacheValid = is_file($cacheFullPath) && (filemtime($cacheFullPath) ?: 0) >= $sourceMtime;

        if (!$cacheValid) {
            if (!$this->generateOptimizedImage($sourcePath, $cacheFullPath, $width, $targetFormat)) {
                return $this->serveFileWithCacheHeaders($request, $sourcePath, $this->guessMimeType($sourceExt), $sourceMtime);
            }
        }

        $mime = match ($targetFormat) {
            'webp' => 'image/webp',
            'png' => 'image/png',
            default => 'image/jpeg',
        };

        $cacheMtime = filemtime($cacheFullPath) ?: $sourceMtime;

        return $this->serveFileWithCacheHeaders($request, $cacheFullPath, $mime, $cacheMtime);
    }

    private function generateOptimizedImage(string $sourcePath, string $destPath, int $targetWidth, string $format): bool
    {
        if (!extension_loaded('gd')) {
            return false;
        }

        $info = @getimagesize($sourcePath);
        if (!$info || empty($info[0]) || empty($info[1])) {
            return false;
        }

        [$origWidth, $origHeight, $imageType] = $info;

        $srcImage = match ($imageType) {
            IMAGETYPE_JPEG => @imagecreatefromjpeg($sourcePath),
            IMAGETYPE_PNG => @imagecreatefrompng($sourcePath),
            IMAGETYPE_WEBP => function_exists('imagecreatefromwebp') ? @imagecreatefromwebp($sourcePath) : false,
            IMAGETYPE_GIF => @imagecreatefromgif($sourcePath),
            default => false,
        };

        if (!$srcImage) {
            return false;
        }

        if ($imageType === IMAGETYPE_JPEG && function_exists('exif_read_data')) {
            $exif = @exif_read_data($sourcePath);
            $orientation = (int) ($exif['Orientation'] ?? 1);
            $srcImage = match ($orientation) {
                3 => imagerotate($srcImage, 180, 0) ?: $srcImage,
                6 => imagerotate($srcImage, -90, 0) ?: $srcImage,
                8 => imagerotate($srcImage, 90, 0) ?: $srcImage,
                default => $srcImage,
            };
            $origWidth = imagesx($srcImage);
            $origHeight = imagesy($srcImage);
        }

        $newWidth = min($targetWidth, $origWidth);
        $newHeight = max(1, (int) round(($origHeight / $origWidth) * $newWidth));

        $destImage = imagecreatetruecolor($newWidth, $newHeight);
        if (!$destImage) {
            imagedestroy($srcImage);
            return false;
        }

        if (in_array($format, ['webp', 'png'], true)) {
            imagealphablending($destImage, false);
            imagesavealpha($destImage, true);
            $transparent = imagecolorallocatealpha($destImage, 0, 0, 0, 127);
            imagefilledrectangle($destImage, 0, 0, $newWidth, $newHeight, $transparent);
        }

        imagecopyresampled($destImage, $srcImage, 0, 0, 0, 0, $newWidth, $newHeight, $origWidth, $origHeight);

        $dir = dirname($destPath);
        if (!is_dir($dir)) {
            @mkdir($dir, 0755, true);
        }

        $saved = match ($format) {
            'webp' => @imagewebp($destImage, $destPath, 80),
            'png' => @imagepng($destImage, $destPath, 6),
            default => @imagejpeg($destImage, $destPath, 82),
        };

        imagedestroy($srcImage);
        imagedestroy($destImage);

        return (bool) $saved && is_file($destPath);
    }

    private function serveFileWithCacheHeaders(Request $request, string $filePath, string $mimeType, int $mtime): Response
    {
        $etag = '"' . md5($filePath . '|' . $mtime . '|' . (filesize($filePath) ?: 0)) . '"';
        $headers = [
            'Content-Type' => $mimeType,
            'Cache-Control' => 'public, max-age=31536000, immutable',
            'Vary' => 'Accept',
            'ETag' => $etag,
            'Last-Modified' => gmdate('D, d M Y H:i:s', $mtime) . ' GMT',
        ];

        if (trim((string) $request->header('If-None-Match', '')) === $etag) {
            return response('', 304, $headers);
        }

        if (class_exists(\Livewire\Features\SupportDisablingBackButtonCache\SupportDisablingBackButtonCache::class)) {
            \Livewire\Features\SupportDisablingBackButtonCache\SupportDisablingBackButtonCache::$disableBackButtonCache = false;
        }

        $response = response()->file($filePath, $headers);
        $response->setPublic();
        $response->setMaxAge(31536000);
        $response->headers->addCacheControlDirective('immutable');

        return $response;
    }

    private function guessMimeType(string $ext): string
    {
        return match ($ext) {
            'png' => 'image/png',
            'webp' => 'image/webp',
            'gif' => 'image/gif',
            default => 'image/jpeg',
        };
    }
}
