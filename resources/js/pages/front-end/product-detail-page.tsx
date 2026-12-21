import ImageThumbnail from '@/components/front-end/image-thumbnail';
import ProductModalDetails from '@/components/front-end/product-modal-details';
import { Button } from '@/components/ui/button';
import { Carousel, CarouselApi, CarouselContent, CarouselItem } from '@/components/ui/carousel';
import FrontEndLayout from '@/layouts/front-end-layout';
import { getBackToCatalogUrl } from '@/lib/catalog-navigation';
import { getMediaSrcSet, getMediaUrl } from '@/lib/media';
import { AppSetting, Branch, Filter, Product } from '@/types/models';
import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, ChevronLeft, ChevronRight, PackageX } from 'lucide-react';
import { lazy, Suspense, useEffect, useMemo, useState } from 'react';

const FullPreviewImage = lazy(() => import('@/components/front-end/full-preview-image'));

interface ProductDetailPageProps {
    product: Product | null;
    appSetting: AppSetting | null;
    branchs: Branch[];
    baseFilters: Filter;
}

const FALLBACK_IMAGE = 'https://plus.unsplash.com/premium_photo-1675186049409-f9f8f60ebb5e?q=80&w=687&auto=format&fit=crop';

export default function ProductDetailPage({ product, appSetting, branchs, baseFilters }: ProductDetailPageProps) {
    const [selectedIndex, setSelectedIndex] = useState<number>(0);
    const [previewImage, setPreviewImage] = useState<string | null>(null);
    const [mainApi, setMainApi] = useState<CarouselApi>();
    const [previewApi, setPreviewApi] = useState<CarouselApi>();
    const [showHint, setShowHint] = useState<boolean>(true);
    const [showGalleryHint, setShowGalleryHint] = useState<boolean>(true);
    const [backUrl, setBackUrl] = useState<string>('/');

    const images = useMemo(
        () => (product ? [product.cover_image, ...(product.images ?? [])].filter((img): img is string => Boolean(img)) : []),
        [product],
    );
    const selectedImage = images[selectedIndex] ?? '';

    useEffect(() => {
        setSelectedIndex(0);
        mainApi?.scrollTo(0, true);
    }, [product?.id, mainApi]);

    useEffect(() => {
        setBackUrl(getBackToCatalogUrl(baseFilters));
    }, [baseFilters]);

    useEffect(() => {
        const timer = setTimeout(() => setShowGalleryHint(false), 3000);
        return () => clearTimeout(timer);
    }, []);

    useEffect(() => {
        if (!mainApi) return;

        const handleSelect = () => {
            setSelectedIndex(mainApi.selectedScrollSnap());
        };

        handleSelect();
        mainApi.on('select', handleSelect);
        return () => {
            mainApi.off('select', handleSelect);
        };
    }, [mainApi]);

    useEffect(() => {
        if (previewApi && previewImage) {
            const idx = images.findIndex((img) => img === previewImage);
            previewApi.scrollTo(idx >= 0 ? idx : selectedIndex, true);
        }
    }, [previewApi, previewImage, selectedIndex, images]);

    useEffect(() => {
        if (previewImage) {
            setShowHint(true);
            const timer = setTimeout(() => setShowHint(false), 1500);
            return () => clearTimeout(timer);
        }
    }, [previewImage]);

    const handleThumbnailSelect = (index: number) => {
        setSelectedIndex(index);
        mainApi?.scrollTo(index);
    };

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

            <div className="mx-auto w-full px-4 pt-6 pb-3 md:px-6 md:pt-8 md:pb-2 lg:px-8">
                <div className="mb-6 border-b border-slate-200 pb-4">
                    <Link
                        href={backUrl}
                        className="inline-flex items-center gap-2 text-sm lg:text-xl font-medium text-slate-600 transition-colors hover:text-first"
                    >
                        <ArrowLeft className="h-4 w-4 lg:h-6 lg:w-6" />
                        <span>Kembali</span>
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
                                Kembali
                            </Button>
                        </Link>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:gap-10">
                        {/* Left: Swipeable Gallery */}
                        <div className="flex items-start gap-2 md:gap-4">
                            {/* {images.length > 0 && (
                                <div className="hidden md:flex scrollbar-hide max-h-[540px] w-17 flex-shrink-0 overflow-y-auto lg:w-20">
                                    <div className="flex flex-col gap-1 md:gap-2 [&>*]:shrink-0">
                                        {images.map((img, i) => (
                                            <ImageThumbnail
                                                key={`${img}-${i}`}
                                                img={img}
                                                i={i}
                                                selectedImage={selectedImage}
                                                setSelectedImage={() => handleThumbnailSelect(i)}
                                            />
                                        ))}
                                    </div>
                                </div>
                            )} */}
                            {images.length > 0 && (
                                <div className="relative hidden w-17 flex-shrink-0 self-stretch md:block lg:w-20">
                                    <div className="scrollbar-hide absolute inset-0 overflow-y-auto">
                                        <div className="flex flex-col gap-1 md:gap-2 [&>*]:shrink-0">
                                            {images.map((img, i) => (
                                                <ImageThumbnail
                                                    key={`${img}-${i}`}
                                                    img={img}
                                                    i={i}
                                                    selectedImage={selectedImage}
                                                    setSelectedImage={() => handleThumbnailSelect(i)}
                                                />
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            )}

                            <div className="relative flex-1 overflow-hidden bg-slate-100">
                                {images.length > 0 ? (
                                    <Carousel
                                        setApi={setMainApi}
                                        opts={{ loop: images.length > 1, watchDrag: images.length > 1 }}
                                        className="w-full"
                                    >
                                        <CarouselContent className="ml-0">
                                            {images.map((img, i) => (
                                                <CarouselItem key={`${img}-${i}`} className="pl-0">
                                                    <div
                                                        role="button"
                                                        tabIndex={0}
                                                        onClick={() => handlePreview(img)}
                                                        onKeyDown={(e) => e.key === 'Enter' && handlePreview(img)}
                                                        className="relative aspect-[2/3] w-full cursor-zoom-in overflow-hidden bg-slate-100"
                                                    >
                                                        <img
                                                            src={getMediaUrl(img, 960)}
                                                            srcSet={getMediaSrcSet(img, [640, 960])}
                                                            sizes="(max-width: 767px) 84vw, 45vw"
                                                            alt={`${product.name} ${i + 1}`}
                                                            width={640}
                                                            height={960}
                                                            loading={i === 0 ? 'eager' : 'lazy'}
                                                            decoding={i === 0 ? 'sync' : 'async'}
                                                            fetchPriority={i === 0 ? 'high' : 'auto'}
                                                            className="h-full w-full object-cover select-none"
                                                            draggable={false}
                                                        />
                                                    </div>
                                                </CarouselItem>
                                            ))}
                                        </CarouselContent>
                                    </Carousel>
                                ) : (
                                    <div className="aspect-[2/3] w-full overflow-hidden bg-slate-100">
                                        <img src={FALLBACK_IMAGE} alt={product.name} className="h-full w-full object-cover" />
                                    </div>
                                )}

                                {images.length > 1 && (
                                    <>
                                        <button
                                            type="button"
                                            aria-label="Gambar sebelumnya"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                mainApi?.scrollPrev();
                                            }}
                                            className="absolute top-1/2 left-2 z-10 flex h-5 w-5 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/85 text-slate-800 shadow-sm backdrop-blur-xs transition hover:bg-white md:h-5 md:w-5 lg:h-8 lg:w-8"
                                        >
                                            <ChevronLeft className="h-3 w-3 md:h-3 md:w-3 lg:h-4 lg:w-4" />
                                        </button>
                                        <button
                                            type="button"
                                            aria-label="Gambar berikutnya"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                mainApi?.scrollNext();
                                            }}
                                            className="absolute top-1/2 right-2 z-10 flex h-5 w-5 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/85 text-slate-800 shadow-sm backdrop-blur-xs transition hover:bg-white md:h-5 md:w-5 lg:h-8 lg:w-8"
                                        >
                                            <ChevronRight className="h-3 w-3 md:h-3 md:w-3 lg:h-4 lg:w-4" />
                                        </button>

                                        <div
                                            className="absolute bottom-2.5 left-2.5 z-10 flex items-center gap-2 md:hidden"
                                            role="tablist"
                                            aria-label="Indikator gambar"
                                        >
                                            {images.map((_, i) => {
                                                const isActive = i === selectedIndex;
                                                return (
                                                    <button
                                                        key={`dot-${i}`}
                                                        type="button"
                                                        role="tab"
                                                        aria-selected={isActive}
                                                        aria-label={`Gambar ${i + 1} dari ${images.length}`}
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            handleThumbnailSelect(i);
                                                        }}
                                                        className={`h-2.5 w-2.5 cursor-pointer rounded-full border-[1.5px] border-white shadow-xs transition-all duration-200 ${isActive ? 'bg-white' : 'bg-transparent hover:bg-white/30'
                                                            }`}
                                                    />
                                                );
                                            })}
                                        </div>

                                        <span className="hidden md:flex pointer-events-none absolute right-2 bottom-2 z-10 rounded-full bg-black/55 px-2.5 py-0.5 font-dm-sans text-[9px] font-medium text-white">
                                            {selectedIndex + 1} / {images.length}
                                        </span>
                                    </>
                                )}

                                {showGalleryHint && images.length > 0 && (
                                    <div className="animate-fade-out pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-black/25">
                                        <span className="text-md font-semibold text-white md:text-lg">Click to View Larger</span>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Right: Product Info & Booking Actions */}
                        {/* <ProductModalDetails
                            product={product}
                            contact={appSetting?.whatsapp_number ?? ''}
                            useByDate={baseFilters.useByDate}
                            isPage
                        /> */}

                        {/* Right: Product Info & Booking Actions */}
                        <div className="relative">
                            <div className="md:absolute md:inset-0">
                                <ProductModalDetails
                                    product={product}
                                    contact={appSetting?.whatsapp_number ?? ''}
                                    useByDate={baseFilters.useByDate}
                                    isPage
                                />
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {previewImage && images.length > 0 && (
                <Suspense fallback={null}>
                    <FullPreviewImage setPreviewImage={setPreviewImage} setApi={setPreviewApi} images={images} showHint={showHint} />
                </Suspense>
            )}
        </FrontEndLayout>
    );
}
