import { buildProductDetailUrl, saveCatalogQuery } from '@/lib/catalog-navigation';
import { getMediaSrcSet, getMediaUrl } from '@/lib/media';
import { Filter, Product } from '@/types/models';
import { Link } from '@inertiajs/react';
import ProductCardContent from './product-card-content';

interface ProductProps {
    product: Product;
    baseFilters: Filter;
    priority?: boolean;
}

const FALLBACK_CARD_IMAGE = 'https://tailwindcss.com/plus-assets/img/ecommerce-images/product-page-01-related-product-01.jpg';

const ProductCard = ({ product, baseFilters, priority = false }: ProductProps) => {
    const isAvailable = product.sizes?.some((size) => String(size.availability) === '1') || false;
    const ribbon = product.additional_ribbon;
    const detailUrl = buildProductDetailUrl(product.code || String(product.id), baseFilters);

    const ribbonColorClass =
        ribbon === 'Promo' ? 'bg-[#067A52]' : ribbon === 'New arrival' ? 'bg-[#D45B32]' : 'bg-[#D45B32]';

    const imageSrc = product.cover_image ? getMediaUrl(product.cover_image, 400) : FALLBACK_CARD_IMAGE;
    const imageSrcSet = product.cover_image ? getMediaSrcSet(product.cover_image, [240, 400, 640]) : undefined;

    return (
        <div key={product.id} className="group relative border border-gray-100 shadow-xs rounded-sm">
            <Link href={detailUrl} onClick={() => saveCatalogQuery()} className="block cursor-pointer">
                {/* Ribbon badge */}
                {ribbon && !product.is_out_of_stock && (
                    <div className={`absolute top-2 left-2 z-10 rounded-lg px-[8px] py-0.5 lg:px-2 lg:py-0.5 shadow-xs ${ribbonColorClass}`}>
                        <p className="font-dm-sans text-[10px] font-normal tracking-wide text-white lg:text-sm">{ribbon}</p>
                    </div>
                )}

                {/* Product image */}
                <div className="relative overflow-hidden rounded-t-sm bg-gray-200">
                    {(product.is_out_of_stock || !isAvailable) && (
                        <div className="absolute inset-0 z-10 flex h-full w-full items-center justify-center bg-black/50">
                            <h1 className="text-md font-semibold text-white uppercase md:text-xl">Out of Stock</h1>
                        </div>
                    )}

                    <img
                        alt={product.name}
                        src={imageSrc}
                        srcSet={imageSrcSet}
                        sizes="(max-width: 767px) 46vw, 23vw"
                        width={400}
                        height={600}
                        loading={priority ? 'eager' : 'lazy'}
                        decoding={priority ? 'sync' : 'async'}
                        fetchPriority={priority ? 'high' : 'auto'}
                        className={`${!product.is_out_of_stock && isAvailable ? 'group-hover:scale-105 group-hover:opacity-80' : ''} aspect-[2/3] w-full transform bg-gray-200 object-cover transition-all duration-300`}
                    />
                </div>

                {/* Product info */}
                <ProductCardContent product={product} />
            </Link>
        </div>
    );
};

export default ProductCard;
