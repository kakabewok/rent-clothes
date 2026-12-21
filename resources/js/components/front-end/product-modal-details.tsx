import { Product } from '@/types/models';
import { formatRupiah, formatWhatsAppNumber } from '@/utils/format';
import { format, isValid, parse } from 'date-fns';
import { id } from 'date-fns/locale';
import { MessageCircle, ShoppingCart } from 'lucide-react';
import React from 'react';
import { Button } from '../ui/button';
import CalendarToggle from './calendar-toggle';

interface ProductModalDetailsProps {
    product: Product;
    contact: string;
    useByDate?: string;
    isPage?: boolean;
}

const ProductModalDetails = ({ product, contact, useByDate, isPage = false }: ProductModalDetailsProps) => {
    const { brand, price_detail, code, name: productName, description, sizes, types, additional_ribbon, color } = product;
    const getTypeList = () => types?.map((type) => type.name).join(', ');
    const getSizeList = () => sizes?.map((size) => size.size).join(', ');
    const allSizesUnavailable = sizes?.every((size) => String(size.availability) !== '1' || size.quantity === 0) ?? false;

    const createMessage = () => {
        const searchUseByDate =
            useByDate || (typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('useByDate') || '' : '');

        const parsedUseByDate = parse(searchUseByDate, 'dd-MM-yyyy', new Date());
        const validUseByDate = isValid(parsedUseByDate) ? parsedUseByDate : new Date();
        const completeUseByDate = format(validUseByDate, 'd MMMM yyyy', { locale: id });

        return `Hai! aku mau sewa *${productName} (${code})* di tanggal *${completeUseByDate}* Mohon infonya`;
    };

    const whatsappNumber = formatWhatsAppNumber(contact);
    const message = createMessage();

    return (
        // <div className={isPage ? 'flex w-full flex-col' : 'mt-auto flex h-1/2 w-full flex-col pl-0 md:mt-0 md:h-full md:w-1/2 md:pl-8'}>
        <div className={isPage ? 'flex w-full flex-col md:h-full' : 'mt-auto flex h-1/2 w-full flex-col pl-0 md:mt-0 md:h-full md:w-1/2 md:pl-8'}>
            {/* Scrollable content */}
            {/* <div className={isPage ? 'flex-1' : 'mt-3 flex-1 overflow-y-auto pr-1'}> */}
            <div className={isPage ? 'flex-1 md:min-h-0 md:overflow-y-auto md:pr-3' : 'mt-3 flex-1 overflow-y-auto pr-1'}>
                {/* Header info */}
                <div className="mb-1 md:mt-0 md:mb-0">
                    <h2 className="mb-1 text-2xl font-semibold text-slate-700 md:mb-2 md:text-3xl lg:text-4xl">{productName}</h2>
                    <p className="mb-1 font-dm-sans text-xs text-slate-500 md:text-[14px] lg:text-lg">by {brand?.name}</p>
                    <p className="mb-1 font-dm-sans text-xs text-slate-500 md:text-[14px] lg:text-lg">code {code}</p>
                    <hr className="my-2 border-t border-slate-200" />
                    <div className="font-dm-sans mt-0 flex items-center gap-2">
                        {price_detail?.discount ? (
                            <>
                                <span className="font-dm-sans md:text-[20px] lg:text-[25px] text-[18px] font-semibold text-slate-700">
                                    {formatRupiah(price_detail?.price_after_discount ?? 0)}
                                </span>
                                <span className="font-dm-sans animate-pulse text-sm md:text-md lg:text-lg text-slate-400 line-through">{formatRupiah(price_detail?.rent_price)}</span>
                                <span className="font-dm-sans ml-2 animate-pulse bg-red-600 px-2 py-0.5 text-sm md:text-md lg:text-lg font-bold text-white">
                                    -{price_detail?.discount}%
                                </span>
                            </>
                        ) : (
                            <span className="md:text-lg text-sm font-semibold text-slate-700">{formatRupiah(price_detail?.rent_price)}</span>
                        )}
                    </div>
                    <hr className="my-2 border-t border-slate-200" />
                </div>

                {/* calendar availibility */}
                <CalendarToggle allSizesUnavailable={allSizesUnavailable} product={product} />

                <div className="border-b border-slate-200 pt-2 pb-4">
                    {product.stock_breakdown && product.stock_breakdown.length > 0 ? (
                        <>
                            <h4 className="text-[20px] lg:text-[25px] font-bold text-slate-700">
                                <span>Stok Tersedia</span>
                            </h4>

                            <div className="mt-1 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 font-dm-sans text-xs lg:text-[16px]">
                                {product.stock_breakdown.map((item) => (
                                    <React.Fragment key={item.size}>
                                        <span className="text-slate-500">{item.size}</span>
                                        <span className="text-slate-500">{item.stock} pcs</span>
                                    </React.Fragment>
                                ))}
                            </div>
                        </>
                    ) : (
                        <p className="mt-0 text-sm text-slate-500">Tidak ada stok pada tanggal ini.</p>
                    )}
                </div>

                {/* desc */}
                <h2 className="mt-4 text-[20px] lg:text-[25px] font-bold text-slate-700">Deskripsi</h2>
                <div className="font-dm-sans prose mt-2 max-w-none text-[13px] lg:text-[16px] text-slate-500" dangerouslySetInnerHTML={{ __html: description ?? '' }} />

                {/* additional desc*/}
                <div className="mt-3 border-b border-slate-200 pb-3">
                    <table className="font-dm-sans text-[13px] lg:text-[16px] text-slate-500">
                        <tbody>
                            {types && types.length > 0 && (
                                <tr>
                                    <td className="pr-2">Type</td>
                                    <td className="px-1">:</td>
                                    <td>{getTypeList()}</td>
                                </tr>
                            )}
                            {additional_ribbon && (
                                <tr>
                                    <td className="pr-2">Tags</td>
                                    <td className="px-1">:</td>
                                    <td>{additional_ribbon}</td>
                                </tr>
                            )}
                            <tr>
                                <td className="pr-2">Size</td>
                                <td className="px-1">:</td>
                                <td>{getSizeList()}</td>
                            </tr>
                            <tr>
                                <td className="pr-2">Colour</td>
                                <td className="px-1">:</td>
                                <td>
                                    {color?.hex_code ? (
                                        <div className="flex items-center gap-1 py-1">
                                            <span className="inline-block h-4 w-4 rounded-full" style={{ backgroundColor: color.hex_code }}></span>
                                            <span className="text-sm text-slate-500">{color.name}</span>
                                        </div>
                                    ) : (
                                        <span className="text-sm text-slate-500">{color?.name}</span>
                                    )}
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>

                {/* additional info */}
                <div className="mt-3">
                    <h2 className="mb-1 text-[20px] lg:text-[25px] font-bold text-slate-700">Informasi Tambahan</h2>
                    <table className="font-dm-sans text-xs lg:text-[16px] text-slate-500">
                        <tbody>
                            <tr>
                                <td className="pr-2">Deposit</td>
                                <td className="px-1">:</td>
                                <td>{formatRupiah(price_detail?.deposit)}</td>
                            </tr>
                            <tr>
                                <td className="pr-2">Extra Days</td>
                                <td className="px-1">:</td>
                                <td>{formatRupiah(price_detail?.additional_time_price)}/Day(s)</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>

            {/* <div className="pt-3">
                <a
                    href={
                        product.stock_breakdown && product.stock_breakdown.length > 0
                            ? `https://wa.me/${formatWhatsAppNumber(whatsappNumber ?? '628877935678')}?text=${encodeURIComponent(message)}`
                            : undefined
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    <Button
                        disabled={!product.stock_breakdown || product.stock_breakdown.length === 0}
                        className={`w-full cursor-pointer rounded-none transition-all duration-300 ${
                            product.stock_breakdown && product.stock_breakdown.length > 0
                                ? 'bg-[#A27163] text-white hover:bg-[#976456]'
                                : 'cursor-not-allowed bg-slate-700 text-gray-50'
                        }`}
                    >
                        {product.stock_breakdown && product.stock_breakdown.length > 0 ? 'Rent Now' : 'Out of Stock'}
                    </Button>
                </a>
            </div> */}

            {/* <div className="flex w-full flex-col gap-2 pt-10 md:flex-row"> */}
            <div className="flex w-full shrink-0 flex-col gap-2 border-none border-slate-200 bg-white pt-10 md:flex-row md:pt-4">
                <a
                    href={
                        product.stock_breakdown && product.stock_breakdown.length > 0
                            ? `https://wa.me/${formatWhatsAppNumber(whatsappNumber ?? '628877935678')}?text=${encodeURIComponent(message)}`
                            : undefined
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`w-full ${product.stock_breakdown && product.stock_breakdown.length > 0 ? 'md:w-1/2' : ''}`}
                >
                    <Button
                        className={`text-sm lg:text-lg w-full cursor-pointer rounded-sm transition-all duration-500 ${product.stock_breakdown && product.stock_breakdown.length > 0
                            ? 'bg-[#565449] text-white hover:bg-[#565449]'
                            : 'cursor-not-allowed bg-slate-300 text-slate-500 hover:bg-slate-200'
                            }`}
                    >
                        <MessageCircle className="h-6 w-6" />
                        {product.stock_breakdown && product.stock_breakdown.length > 0 ? 'Chat Admin' : 'Out of Stock'}
                    </Button>
                </a>
                {product.stock_breakdown && product.stock_breakdown.length > 0 && (
                    <a href="/form" target="_blank" rel="noopener noreferrer" className="w-full md:w-1/2">
                        <Button
                            className={`text-sm lg:text-lg w-full cursor-pointer rounded-sm bg-[#A27163] text-white transition-all duration-300 hover:bg-[#976456]`}
                        >
                            <ShoppingCart className="h-6 w-6" />
                            Rent Now
                        </Button>
                    </a>
                )}
            </div>
        </div>
    );
};

export default ProductModalDetails;
