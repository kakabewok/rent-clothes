import { Filter } from '@/types/models';

const CATALOG_QUERY_STORAGE_KEY = 'qatiarent_catalog_query';
const SCHEDULE_PARAM_KEYS = ['useByDate', 'duration', 'city', 'shippingType'] as const;

/**
 * Persist the active catalog query string in sessionStorage before navigating to a subpage.
 */
export function saveCatalogQuery(search?: string): void {
    if (typeof window === 'undefined') return;

    try {
        const query = search ?? window.location.search;
        if (query) {
            window.sessionStorage.setItem(CATALOG_QUERY_STORAGE_KEY, query);
        }
    } catch {
        // Ignore storage errors (e.g. restricted browsing mode)
    }
}

/**
 * Retrieve the previously saved catalog query string from sessionStorage.
 */
export function getSavedCatalogQuery(): string | null {
    if (typeof window === 'undefined') return null;

    try {
        return window.sessionStorage.getItem(CATALOG_QUERY_STORAGE_KEY);
    } catch {
        return null;
    }
}

/**
 * Update only the schedule parameters inside the saved catalog query, if one exists.
 */
export function syncScheduleToSavedCatalogQuery(schedule: Partial<Filter>): void {
    if (typeof window === 'undefined') return;

    const saved = getSavedCatalogQuery();
    if (!saved) return;

    try {
        const params = new URLSearchParams(saved);
        SCHEDULE_PARAM_KEYS.forEach((key) => {
            const value = schedule[key];
            if (value !== undefined && value !== null && String(value) !== '') {
                params.set(key, String(value));
            }
        });
        window.sessionStorage.setItem(CATALOG_QUERY_STORAGE_KEY, `?${params.toString()}`);
    } catch {
        // Ignore storage errors
    }
}

/**
 * Build a URLSearchParams instance containing only the 4 schedule parameters.
 */
export function buildScheduleParams(baseFilters: Filter): URLSearchParams {
    const params = new URLSearchParams();

    SCHEDULE_PARAM_KEYS.forEach((key) => {
        const value = baseFilters[key];
        if (value !== undefined && value !== null && String(value) !== '') {
            params.set(key, String(value));
        }
    });

    return params;
}

/**
 * Build the dedicated Product Detail URL: /detail/{code}?useByDate=...&duration=...&city=...&shippingType=...
 */
export function buildProductDetailUrl(code: string, baseFilters: Filter): string {
    const params = buildScheduleParams(baseFilters);
    const query = params.toString();

    return `/detail/${encodeURIComponent(code)}${query ? `?${query}` : ''}`;
}

/**
 * Resolve the catalog return URL, restoring saved filter/page state from sessionStorage when available.
 */
export function getBackToCatalogUrl(baseFilters: Filter): string {
    const saved = getSavedCatalogQuery();

    if (saved) {
        const params = new URLSearchParams(saved);
        // Keep schedule params in sync with current filters (e.g. if changed via Cek Jadwal)
        SCHEDULE_PARAM_KEYS.forEach((key) => {
            const value = baseFilters[key];
            if (value !== undefined && value !== null && String(value) !== '') {
                params.set(key, String(value));
            }
        });

        const query = params.toString();
        return query ? `/?${query}` : '/';
    }

    const fallbackQuery = buildScheduleParams(baseFilters).toString();
    return fallbackQuery ? `/?${fallbackQuery}` : '/';
}
