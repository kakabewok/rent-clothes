import { Banner, Filter, PaginatedProducts, Product, Type } from '@/types/models';
import { usePage } from '@inertiajs/react';
import PaginationView from './pagination';
import ProductCard from './product-card';

interface ProductListProps {
    products: PaginatedProducts;
    baseFilters: Filter;
    types?: Type[];
    banners?: Banner[];
}

const ProductList = ({ products, baseFilters, types = [], banners = [] }: ProductListProps) => {
    const { data, meta } = products;
    const { url } = usePage();

    const queryString = url.includes('?') ? url.split('?')[1] : '';
    const activeTypeParam = new URLSearchParams(queryString).get('type') ?? '';
    const activeTypeIds = activeTypeParam
        .split(',')
        .map((id) => id.trim())
        .filter(Boolean);

    const selectedTypeNames = activeTypeIds
        .map((id) => {
            const matchedType = types.find((t) => String(t.id) === id);
            if (matchedType) return matchedType.name;
            const matchedBanner = banners.find((b) => String(b.type_id) === id);
            return matchedBanner?.title?.trim() || matchedBanner?.type?.name || null;
        })
        .filter((name): name is string => Boolean(name));

    return (
        <div className="w-full">
            <div className="mx-auto px-4 py-4 md:px-12 md:py-4 lg:px-16">
                <h2 className="font-display text-2xl md:text-3xl font-bold tracking-tight text-slate-900">
                    Your Style Pick <br />
                    {selectedTypeNames.length > 0 && <span className="text-[#A27163] text-base md:text-xl"> {selectedTypeNames.join(', ')}</span>}
                </h2>
                {/* <div className="mt-6 grid grid-cols-2 gap-x-5 gap-y-9 md:grid-cols-4 xl:gap-x-8"> */}
                <div className="mt-6 grid grid-cols-2 gap-x-3 gap-y-3 md:grid-cols-4 xl:gap-x-5 xl:gap-y-5 lg:gap-x-5 lg:gap-y-5">
                    {data.length > 0 ? (
                        data.map((product: Product, index: number) => (
                            <ProductCard key={product.id} product={product} baseFilters={baseFilters} priority={index < 4} />
                        ))
                    ) : (
                        <div className="col-span-full grid h-100 place-items-center">
                            <p className="font-dm-sans text-center text-sm text-slate-700">No products available at the moment.</p>
                        </div>
                    )}
                </div>

                {meta.last_page > 1 && <PaginationView meta={meta} />}
            </div>
        </div>
    );
};

export default ProductList;
