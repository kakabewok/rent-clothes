import { buildProductDetailUrl, saveCatalogQuery } from '@/lib/catalog-navigation';
import { Filter, Product } from '@/types/models';
import { Link } from '@inertiajs/react';
import { useState } from 'react';
import ProductCardContent from './product-card-content';

interface ProductProps {
    product: Product;
    baseFilters: Filter;
}

const ProductCard = ({ product, baseFilters }: ProductProps) => {
    const [isImageLoaded, setIsImageLoaded] = useState<boolean>(false);
    const isAvailable = product.sizes?.some((size) => String(size.availability) === '1') || false;
    const ribbon = product.additional_ribbon;
    const detailUrl = buildProductDetailUrl(product.code || String(product.id), baseFilters);

    const ribbonColorClass =
        ribbon === 'Promo' ? 'bg-rose-600' : ribbon === 'New arrival' ? 'bg-emerald-500' : 'bg-emerald-500';

    return (
        <div key={product.id} className="group relative border border-gray-100 shadow-xs rounded-sm">
            <Link href={detailUrl} onClick={() => saveCatalogQuery()} className="block cursor-pointer">
                {/* Ribbon badge */}
                {ribbon && !product.is_out_of_stock && (
                    <div className={`absolute top-2 left-2 z-10 rounded-lg px-2 py-0.5 shadow-xs ${ribbonColorClass}`}>
                        <p className="text-[11px] font-semibold tracking-wide text-white lg:text-sm">{ribbon}</p>
                    </div>
                )}

                {/* Product image */}
                <div className="relative overflow-hidden rounded-t-sm">
                    {/* Skeleton loading */}
                    {!isImageLoaded && <div className="absolute inset-0 animate-pulse bg-gray-400" />}

                    {(product.is_out_of_stock || !isAvailable) && isImageLoaded && (
                        <div className="absolute inset-0 flex h-full w-full items-center justify-center bg-black/50">
                            <h1 className="text-md font-semibold text-white uppercase md:text-xl">Out of Stock</h1>
                        </div>
                    )}

                    <img
                        alt={product.name}
                        src={
                            product.cover_image
                                ? `/storage/${product.cover_image}`
                                : 'https://tailwindcss.com/plus-assets/img/ecommerce-images/product-page-01-related-product-01.jpg'
                        }
                        onLoad={() => setIsImageLoaded(true)}
                        onError={() => setIsImageLoaded(true)}
                        className={`${!isImageLoaded ? 'opacity-0' : 'opacity-100'} ${!product.is_out_of_stock && isAvailable ? 'group-hover:scale-105 group-hover:opacity-80' : ''} aspect-[2/3] w-full transform bg-gray-200 object-cover transition-all duration-300`}
                    />
                </div>

                {/* Product info */}
                <ProductCardContent product={product} />
            </Link>
        </div>
    );
};

export default ProductCard;
