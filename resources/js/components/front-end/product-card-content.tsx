import { Product } from '@/types/models';
import { formatRupiah } from '@/utils/format';
import { Tag } from 'lucide-react';

const ProductCardContent = ({ product }: { product: Product }) => {
    const { brand, name: productName, price_detail, rent_periode, types } = product;

    // function renderSizes(sizes: Size[]) {
    //     if (sizes.length <= 2) {
    //         return sizes.map((s) => (
    //             <div
    //                 key={s.id}
    //                 className={`bg-slate-100 px-1 py-0.5 font-dm-sans text-[9.5px] font-medium text-slate-600 lg:text-[11px] ${s.availability != '1' ? 'line-through decoration-black' : ''}`}
    //             >
    //                 {s.size}
    //             </div>
    //         ));
    //     }

    //     return (
    //         <>
    //             <div
    //                 key={sizes[0].id}
    //                 className={`${sizes[0].availability != '1' ? 'line-through' : ''} rounded bg-slate-100 px-1 py-0.5 font-dm-sans text-[9.5px] font-medium text-slate-600 lg:text-[11px]`}
    //             >
    //                 {sizes[0].size}
    //             </div>
    //             <div className="rounded bg-slate-100 px-1 py-0.5 font-dm-sans text-[9.5px] font-medium text-slate-600 lg:text-[11px]">
    //                 + {sizes.length - 1}
    //             </div>
    //         </>
    //     );
    // }

    return (
        // <div className="mt-2 flex justify-between px-0 lg:px-1"></div>
        <div className="mt-0 flex justify-between p-2 lg:px-4 lg:pb-3">
            {/* left */}
            <div className="min-w-0 flex-1">
                <h2 className="font-display line-clamp-1 text-md font-bold text-slate-700 lg:line-clamp-2 md:text-lg lg:text-xl md:leading-tight">
                    {productName}
                </h2>

                <div className="font-dm-sans">
                    <h3 className="font-dm-sans mb-1 truncate text-xs lg:text-sm text-slate-500 lg:mb-1.5">By {brand?.name}</h3>

                    <p className="text-[12px] md:text-[13px] font-semibold text-slate-700 lg:text-[15px]">
                        {formatRupiah(price_detail?.price_after_discount)}
                        {rent_periode === 1 ? '/1 day' : `/1-${rent_periode} days`}
                    </p>

                    {price_detail?.discount !== undefined && price_detail.discount > 0 && (
                        <p>
                            <span className="animate-pulse text-[12px] md:text-[13px] text-slate-400 line-through lg:text-[15px]">{formatRupiah(price_detail?.rent_price)}</span>
                            <span className="ml-2 animate-pulse text-[12px] md:text-[13px] font-bold text-red-400 lg:text-[15px]">-{price_detail?.discount}%</span>
                        </p>
                    )}

                    {types && types.length > 0 && (
                        <div className="mt-1.5 flex flex-wrap items-center gap-1 lg:mt-3">
                            <Tag className="h-3.5 w-3.5 text-green-700 md:h-4 md:w-4" />
                            {types.slice(0, 2).map((t) => (
                                <span key={t.id} className="rounded bg-green-50 px-1.5 py-0.5 text-xs font-medium text-green-700 lg:text-[13.5px]">
                                    {t.name}
                                </span>
                            ))}
                            {types.length > 2 && (
                                <span className="rounded bg-green-50 px-1.5 py-0.5 text-xs font-medium text-green-700 lg:text-[13.5px]">+{types.length - 2}</span>
                            )}
                        </div>
                    )}
                </div>
            </div>

            {/* right - sizes */}
            {/* <div className="flex h-fit w-fit flex-col items-end">
                <div className="flex flex-col flex-wrap items-end gap-1">
                    {(() => {
                        return renderSizes(product.sizes || []);
                    })()}
                </div>
            </div> */}
        </div>
    );
};

export default ProductCardContent;
