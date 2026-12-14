import InfoImageGallery from '@/components/front-end/info-image-gallery';
import FrontEndLayout from '@/layouts/front-end-layout';
import { AppSetting, Branch, Filter } from '@/types/models';
import { Head } from '@inertiajs/react';

interface TermsAndConditionsPageProps {
    appSetting: AppSetting | null;
    branchs: Branch[];
    baseFilters: Filter;
}

export default function TermsAndConditionsPage({ appSetting, branchs, baseFilters }: TermsAndConditionsPageProps) {
    return (
        <FrontEndLayout appSetting={appSetting} branchs={branchs} baseFilters={baseFilters} scheduleRedirectPath="/">
            <Head title="Syarat & Ketentuan" />
            <InfoImageGallery
                title="Syarat & Ketentuan"
                images={appSetting?.tnc_image}
                baseFilters={baseFilters}
                emptyMessage="Informasi syarat & ketentuan belum tersedia saat ini."
            />
        </FrontEndLayout>
    );
}
