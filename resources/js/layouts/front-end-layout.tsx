import FloatingWhatsapp from '@/components/front-end/floating-whatsapp';
import Footer from '@/components/front-end/footer';
import NavBar from '@/components/front-end/nav-bar';
import ScheduleModal from '@/components/front-end/schedule-model';
import { getBackToCatalogUrl } from '@/lib/catalog-navigation';
import { AppSetting, Branch, Filter } from '@/types/models';
import { ReactNode, useEffect, useState } from 'react';
import { Toaster } from 'sonner';

interface FrontEndLayoutProps {
    appSetting: AppSetting | null;
    branchs: Branch[];
    baseFilters: Filter;
    forceScheduleModal?: boolean;
    scheduleRedirectPath?: string;
    children: ReactNode;
}

/**
 * Shared public storefront layout wrapping NavBar, Footer, FloatingWhatsapp, and ScheduleModal.
 */
export default function FrontEndLayout({
    appSetting,
    branchs,
    baseFilters,
    forceScheduleModal = false,
    scheduleRedirectPath,
    children,
}: FrontEndLayoutProps) {
    const [showScheduleModal, setShowScheduleModal] = useState<boolean>(forceScheduleModal);
    const [catalogHref, setCatalogHref] = useState<string>('/');

    const safeSetting: AppSetting = appSetting ?? {
        id: 0,
        app_logo: null,
        app_name: 'Qatia Rent',
    };

    useEffect(() => {
        if (forceScheduleModal) {
            setShowScheduleModal(true);
        }
    }, [forceScheduleModal]);

    useEffect(() => {
        setCatalogHref(getBackToCatalogUrl(baseFilters));
    }, [baseFilters]);

    return (
        <div className="w-full bg-gray-50 [color-scheme:light]">
            <Toaster position="top-center" />
            {/* <div className="relative mx-auto flex min-h-screen max-w-screen-xl flex-col bg-white"></div> // before
            <div className="relative mx-auto flex min-h-screen w-full max-w-screen-2xl flex-col bg-white"></div> // after */}
            <div className="relative mx-auto flex min-h-screen w-full max-w-[1400px] flex-col bg-white">
                <NavBar setting={safeSetting} setShowScheduleModal={setShowScheduleModal} catalogHref={catalogHref} />

                <main className="flex-1">{children}</main>

                <Footer setting={safeSetting} setShowScheduleModal={setShowScheduleModal} />
                <FloatingWhatsapp whatsapp_number={safeSetting.whatsapp_number} />

                {showScheduleModal && (
                    <ScheduleModal
                        branchs={branchs}
                        baseFilters={baseFilters}
                        isUnclose={forceScheduleModal}
                        redirectPath={scheduleRedirectPath}
                        onClose={() => setShowScheduleModal(false)}
                    />
                )}
            </div>
        </div>
    );
}
