import { saveCatalogQuery } from '@/lib/catalog-navigation';
import { AppSetting } from '@/types/models';
import { formatWhatsAppNumber } from '@/utils/format';
import { Link } from '@inertiajs/react';
import { CalendarCheck, Menu, X } from 'lucide-react';
import { useState } from 'react';
import AppLogo from '../front-end/app-logo';

interface navBarProps {
    setting: AppSetting;
    setShowScheduleModal: (param: boolean) => void;
    catalogHref?: string;
}

const NavBar = ({ setting, setShowScheduleModal, catalogHref = '/' }: navBarProps) => {
    const [isMenuOpen, setIsMenuOpen] = useState<boolean>(false);
    const { whatsapp_number } = setting;

    const message = 'Hai Kak! Aku mau sewa dress nih. Boleh dibantu proses selanjutnya? Terima kasih.';

    const handleInfoNavigation = () => {
        if (typeof window !== 'undefined' && window.location.pathname === '/') {
            saveCatalogQuery();
        }
        setIsMenuOpen(false);
    };

    return (
        <nav className="sticky top-0 z-40 bg-white">
            {/* <div className="mx-auto flex h-fit w-full items-center px-4 py-2"> */}
            <div className="mx-auto flex h-fit w-full items-center justify-between px-4 py-2 md:px-12 lg:px-16">
                <div className="hidden md:flex">
                    <AppLogo setting={setting} logoSize={127} href={catalogHref} />
                </div>

                {/* mobile menu button */}
                <div className="cursor-pointer md:hidden">
                    <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="relative flex h-6 w-6 items-center justify-center text-gray-700">
                        <Menu
                            className={`absolute h-6 w-6 transform transition-all duration-300 ${isMenuOpen ? 'scale-0 rotate-90 opacity-0' : 'scale-100 rotate-0 opacity-100'
                                }`}
                        />
                        <X
                            className={`absolute h-6 w-6 transform transition-all duration-300 ${isMenuOpen ? 'scale-100 rotate-0 opacity-100' : 'scale-0 -rotate-90 opacity-0'
                                }`}
                        />
                    </button>
                </div>

                {/* nav: tablet & desktop */}
                <div className="mx-auto hidden items-center md:flex md:space-x-5 lg:space-x-8">
                    <a
                        href={`/form`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm md:text-md lg:text-[19px] font-medium whitespace-nowrap text-slate-700 transition-colors duration-300 hover:text-first"
                    >
                        Order Form
                    </a>

                    <Link
                        href="/cara-pemesanan"
                        onClick={handleInfoNavigation}
                        className="cursor-pointer text-sm md:text-md lg:text-[19px] font-medium whitespace-nowrap text-slate-700 transition-colors duration-300 hover:text-first"
                    >
                        Cara Pemesanan
                    </Link>
                    <Link
                        href="/syarat-ketentuan"
                        onClick={handleInfoNavigation}
                        className="cursor-pointer text-sm md:text-md lg:text-[19px] font-medium whitespace-nowrap text-slate-700 transition-colors duration-300 hover:text-first"
                    >
                        Syarat & Ketentuan
                    </Link>
                    <a
                        href={`https://wa.me/${formatWhatsAppNumber(whatsapp_number ?? '628877935678')}?text=${encodeURIComponent(message)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm md:text-md lg:text-[19px] font-medium whitespace-nowrap text-slate-700 transition-colors duration-300 hover:text-first"
                    >
                        Kontak
                    </a>
                </div>

                <div className="hidden md:flex">
                    <button
                        type="button"
                        onClick={() => {
                            setShowScheduleModal(true);
                        }}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-sm bg-[#A27163] px-4 py-1.5 text-sm md:text-md lg:text-[18px] font-semibold whitespace-nowrap text-white shadow-xs transition-all duration-300 hover:bg-[#8d5a4d]"
                    >
                        <CalendarCheck className="h-4 w-4 lg:h-5 lg:w-5" />
                        <span>Cek Jadwal</span>
                    </button>
                </div>

                <div className="ml-auto block md:hidden">
                    <AppLogo setting={setting} logoSize={100} href={catalogHref} />
                </div>
            </div>

            {/* nav: mobile */}
            <div
                className={`transform transition-all duration-300 ease-in-out md:hidden ${isMenuOpen ? 'max-h-96 scale-100 opacity-100' : 'max-h-0 scale-95 opacity-0'
                    } overflow-hidden`}
            >
                <div className="space-y-1.5 bg-[#FFFBF4] px-3 py-3">
                    <a
                        href={`/form`}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => setIsMenuOpen(false)}
                        className="block cursor-pointer px-3 py-2 text-sm font-medium text-slate-600 hover:text-first"
                    >
                        Order Form
                    </a>

                    <Link
                        href="/cara-pemesanan"
                        onClick={handleInfoNavigation}
                        className="block cursor-pointer px-3 py-2 text-sm font-medium text-slate-600 hover:text-first"
                    >
                        Cara Pemesanan
                    </Link>
                    <Link
                        href="/syarat-ketentuan"
                        onClick={handleInfoNavigation}
                        className="block cursor-pointer px-3 py-2 text-sm font-medium text-slate-600 hover:text-first"
                    >
                        Syarat & Ketentuan
                    </Link>
                    <a
                        href={`https://wa.me/${formatWhatsAppNumber(whatsapp_number ?? '628877935678')}?text=${encodeURIComponent(message)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block cursor-pointer px-3 py-2 text-sm font-medium text-slate-600 hover:text-first"
                    >
                        Kontak
                    </a>
                    <button
                        type="button"
                        onClick={() => {
                            setShowScheduleModal(true);
                            setIsMenuOpen(false);
                        }}
                        className="mt-1 flex w-full cursor-pointer items-center gap-2 rounded-md bg-[#A27163] px-3 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#8d5a4d]"
                    >
                        <CalendarCheck className="h-4 w-4" />
                        <span>Cek Jadwal</span>
                    </button>
                </div>
            </div>
        </nav>
    );
};

export default NavBar;
