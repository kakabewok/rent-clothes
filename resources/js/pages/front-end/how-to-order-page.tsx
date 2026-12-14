import InfoImageGallery from '@/components/front-end/info-image-gallery';
import FrontEndLayout from '@/layouts/front-end-layout';
import { AppSetting, Branch, Filter } from '@/types/models';
import { Head } from '@inertiajs/react';

interface HowToOrderPageProps {
    appSetting: AppSetting | null;
    branchs: Branch[];
    baseFilters: Filter;
}

export default function HowToOrderPage({ appSetting, branchs, baseFilters }: HowToOrderPageProps) {
    return (
        <FrontEndLayout appSetting={appSetting} branchs={branchs} baseFilters={baseFilters} scheduleRedirectPath="/">
            <Head title="Cara Pemesanan" />
            <InfoImageGallery
                title="Cara Pemesanan"
                images={appSetting?.instruction_image}
                baseFilters={baseFilters}
                emptyMessage="Informasi cara pemesanan belum tersedia saat ini."
            />
        </FrontEndLayout>
    );
}
