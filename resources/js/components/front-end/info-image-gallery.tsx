import { CarouselApi } from '@/components/ui/carousel';
import { getBackToCatalogUrl } from '@/lib/catalog-navigation';
import { getMediaSrcSet, getMediaUrl } from '@/lib/media';
import { Filter } from '@/types/models';
import { Link } from '@inertiajs/react';
import { ArrowLeft, ImageOff } from 'lucide-react';
import { lazy, Suspense, useEffect, useState } from 'react';

const FullPreviewImage = lazy(() => import('@/components/front-end/full-preview-image'));

interface InfoImageGalleryProps {
    title: string;
    images?: string[] | null;
    baseFilters: Filter;
    emptyMessage: string;
}

function VerticalInfoImage({
    src,
    srcSet,
    alt,
    loading,
    fetchPriority,
}: {
    src: string;
    srcSet?: string;
    alt: string;
    loading: 'eager' | 'lazy';
    fetchPriority: 'high' | 'auto';
}) {
    return (
        <div className="relative w-full overflow-hidden">
            <img
                src={src}
                srcSet={srcSet}
                sizes="(max-width: 767px) 96vw, 640px"
                alt={alt}
                loading={loading}
                fetchPriority={fetchPriority}
                decoding={loading === 'eager' ? 'sync' : 'async'}
                className="h-auto w-full object-contain md:mx-auto md:w-2/3"
            />
        </div>
    );
}

/**
 * Reusable vertical image gallery page body for Cara Pemesanan and Syarat & Ketentuan.
 */
export default function InfoImageGallery({ title, images, baseFilters, emptyMessage }: InfoImageGalleryProps) {
    const [backUrl, setBackUrl] = useState<string>('/');
    const [previewImage, setPreviewImage] = useState<string | null>(null);
    const [api, setApi] = useState<CarouselApi>();
    const [showHint, setShowHint] = useState<boolean>(true);

    const validImages = (images ?? []).filter((img): img is string => Boolean(img));
    const selectedIndex = validImages.findIndex((img) => img === previewImage);

    useEffect(() => {
        setBackUrl(getBackToCatalogUrl(baseFilters));
    }, [baseFilters]);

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

    return (
        <div className="mx-auto w-full max-w-5xl px-4 py-6 md:px-12 md:py-10 lg:px-16">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
                <Link
                    href={backUrl}
                    className="inline-flex items-center gap-2 text-sm lg:text-xl font-medium text-slate-600 transition-colors hover:text-first"
                >
                    <ArrowLeft className="h-4 w-4 lg:h-6 lg:w-6" />
                    <span>Kembali</span>
                </Link>
                <h1 className="text-xl lg:text-3xl font-bold tracking-tight text-slate-900 md:text-2xl">{title}</h1>
            </div>

            {validImages.length > 0 ? (
                <div className="flex flex-col items-center gap-6">
                    {validImages.map((image, index) => (
                        <div
                            key={`${image}-${index}`}
                            role="button"
                            tabIndex={0}
                            onClick={() => setPreviewImage(image)}
                            onKeyDown={(e) => e.key === 'Enter' && setPreviewImage(image)}
                            className="w-full cursor-zoom-in overflow-hidden"
                        >
                            <VerticalInfoImage
                                src={getMediaUrl(image, 960)}
                                srcSet={getMediaSrcSet(image, [640, 960])}
                                alt={`${title} ${index + 1}`}
                                loading={index === 0 ? 'eager' : 'lazy'}
                                fetchPriority={index === 0 ? 'high' : 'auto'}
                            />
                        </div>
                    ))}
                </div>
            ) : (
                <div className="flex flex-col items-center justify-center border border-dashed border-slate-200 bg-slate-50 px-6 py-16 text-center">
                    <ImageOff className="mb-3 h-10 w-10 text-slate-400" />
                    <p className="text-sm text-slate-600">{emptyMessage}</p>
                </div>
            )}

            {previewImage && (
                <Suspense fallback={null}>
                    <FullPreviewImage setPreviewImage={setPreviewImage} setApi={setApi} images={validImages} showHint={showHint} />
                </Suspense>
            )}
        </div>
    );
}
