<?php

use Illuminate\Support\Facades\Storage;

it('resizes and caches webp images with immutable cache headers', function () {
    Storage::fake('public');

    $im = imagecreatetruecolor(1200, 900);
    $color = imagecolorallocate($im, 162, 113, 99);
    imagefill($im, 0, 0, $color);

    $sourcePath = Storage::disk('public')->path('banners/test-banner.jpg');
    @mkdir(dirname($sourcePath), 0755, true);
    imagejpeg($im, $sourcePath, 90);
    imagedestroy($im);

    $response = $this->withHeaders(['Accept' => 'image/webp,*/*'])
        ->get('/media/400/banners/test-banner.jpg');

    $response->assertStatus(200);
    expect($response->headers->get('Content-Type'))->toBe('image/webp');
    expect($response->headers->get('Cache-Control'))->toContain('max-age=31536000');
    expect($response->headers->get('Vary'))->toContain('Accept');

    $cachedFile = Storage::disk('public')->path('_media/400/webp/banners/test-banner.webp');
    expect(is_file($cachedFile))->toBeTrue();

    $size = getimagesize($cachedFile);
    expect($size[0])->toBe(400);
    expect($size[1])->toBe(300);

    // Second request supports ETag 304
    $etag = $response->headers->get('ETag');
    $this->withHeaders([
        'Accept' => 'image/webp,*/*',
        'If-None-Match' => $etag,
    ])->get('/media/400/banners/test-banner.jpg')->assertStatus(304);
});

it('rejects disallowed widths and path traversal attempts', function () {
    Storage::fake('public');

    $this->get('/media/999/banners/test.jpg')->assertStatus(404);
    $this->get('/media/400/../.env')->assertStatus(404);
    $this->get('/media/400/banners/missing.jpg')->assertStatus(404);
});
