import { getMediaSrcSet, getMediaUrl } from '@/lib/media';
import { Banner } from '@/types/models';
import { router, usePage } from '@inertiajs/react';
import { Check } from 'lucide-react';
import BannerImage from './banner-image';

const Hero = ({ banners }: { banners: Banner[] }) => {
    const { url } = usePage();
    const cards = (banners ?? []).slice(0, 4);

    if (cards.length === 0) {
        return null;
    }

    const queryString = url.includes('?') ? url.split('?')[1] : '';
    const activeTypeParam = new URLSearchParams(queryString).get('type') ?? '';
    const activeTypeIds = activeTypeParam
        .split(',')
        .map((id) => id.trim())
        .filter(Boolean);

    const handleBannerClick = (typeId?: number | null) => {
        if (!typeId || typeof window === 'undefined') return;

        const params = new URLSearchParams(window.location.search);
        const typeKey = String(typeId);

        if (activeTypeIds.length === 1 && activeTypeIds[0] === typeKey) {
            params.delete('type');
        } else {
            params.set('type', typeKey);
        }

        params.set('page', '1');

        router.visit(`${window.location.pathname}?${params.toString()}`, {
            method: 'get',
            preserveScroll: true,
            replace: true,
        });
    };

    return (
        <section aria-label="Kategori Pilihan" className="w-full px-4 pt-3 pb-2 md:px-12 md:pt-5 lg:px-16">
            <div className="grid grid-cols-2 gap-1 lg:gap-2 md:grid-cols-4">
                {cards.map((banner, index) => {
                    const primaryImage = banner.images?.[0];
                    const label = banner.title?.trim() || banner.type?.name || 'Kategori';
                    const isActive = Boolean(banner.type_id) && activeTypeIds.includes(String(banner.type_id));

                    return (
                        <button
                            key={banner.id}
                            type="button"
                            onClick={() => handleBannerClick(banner.type_id)}
                            aria-pressed={isActive}
                            className={`rounded-md group relative cursor-pointer overflow-hidden bg-slate-100 text-left transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A27163] ${isActive ? 'border-[#43be1a] ring-2 ring-[#43be1a]/10' : 'border-transparent hover:shadow-md'
                                }`}
                        >
                            <div className="aspect-[4/3] w-full overflow-hidden">
                                {primaryImage ? (
                                    <BannerImage
                                        src={getMediaUrl(primaryImage, 640)}
                                        srcSet={getMediaSrcSet(primaryImage, [400, 640])}
                                        sizes="(max-width: 767px) 46vw, 24vw"
                                        alt={label}
                                        className="h-full w-full"
                                        imageClassName="object-cover transition-transform duration-500 group-hover:scale-105"
                                        loading="eager"
                                        fetchPriority={index < 2 ? 'high' : 'auto'}
                                        decoding={index < 2 ? 'sync' : 'async'}
                                        width={640}
                                        height={480}
                                    />
                                ) : (
                                    <div className="flex h-full w-full items-center justify-center bg-slate-200 text-xs text-slate-500">
                                        No Image
                                    </div>
                                )}
                            </div>

                            {isActive && (
                                <span
                                    aria-label="Kategori terpilih"
                                    className="absolute top-2 right-2 z-10 flex h-6 w-6 items-center justify-center rounded-full bg-[#43be1a] text-white shadow-sm"
                                >
                                    <Check className="h-3.5 w-3.5 stroke-[3]" />
                                </span>
                            )}

                            <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/35 to-transparent px-3 pt-8 pb-3">
                                <p className="truncate text-sm font-semibold tracking-wide text-white lg:text-xl md:text-base">{label}</p>
                            </div>
                        </button>
                    );
                })}
            </div>
        </section>
    );
};

export default Hero;
