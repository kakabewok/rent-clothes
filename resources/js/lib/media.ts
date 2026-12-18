export type MediaWidth = 240 | 400 | 640 | 960 | 1280;

/**
 * Resolve an optimized /media/{width}/{path} URL for local storage assets.
 * Leaves external URLs or already-rooted paths untouched.
 */
export function getMediaUrl(path?: string | null, width: MediaWidth = 640): string {
    if (!path) return '';
    if (path.startsWith('http://') || path.startsWith('https://') || path.startsWith('/')) {
        return path;
    }

    const cleanPath = path.replace(/^\/+/, '');
    return `/media/${width}/${cleanPath}`;
}

/**
 * Generate a responsive srcSet string for local storage assets.
 */
export function getMediaSrcSet(path?: string | null, widths: MediaWidth[] = [400, 640]): string | undefined {
    if (!path || path.startsWith('http://') || path.startsWith('https://') || path.startsWith('/')) {
        return undefined;
    }

    const cleanPath = path.replace(/^\/+/, '');
    return widths.map((w) => `/media/${w}/${cleanPath} ${w}w`).join(', ');
}
