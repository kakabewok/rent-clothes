import FullPreviewImage from '@/components/front-end/full-preview-image';
import ImageThumbnail from '@/components/front-end/image-thumbnail';
import ProductModalDetails from '@/components/front-end/product-modal-details';
import { Button } from '@/components/ui/button';
import { CarouselApi } from '@/components/ui/carousel';
import FrontEndLayout from '@/layouts/front-end-layout';
import { getBackToCatalogUrl } from '@/lib/catalog-navigation';
import { AppSetting, Branch, Filter, Product } from '@/types/models';
import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, PackageX } from 'lucide-react';
import { useEffect, useState } from 'react';

interface ProductDetailPageProps {
    product: Product | null;
    appSetting: AppSetting | null;
    branchs: Branch[];
    baseFilters: Filter;
}

export default function ProductDetailPage({ product, appSetting, branchs, baseFilters }: ProductDetailPageProps) {
    const [selectedImage, setSelectedImage] = useState<string>(product?.cover_image ?? '');
    const [previewImage, setPreviewImage] = useState<string | null>(null);
    const [api, setApi] = useState<CarouselApi>();
    const [showHint, setShowHint] = useState<boolean>(true);
    const [showGalleryHint, setShowGalleryHint] = useState<boolean>(true);
    const [backUrl, setBackUrl] = useState<string>('/');

    const images = product ? [product.cover_image, ...(product.images ?? [])].filter((img): img is string => Boolean(img)) : [];
    const fallbackImage = images[0] ?? '';
    const selectedIndex = images.findIndex((img) => img === previewImage || img === selectedImage);

    useEffect(() => {
        setSelectedImage(product?.cover_image ?? fallbackImage);
    }, [product?.id, product?.cover_image, fallbackImage]);

    useEffect(() => {
        setBackUrl(getBackToCatalogUrl(baseFilters));
    }, [baseFilters]);

    useEffect(() => {
        const timer = setTimeout(() => setShowGalleryHint(false), 3000);
        return () => clearTimeout(timer);
    }, []);

    useEffect(() => {
        if (api && selectedIndex >= 0) {
            api.scrollTo(selectedIndex, true);
        }
    }, [api, selectedIndex]);

    useEffect(() => {
        if (previewImage) {
            setShowHint(true);
            const timer = setTimeout(() => setShowHint(false), 1500);
            return () => clearTimeout(timer);
        }
    }, [previewImage]);

    const handlePreview = (image: string) => {
        if (!image) return;
        const img = new Image();
        img.src = `/storage/${image}`;
        img.onload = () => setPreviewImage(image);
        img.onerror = () => setPreviewImage(image);
    };

    return (
        <FrontEndLayout appSetting={appSetting} branchs={branchs} baseFilters={baseFilters}>
            <Head title={product ? product.name : 'Produk Tidak Ditemukan'} />

            <div className="mx-auto w-full px-4 py-6 md:px-6 md:py-8">
                <div className="mb-6 border-b border-slate-200 pb-4">
                    <Link
                        href={backUrl}
                        className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 transition-colors hover:text-first"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        <span>Kembali ke Katalog</span>
                    </Link>
                </div>

                {!product ? (
                    <div className="flex flex-col items-center justify-center border border-dashed border-slate-200 bg-slate-50 px-6 py-20 text-center">
                        <PackageX className="mb-4 h-12 w-12 text-slate-400" />
                        <h1 className="mb-2 text-xl font-semibold text-slate-800">Produk Tidak Ditemukan</h1>
                        <p className="mb-6 max-w-md text-sm text-slate-500">
                            Produk yang Anda cari tidak tersedia atau kode produk tidak valid. Silakan kembali ke katalog untuk melihat koleksi lainnya.
                        </p>
                        <Link href={backUrl}>
                            <Button className="cursor-pointer rounded-none bg-[#A27163] px-6 text-white hover:bg-[#976456]">
                                Kembali ke Katalog
                            </Button>
                        </Link>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:gap-10">
                        {/* Left: Gallery */}
                        <div className="flex items-start gap-2 md:gap-4">
                            {images.length > 0 && (
                                <div className="scrollbar-hide max-h-[540px] w-17 flex-shrink-0 overflow-y-auto lg:w-20">
                                    <div className="flex flex-col gap-1 md:gap-2">
                                        {images.map((img, i) => (
                                            <ImageThumbnail
                                                key={`${img}-${i}`}
                                                img={img}
                                                i={i}
                                                selectedImage={selectedImage}
                                                setSelectedImage={setSelectedImage}
                                            />
                                        ))}
                                    </div>
                                </div>
                            )}

                            <div
                                role="button"
                                tabIndex={0}
                                onClick={() => handlePreview(selectedImage)}
                                onKeyDown={(e) => e.key === 'Enter' && handlePreview(selectedImage)}
                                className="relative flex aspect-[2/3] w-full flex-1 cursor-zoom-in items-center justify-center overflow-hidden bg-slate-100"
                            >
                                <img
                                    src={
                                        selectedImage
                                            ? `/storage/${selectedImage}`
                                            : 'https://plus.unsplash.com/premium_photo-1675186049409-f9f8f60ebb5e?q=80&w=687&auto=format&fit=crop'
                                    }
                                    alt={product.name}
                                    className="h-full w-full object-cover"
                                />

                                {showGalleryHint && (
                                    <div className="animate-fade-out pointer-events-none absolute inset-0 flex items-center justify-center bg-black/25">
                                        <span className="text-md font-semibold text-white md:text-lg">Click to View Larger</span>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Right: Product Info & Booking Actions */}
                        <ProductModalDetails
                            product={product}
                            contact={appSetting?.whatsapp_number ?? ''}
                            useByDate={baseFilters.useByDate}
                            isPage
                        />
                    </div>
                )}
            </div>

            {previewImage && images.length > 0 && (
                <FullPreviewImage setPreviewImage={setPreviewImage} setApi={setApi} images={images} showHint={showHint} />
            )}
        </FrontEndLayout>
    );
}
