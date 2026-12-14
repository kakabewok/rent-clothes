import FullPreviewImage from '@/components/front-end/full-preview-image';
import { CarouselApi } from '@/components/ui/carousel';
import { getBackToCatalogUrl } from '@/lib/catalog-navigation';
import { Filter } from '@/types/models';
import { Link } from '@inertiajs/react';
import { ArrowLeft, ImageOff } from 'lucide-react';
import { useEffect, useState } from 'react';

interface InfoImageGalleryProps {
    title: string;
    images?: string[] | null;
    baseFilters: Filter;
    emptyMessage: string;
}

function VerticalInfoImage({ src, alt, loading }: { src: string; alt: string; loading: 'eager' | 'lazy' }) {
    const [loaded, setLoaded] = useState(false);

    return (
        <div className="relative w-full overflow-hidden">
            {!loaded && <div className="h-64 md:w-2/3 w-full md:mx-auto animate-pulse bg-slate-100 md:h-96" />}
            <img
                src={src}
                alt={alt}
                loading={loading}
                onLoad={() => setLoaded(true)}
                onError={() => setLoaded(true)}
                className={`md:mx-auto h-auto md:w-2/3 w-full object-contain transition-opacity duration-300 ${loaded ? 'opacity-100' : 'opacity-0'}`}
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
        <div className="mx-auto w-full max-w-4xl px-4 py-6 md:px-6 md:py-10">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
                <Link
                    href={backUrl}
                    className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 transition-colors hover:text-first"
                >
                    <ArrowLeft className="h-4 w-4" />
                    <span>Kembali ke Katalog</span>
                </Link>
                <h1 className="text-xl font-bold tracking-tight text-slate-900 md:text-2xl">{title}</h1>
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
                                src={`/storage/${image}`}
                                alt={`${title} ${index + 1}`}
                                loading={index === 0 ? 'eager' : 'lazy'}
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
                <FullPreviewImage setPreviewImage={setPreviewImage} setApi={setApi} images={validImages} showHint={showHint} />
            )}
        </div>
    );
}
