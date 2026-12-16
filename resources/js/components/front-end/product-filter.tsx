import { Input } from '@/components/ui/input';
import { Brand, Color, ExtraFilter, Filter as filterType, Product, Type } from '@/types/models';
import { router, usePage } from '@inertiajs/react';
import axios from 'axios';
import { Filter, Search, X } from 'lucide-react';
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

    const sizeOptions = useMemo(
        () => [...SIZE_LIST].sort((a, b) => a.localeCompare(b)).map((size) => ({ id: size, name: size })),
        [],
    );

    useEffect(() => {
        const fetchProductsAvail = async () => {
            try {
                const res = await axios.get(`/api/products`, {
                    params: baseFilters,
                });
                setAllProductsAvailable(res.data as Product[]);
            } catch (error) {
                console.error('Error fetching products available:', error);
            }
        };

        fetchProductsAvail();
    }, [baseFilters]);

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
            if (dir === 'asc' || dir === 'desc') {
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
        <div className="mt-5 md:mt-10 flex items-center justify-center bg-[#FFFBF4] py-5 md:py-10">
            <div className="w-full px-5 md:max-w-2xl lg:max-w-3xl md:px-3">
                {/* control button */}
                <div className={`flex items-center justify-center gap-2`}>
                    <div
                        className={`${isAvailActive ? 'animate-slow-pulse bg-[#A27163]' : 'bg-[#A27163]'
                            } cursor-pointer bg-[#A27163] px-3 py-1 text-white transition duration-300 hover:bg-[#8d5a4d]`}
                    >
                        <div className="flex items-center justify-center gap-2 text-sm">
                            <input
                                type="checkbox"
                                checked={extraFilters?.available || false}
                                onChange={(e) => {
                                    setExtraFilters({ ...extraFilters, available: e.target.checked });
                                    toggleAvailableOnly(e.target.checked);
                                }}
                                className="h-3 w-3 cursor-pointer appearance-none bg-white transition-all checked:border-white checked:bg-white checked:before:block checked:before:text-center checked:before:leading-4 checked:before:text-slate-800 checked:before:content-['✔']"
                            />
                            <label>Available Only</label>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={() => setShowFilter((prev) => !prev)}
                        className={`cursor-pointer bg-[#A27163] px-3 py-1 text-white transition duration-300 hover:bg-[#8d5a4d] ${isFilterActive ? 'animate-slow-pulse bg-[#A27163]' : 'bg-[#A27163]'
                            }`}
                    >
                        <span className="flex items-center justify-center gap-1 text-sm">
                            <Filter size={13} />
                            Filter
                        </span>
                    </button>

                    <button
                        type="button"
                        onClick={() => setShowSearch((prev) => !prev)}
                        className={`${isSearchActive ? 'animate-slow-pulse bg-[#A27163]' : 'bg-[#A27163]'
                            } cursor-pointer bg-[#A27163] px-3 py-1 text-white transition duration-300 hover:bg-[#8d5a4d]`}
                    >
                        <span className="flex items-center justify-center gap-1 text-sm">
                            <Search size={13} />
                            Search
                        </span>
                    </button>
                </div>

                {/* Search */}
                <div
                    className={`transition-all duration-500 ${showSearch ? 'pointer-events-auto my-4 max-h-20 opacity-100' : 'pointer-events-none max-h-0 opacity-0'}`}
                >
                    <div className="relative w-full" ref={searchContainerRef}>
                        <input
                            type="text"
                            placeholder="Cari produk"
                            value={extraFilters?.search || ''}
                            onChange={handleInputChange}
                            className={`${extraFilters?.search ? 'border-[#A27163]' : 'border-white'} w-full border-2 bg-white px-3 py-2 text-sm text-slate-800 transition-all duration-400 focus:border-[#A27163] focus:ring-1 focus:ring-[#A27163] focus:outline-none`}
                        />

                        {extraFilters?.search && (
                            <button
                                type="button"
                                onClick={() => {
                                    setExtraFilters({ ...extraFilters, search: '' });
                                    setSuggestions([]);
                                }}
                                className="absolute top-1/2 right-14 -translate-y-1/2 cursor-pointer text-slate-700 transition hover:text-slate-800"
                            >
                                <X size={18} />
                            </button>
                        )}

                        <button
                            type="button"
                            onClick={() => {
                                applyFilter();
                            }}
                            className={`absolute top-1.5 right-1.5 flex h-[27px] w-10 cursor-pointer items-center justify-center bg-[#A27163] text-sm text-white transition duration-300 hover:bg-[#8d5a4d]`}
                        >
                            <Search size={15} />
                        </button>

                        {suggestions && suggestions.length > 0 && (
                            <ul className="absolute top-full left-0 z-[9999] mt-3 max-h-60 w-full overflow-y-auto border border-slate-300 bg-white shadow-sm">
                                {suggestions.map((product, i) => (
                                    <li
                                        key={i}
                                        onClick={() => handleSuggestionClick(product.name)}
                                        className="cursor-pointer px-4 py-2 text-sm text-slate-700 hover:bg-[#A27163] hover:text-white"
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
                    className={`grid grid-cols-2 gap-2 overflow-hidden transition-all duration-500 md:grid-cols-3 ${showFilter ? 'my-4 max-h-[500px] opacity-100' : 'max-h-0 opacity-0'
                        }`}
                >
                    {/* price mobile */}
                    <Input
                        type="number"
                        placeholder="Min. Price"
                        value={extraFilters?.minPrice != null ? Math.max(extraFilters.minPrice, 0) : ''}
                        onChange={(e) => handlePriceChange(e, 'minPrice')}
                        className={`${extraFilters?.minPrice || extraFilters?.minPrice == 0 ? 'border-[#A27163]' : 'border-white'} w-full rounded-none border-2 bg-white px-2 py-2 text-sm text-slate-800 shadow-none [color-scheme:light] transition-all duration-400 placeholder:text-slate-400 focus:border-[#A27163] focus:ring-1 focus:ring-[#A27163] focus:outline-none dark:bg-white dark:text-slate-800 md:hidden`}
                    />

                    <Input
                        type="number"
                        placeholder="Max. Price"
                        value={extraFilters?.maxPrice != null ? Math.max(extraFilters.maxPrice, 0) : ''}
                        onChange={(e) => handlePriceChange(e, 'maxPrice')}
                        className={`${extraFilters?.maxPrice || extraFilters?.maxPrice == 0 ? 'border-[#A27163]' : 'border-white'} w-full rounded-none border-2 bg-white px-2 py-2 text-sm text-slate-800 shadow-none [color-scheme:light] transition-all duration-400 placeholder:text-slate-400 focus:border-[#A27163] focus:ring-1 focus:ring-[#A27163] focus:outline-none dark:bg-white dark:text-slate-800 md:hidden`}
                    />

                    {/* price desktop */}
                    <div className="hidden grid-cols-1 gap-2 md:grid md:grid-cols-2">
                        <Input
                            type="number"
                            placeholder="Min. Price"
                            value={extraFilters?.minPrice != null ? Math.max(extraFilters.minPrice, 0) : ''}
                            onChange={(e) => handlePriceChange(e, 'minPrice')}
                            className={`${extraFilters?.minPrice || extraFilters?.minPrice == 0 ? 'border-[#A27163]' : 'border-white'} w-full rounded-none border-2 bg-white px-2 py-2 text-sm text-slate-800 shadow-none [color-scheme:light] transition-all duration-400 placeholder:text-slate-400 focus:border-[#A27163] focus:ring-1 focus:ring-[#A27163] focus:outline-none dark:bg-white dark:text-slate-800`}
                        />

                        <Input
                            type="number"
                            placeholder="Max. Price"
                            value={extraFilters?.maxPrice != null ? Math.max(extraFilters.maxPrice, 0) : ''}
                            onChange={(e) => handlePriceChange(e, 'maxPrice')}
                            className={`${extraFilters?.maxPrice || extraFilters?.maxPrice == 0 ? 'border-[#A27163]' : 'border-white'} w-full rounded-none border-2 bg-white px-2 py-2 text-sm text-slate-800 shadow-none [color-scheme:light] transition-all duration-400 placeholder:text-slate-400 focus:border-[#A27163] focus:ring-1 focus:ring-[#A27163] focus:outline-none dark:bg-white dark:text-slate-800`}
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
                                direction: direction === 'asc' || direction === 'desc' ? direction : undefined,
                            });
                        }}
                        className={`${extraFilters?.sortBy ? 'border-[#A27163]' : 'border-white'} scrollbar-hide col-span-2 w-full overflow-x-auto rounded-none border-2 bg-white px-2 py-2 text-sm text-slate-800 shadow-none transition-all duration-400 focus:border-[#A27163] focus:ring-1 focus:ring-[#A27163] focus:outline-none md:col-span-1`}
                    >
                        <option value="">Sort By</option>
                        <option value="price_after_discount:asc">Price: Low-High</option>
                        <option value="price_after_discount:desc">Price: High-Low</option>
                        <option value="name:asc">Name: A-Z</option>
                        <option value="stock:2">Stock: 2 Pcs (Available Only)</option>
                    </select>

                    <div className={`col-span-full mt-3 flex w-full items-center justify-center gap-2 transition-all duration-500`}>
                        <button
                            type="button"
                            onClick={applyFilter}
                            className="w-full cursor-pointer bg-[#A27163] px-3 py-2 text-white transition duration-300 hover:bg-[#905e51]"
                        >
                            Apply
                        </button>
                        <button
                            type="button"
                            onClick={clearFilter}
                            className="w-full cursor-pointer bg-[#bc8f83] px-3 py-2 text-white transition duration-300 hover:bg-[#c19386]"
                        >
                            Clear
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProductFilter;
