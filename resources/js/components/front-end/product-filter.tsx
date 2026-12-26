import { Input } from '@/components/ui/input';
import { Brand, Color, ExtraFilter, Filter as filterType, Product, Type } from '@/types/models';
import { router, usePage } from '@inertiajs/react';
import axios from 'axios';
import { Check, Search, SlidersHorizontal, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import FilterWithChip from './filter-with-chip';

interface ProductFilterProps {
    brands: Brand[];
    colors: Color[];
    types: Type[];
    baseFilters: filterType;
}

const FILTER_KEYS = ['brand', 'color', 'size', 'type', 'minPrice', 'maxPrice', 'sortBy', 'direction'] as const;

const SIZE_LIST = [
    'Fit L',
    'Fit L-XL',
    'Fit M',
    'Fit M-L',
    'Fit S',
    'Fit S-M',
    'Fit XL',
    'Fit XL-XXL',
    'Fit XS',
    'Fit XS-S',
];

const ProductFilter = ({ baseFilters, brands, colors, types }: ProductFilterProps) => {
    const { url } = usePage();
    const [extraFilters, setExtraFilters] = useState<ExtraFilter | null>(null);
    const [showSearch, setShowSearch] = useState<boolean>(false);
    const [showFilter, setShowFilter] = useState<boolean>(false);

    const [suggestions, setSuggestions] = useState<Product[]>([]);
    const searchContainerRef = useRef<HTMLDivElement>(null);
    const [allProductsAvailable, setAllProductsAvailable] = useState<Product[]>([]);
    const hasFetchedProductsRef = useRef<boolean>(false);

    const sizeOptions = useMemo(
        () => [...SIZE_LIST].sort((a, b) => a.localeCompare(b)).map((size) => ({ id: size, name: size })),
        [],
    );

    useEffect(() => {
        if (!showSearch || hasFetchedProductsRef.current) return;

        const fetchProductsAvail = async () => {
            try {
                const res = await axios.get(`/api/products`, {
                    params: baseFilters,
                });
                setAllProductsAvailable(res.data as Product[]);
                hasFetchedProductsRef.current = true;
            } catch (error) {
                console.error('Error fetching products available:', error);
            }
        };

        fetchProductsAvail();
    }, [showSearch, baseFilters]);

    useEffect(() => {
        const queryString = url.includes('?') ? url.split('?')[1] : typeof window !== 'undefined' ? window.location.search : '';
        const params = new URLSearchParams(queryString);
        const filters: ExtraFilter = {};

        const numericArrayKeys = ['brand', 'color', 'type'] as const;

        numericArrayKeys.forEach((key) => {
            if (params.has(key)) {
                const raw = params.get(key) ?? '';
                const parsed = raw
                    .split(',')
                    .map((v) => Number(v.trim()))
                    .filter((n) => !Number.isNaN(n) && n > 0);
                if (parsed.length > 0) {
                    filters[key] = parsed;
                }
            }
        });

        if (params.has('size')) {
            const rawSize = params.get('size') ?? '';
            const parsedSizes = rawSize
                .split(',')
                .map((v) => v.trim())
                .filter(Boolean);
            if (parsedSizes.length > 0) {
                filters.size = parsedSizes;
            }
        }

        if (params.has('minPrice')) {
            const val = Number(params.get('minPrice'));
            if (!Number.isNaN(val)) filters.minPrice = val;
        }

        if (params.has('maxPrice')) {
            const val = Number(params.get('maxPrice'));
            if (!Number.isNaN(val)) filters.maxPrice = val;
        }

        if (params.has('sortBy')) {
            filters.sortBy = params.get('sortBy') ?? undefined;
        }

        if (params.has('direction')) {
            const dir = params.get('direction');
            if (dir === 'asc' || dir === 'desc' || dir === '2') {
                filters.direction = dir;
            }
        }

        if (params.get('available') === 'true') {
            filters.available = true;
        }

        if (params.has('search')) {
            filters.search = params.get('search') ?? '';
        }

        setExtraFilters(filters);
    }, [url]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const query = e.target.value;
        setExtraFilters({ ...extraFilters, search: query });

        if (query.length > 0) {
            const filteredSuggestions = allProductsAvailable.filter((product: Product) => product.name.toLowerCase().includes(query.toLowerCase()));
            setSuggestions(filteredSuggestions);
        } else {
            setSuggestions([]);
        }
    };

    const handleSuggestionClick = (productName: string) => {
        setExtraFilters({ ...extraFilters, search: productName });
        setSuggestions([]);
    };

    const handlePriceChange = (e: React.ChangeEvent<HTMLInputElement>, key: 'minPrice' | 'maxPrice') => {
        const rawValue = e.target.value;

        if (rawValue === '') {
            setExtraFilters({ ...extraFilters, [key]: null });
            return;
        }

        const numberValue = parseInt(rawValue, 10);

        if (isNaN(numberValue)) {
            setExtraFilters({ ...extraFilters, [key]: null });
            return;
        }

        setExtraFilters({
            ...extraFilters,
            [key]: Math.max(numberValue, 0),
        });
    };

    const applyFilter = () => {
        const currentParams = new URLSearchParams(window.location.search);

        Object.entries(extraFilters || {}).forEach(([key, value]) => {
            if (Array.isArray(value)) {
                if (value.length > 0) {
                    currentParams.set(key, value.join(','));
                } else {
                    currentParams.delete(key);
                }
            } else if (value !== null && value !== undefined && value !== '') {
                currentParams.set(key, String(value));
            } else {
                currentParams.delete(key);
            }
        });

        currentParams.set('page', '1');

        const nextUrl = `${window.location.pathname}?${currentParams.toString()}`;

        router.get(
            nextUrl,
            {},
            {
                preserveScroll: true,
                preserveState: true,
                replace: true,
            },
        );
    };

    const clearFilter = () => {
        const params = new URLSearchParams(window.location.search);

        FILTER_KEYS.forEach((key) => params.delete(key));

        setExtraFilters({ available: extraFilters?.available, search: extraFilters?.search });

        const cleanUrl = `${window.location.pathname}?${params.toString()}`;
        router.visit(cleanUrl, {
            preserveScroll: true,
            preserveState: true,
            replace: true,
        });
    };

    const toggleAvailableOnly = (checked: boolean) => {
        const params = new URLSearchParams(window.location.search);

        if (checked) {
            params.set('available', 'true');
        } else {
            params.delete('available');
        }
        params.set('page', '1');

        router.visit(`${window.location.pathname}?${params.toString()}`, {
            method: 'get',
            preserveState: true,
            replace: true,
        });
    };

    const isFilterActive = !!(
        (extraFilters?.brand && extraFilters.brand.length > 0) ||
        (extraFilters?.size && extraFilters.size.length > 0) ||
        (extraFilters?.color && extraFilters.color.length > 0) ||
        (extraFilters?.type && extraFilters.type.length > 0) ||
        extraFilters?.minPrice != null ||
        extraFilters?.maxPrice != null ||
        extraFilters?.sortBy
    );

    const isAvailActive = !!(extraFilters?.available && extraFilters.available === true);

    const isSearchActive = !!(extraFilters?.search && extraFilters.search.trim() !== '');

    return (
        <section aria-label="Filter dan Pencarian Produk" className="mt-1 lg:mt-1 w-full px-4 md:px-12 lg:px-16">
            <div className="mx-auto w-full max-w-5xl">
                {/* Pill control bar matching reference */}
                <div className="grid w-full grid-cols-3 divide-x divide-[#DFCFC4] rounded-full bg-[#FAF2EB] py-2.5 shadow-2xs md:py-3.5">
                    <label className="flex cursor-pointer items-center justify-center gap-1.5 px-2 text-center select-none sm:gap-2.5 sm:px-4">
                        <input
                            type="checkbox"
                            checked={isAvailActive}
                            onChange={(e) => {
                                setExtraFilters({ ...extraFilters, available: e.target.checked });
                                toggleAvailableOnly(e.target.checked);
                            }}
                            className="sr-only"
                        />
                        <span
                            className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-[4px] border-[1.5px] transition-colors sm:h-[18px] sm:w-[18px] ${isAvailActive ? 'border-[#8B5E4B] bg-[#8B5E4B] text-white' : 'border-[#8B5E4B] bg-transparent text-transparent'
                                }`}
                        >
                            <Check className="h-3 w-3 stroke-[3]" />
                        </span>
                        <span className="font-display truncate text-[13px] font-medium text-[#2E2522] sm:text-base lg:text-lg">
                            Available Only
                        </span>
                    </label>

                    <button
                        type="button"
                        onClick={() => setShowFilter((prev) => !prev)}
                        aria-expanded={showFilter}
                        className="flex cursor-pointer items-center justify-center gap-1.5 px-2 transition-opacity hover:opacity-80 sm:gap-2.5 sm:px-4"
                    >
                        <SlidersHorizontal className="h-4 w-4 shrink-0 text-[#8B5E4B] sm:h-[18px] sm:w-[18px]" />
                        <span className="font-display text-[13px] font-medium text-[#2E2522] sm:text-base lg:text-lg">Filter</span>
                        {isFilterActive && <span className="h-2 w-2 shrink-0 rounded-full bg-[#8B5E4B]" aria-label="Filter aktif" />}
                    </button>

                    <button
                        type="button"
                        onClick={() => setShowSearch((prev) => !prev)}
                        aria-expanded={showSearch}
                        className="flex cursor-pointer items-center justify-center gap-1.5 px-2 transition-opacity hover:opacity-80 sm:gap-2.5 sm:px-4"
                    >
                        <Search className="h-4 w-4 shrink-0 text-[#8B5E4B] sm:h-[18px] sm:w-[18px]" />
                        <span className="font-display text-[13px] font-medium text-[#2E2522] sm:text-base lg:text-lg">Search</span>
                        {isSearchActive && <span className="h-2 w-2 shrink-0 rounded-full bg-[#8B5E4B]" aria-label="Pencarian aktif" />}
                    </button>
                </div>

                {/* Search panel */}
                <div
                    className={`transition-all duration-300 ${showSearch ? 'pointer-events-auto mt-3 max-h-24 opacity-100' : 'pointer-events-none max-h-0 overflow-hidden opacity-0'
                        }`}
                >
                    <div className="relative mx-auto w-full" ref={searchContainerRef}>
                        <input
                            type="text"
                            placeholder="Cari produk..."
                            value={extraFilters?.search || ''}
                            onChange={handleInputChange}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                    e.preventDefault();
                                    setSuggestions([]);
                                    applyFilter();
                                }
                            }}
                            className={`${extraFilters?.search ? 'border-[#A27163]' : 'border-[#E6D9CE]'
                                } font-dm-sans w-full rounded-xl border bg-[#FAF2EB]/70 py-2.5 pr-22 pl-4 text-sm text-[#2E2522] shadow-none transition-colors placeholder:text-[#9A8E86] focus:border-[#A27163] focus:ring-1 focus:ring-[#A27163] focus:outline-none`}
                        />

                        {extraFilters?.search && (
                            <button
                                type="button"
                                onClick={() => {
                                    setExtraFilters({ ...extraFilters, search: '' });
                                    setSuggestions([]);
                                }}
                                aria-label="Hapus pencarian"
                                className="absolute top-1/2 right-13 -translate-y-1/2 cursor-pointer text-slate-500 transition hover:text-slate-800"
                            >
                                <X size={17} />
                            </button>
                        )}

                        <button
                            type="button"
                            onClick={() => {
                                setSuggestions([]);
                                applyFilter();
                            }}
                            aria-label="Cari produk"
                            className="absolute top-1/2 right-1.5 flex h-8 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg bg-[#8B5E4B] text-white transition-colors hover:bg-[#744D3D]"
                        >
                            <Search size={15} />
                        </button>

                        {suggestions && suggestions.length > 0 && (
                            <ul className="font-dm-sans absolute top-full left-0 z-[9999] mt-2 max-h-60 w-full overflow-y-auto rounded-xl border border-[#E6D9CE] bg-white shadow-md">
                                {suggestions.map((product, i) => (
                                    <li
                                        key={i}
                                        onClick={() => handleSuggestionClick(product.name)}
                                        className="cursor-pointer px-4 py-2 text-sm text-slate-700 hover:bg-[#FAF2EB] hover:text-[#2E2522]"
                                    >
                                        {product.name}
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                </div>

                {/* Filter panel */}
                <div
                    className={`overflow-hidden transition-all duration-300 ${showFilter ? 'mt-3 max-h-[600px] opacity-100' : 'max-h-0 opacity-0'
                        }`}
                >
                    <div className="rounded-2xl border border-[#EADFD6] bg-[#FAF2EB]/70 p-3.5 sm:p-5">
                        <div className="font-dm-sans grid grid-cols-2 gap-2.5 md:grid-cols-3 md:gap-3">
                            {/* price mobile */}
                            <Input
                                type="number"
                                placeholder="Min. Price"
                                value={extraFilters?.minPrice != null ? Math.max(extraFilters.minPrice, 0) : ''}
                                onChange={(e) => handlePriceChange(e, 'minPrice')}
                                className={`${extraFilters?.minPrice || extraFilters?.minPrice == 0 ? 'border-[#A27163]' : 'border-[#E6D9CE]'
                                    } h-10 w-full rounded-xl border bg-white px-3 text-[13px] text-[#2E2522] shadow-none [color-scheme:light] transition-colors placeholder:text-[#9A8E86] focus-visible:border-[#A27163] focus-visible:ring-1 focus-visible:ring-[#A27163] dark:bg-white dark:text-[#2E2522] md:hidden`}
                            />

                            <Input
                                type="number"
                                placeholder="Max. Price"
                                value={extraFilters?.maxPrice != null ? Math.max(extraFilters.maxPrice, 0) : ''}
                                onChange={(e) => handlePriceChange(e, 'maxPrice')}
                                className={`${extraFilters?.maxPrice || extraFilters?.maxPrice == 0 ? 'border-[#A27163]' : 'border-[#E6D9CE]'
                                    } h-10 w-full rounded-xl border bg-white px-3 text-[13px] text-[#2E2522] shadow-none [color-scheme:light] transition-colors placeholder:text-[#9A8E86] focus-visible:border-[#A27163] focus-visible:ring-1 focus-visible:ring-[#A27163] dark:bg-white dark:text-[#2E2522] md:hidden`}
                            />

                            {/* price desktop */}
                            <div className="hidden grid-cols-2 gap-2.5 md:grid">
                                <Input
                                    type="number"
                                    placeholder="Min. Price"
                                    value={extraFilters?.minPrice != null ? Math.max(extraFilters.minPrice, 0) : ''}
                                    onChange={(e) => handlePriceChange(e, 'minPrice')}
                                    className={`${extraFilters?.minPrice || extraFilters?.minPrice == 0 ? 'border-[#A27163]' : 'border-[#E6D9CE]'
                                        } h-10 w-full rounded-xl border bg-white px-2 lg:px-3 text-[13px] text-[#2E2522] shadow-none [color-scheme:light] transition-colors placeholder:text-[#9A8E86] focus-visible:border-[#A27163] focus-visible:ring-1 focus-visible:ring-[#A27163] dark:bg-white dark:text-[#2E2522] lg:placeholder:text-sm placeholder:text-[13px]`}
                                />

                                <Input
                                    type="number"
                                    placeholder="Max. Price"
                                    value={extraFilters?.maxPrice != null ? Math.max(extraFilters.maxPrice, 0) : ''}
                                    onChange={(e) => handlePriceChange(e, 'maxPrice')}
                                    className={`${extraFilters?.maxPrice || extraFilters?.maxPrice == 0 ? 'border-[#A27163]' : 'border-[#E6D9CE]'
                                        } h-10 w-full rounded-xl border bg-white px-2 lg:px-3 text-[13px] text-[#2E2522] shadow-none [color-scheme:light] transition-colors placeholder:text-[#9A8E86] focus-visible:border-[#A27163] focus-visible:ring-1 focus-visible:ring-[#A27163] dark:bg-white dark:text-[#2E2522] lg:placeholder:text-sm placeholder:text-[13px]`}
                                />
                            </div>

                            {/* Brands (Multi-select + Search + A-Z) */}
                            <FilterWithChip<number>
                                label="All Brands"
                                searchPlaceholder="Cari brand..."
                                options={brands}
                                value={extraFilters?.brand ?? []}
                                onChange={(val) => setExtraFilters((prev) => ({ ...prev, brand: val }))}
                            />

                            {/* Colors (Multi-select + Search + A-Z) */}
                            <FilterWithChip<number>
                                label="All Colour"
                                searchPlaceholder="Cari warna..."
                                options={colors}
                                value={extraFilters?.color ?? []}
                                onChange={(val) => setExtraFilters((prev) => ({ ...prev, color: val }))}
                            />

                            {/* Types (Multi-select + Search + A-Z) */}
                            <FilterWithChip<number>
                                label="All Types"
                                searchPlaceholder="Cari tipe..."
                                options={types}
                                value={extraFilters?.type ?? []}
                                onChange={(val) => setExtraFilters((prev) => ({ ...prev, type: val }))}
                            />

                            {/* Sizes (Multi-select + Search + A-Z) */}
                            <FilterWithChip<string>
                                label="All Sizes"
                                searchPlaceholder="Cari ukuran..."
                                options={sizeOptions}
                                value={extraFilters?.size ?? []}
                                onChange={(val) => setExtraFilters((prev) => ({ ...prev, size: val }))}
                            />

                            {/* Sort */}
                            <select
                                value={extraFilters?.sortBy ? `${extraFilters.sortBy}:${extraFilters.direction || ''}` : ''}
                                onChange={(e) => {
                                    const [sortBy, direction] = e.target.value.split(':');
                                    setExtraFilters({
                                        ...extraFilters,
                                        sortBy: sortBy || undefined,
                                        direction: ['asc', 'desc', '2'].includes(direction) ? direction : undefined,
                                    });
                                }}
                                className={`${extraFilters?.sortBy ? 'border-[#A27163]' : 'border-[#E6D9CE]'
                                    } scrollbar-hide col-span-2 h-10 w-full cursor-pointer overflow-x-auto rounded-xl border bg-white px-3 text-[13px] text-[#2E2522] shadow-none [color-scheme:light] transition-colors focus:border-[#A27163] focus:ring-1 focus:ring-[#A27163] focus:outline-none md:col-span-1`}
                            >
                                <option value="">Sort By</option>
                                <option value="price_after_discount:asc">Price: Low-High</option>
                                <option value="price_after_discount:desc">Price: High-Low</option>
                                <option value="name:asc">Name: A-Z</option>
                                <option value="stock:2">Stock: 2 Pcs (Available Only)</option>
                            </select>

                            <div className="col-span-full mt-1 flex w-full items-center justify-center gap-2.5">
                                <button
                                    type="button"
                                    onClick={applyFilter}
                                    className="w-full cursor-pointer rounded-xl bg-[#7D5748] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#6A483B]"
                                >
                                    Apply
                                </button>
                                <button
                                    type="button"
                                    onClick={clearFilter}
                                    className="w-full cursor-pointer rounded-xl bg-[#DFD5CA] px-4 py-2.5 text-sm font-medium text-[#3D3430] transition-colors hover:bg-[#D2C6B8]"
                                >
                                    Clear
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default ProductFilter;
