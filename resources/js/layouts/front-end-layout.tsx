import FloatingWhatsapp from '@/components/front-end/floating-whatsapp';
import Footer from '@/components/front-end/footer';
import NavBar from '@/components/front-end/nav-bar';
import { getBackToCatalogUrl } from '@/lib/catalog-navigation';
import { AppSetting, Branch, Filter } from '@/types/models';
import { lazy, ReactNode, Suspense, useEffect, useState } from 'react';

const ScheduleModal = lazy(() => import('@/components/front-end/schedule-model'));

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
            {/* <Toaster position="top-center" /> */}
            <div className="relative mx-auto min-h-screen max-w-screen-2xl bg-white">
                {/* <div className="relative mx-auto flex min-h-screen w-full md:max-w-[96%] flex-col bg-white"> 3 */}
                {/* <div className="relative flex min-h-screen w-full flex-col bg-white"> 2 */}
                {/* <div className="relative mx-auto flex min-h-screen w-full max-w-[1400px] flex-col bg-white"> 1 */}
                <NavBar setting={safeSetting} setShowScheduleModal={setShowScheduleModal} catalogHref={catalogHref} />

                <main className="flex-1">{children}</main>

                <Footer setting={safeSetting} setShowScheduleModal={setShowScheduleModal} />
                <FloatingWhatsapp whatsapp_number={safeSetting.whatsapp_number} />

                {showScheduleModal && (
                    <Suspense fallback={null}>
                        <ScheduleModal
                            branchs={branchs}
                            baseFilters={baseFilters}
                            isUnclose={forceScheduleModal}
                            redirectPath={scheduleRedirectPath}
                            onClose={() => setShowScheduleModal(false)}
                        />
                    </Suspense>
                )}
            </div>
        </div>
    );
}
