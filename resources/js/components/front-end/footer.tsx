import { saveCatalogQuery } from '@/lib/catalog-navigation';
import { AppSetting } from '@/types/models';
import { formatWhatsAppNumber } from '@/utils/format';
import { Link } from '@inertiajs/react';
import { Instagram, Mail, MapPin, MessageCircle, ShoppingBag } from 'lucide-react';
import AppLogo from './app-logo';
// import InstallPwaButton from './install-pwa-button';

interface FooterProps {
    setting: AppSetting;
    setShowScheduleModal: (param: boolean) => void;
}

const Footer = ({ setting, setShowScheduleModal }: FooterProps) => {
    const { address, description, instagram, app_name, whatsapp_number, email } = setting;
    const message = 'Hai Kak! Aku mau sewa dress. Boleh dibantu proses selanjutnya? Terima kasih';

    const handleInfoNavigation = () => {
        if (typeof window !== 'undefined' && window.location.pathname === '/') {
            saveCatalogQuery();
        }
    };

    return (
        <footer className="mt-10 bg-white py-4 text-slate-700">
            <hr className="mb-7 mx-6 md:mx-10 border-t border-slate-200" />
            <div className="mx-auto w-full px-4 md:px-12 lg:px-16">
                <div className="grid grid-cols-1 gap-5 md:grid-cols-4">
                    {/* general info */}
                    <div className="">
                        <AppLogo setting={setting} logoSize={160} />
                        <p className="my-3 text-left text-sm text-slate-500 md:my-5 md:text-sm">
                            {description ??
                                'Koleksi pakaian eksklusif untuk setiap acara. Nikmati pengalaman sewa yang nyaman, cepat, dan berkualitas tinggi.'}
                        </p>
                        <div className="flex items-center space-x-1">
                            <MapPin className="h-4 w-4 text-first md:h-5 md:w-5" />
                            <span className="text-sm text-slate-500 md:text-sm">{address ?? 'Bandung, Indonesia'}</span>
                        </div>
                    </div>

                    {/* service info */}
                    <div className="pl-0 md:pl-11">
                        <h4 className="md:text-md lg:text-[16px] mb-2 text-sm font-bold md:mb-3">Informasi</h4>
                        <ul className="space-y-1 text-sm md:text-sm">
                            <li>
                                <button
                                    onClick={() => {
                                        setShowScheduleModal(true);
                                    }}
                                    className="cursor-pointer text-slate-500 transition duration-300 hover:text-first"
                                >
                                    Cek Jadwal
                                </button>
                            </li>
                            <li>
                                <Link
                                    href="/cara-pemesanan"
                                    onClick={handleInfoNavigation}
                                    className="cursor-pointer text-slate-500 transition duration-300 hover:text-first"
                                >
                                    Cara Pemesanan
                                </Link>
                            </li>
                            <li>
                                <Link
                                    href="/syarat-ketentuan"
                                    onClick={handleInfoNavigation}
                                    className="cursor-pointer text-slate-500 transition duration-300 hover:text-first"
                                >
                                    Syarat & Ketentuan
                                </Link>
                            </li>
                            {/* <li>
                                <InstallPwaButton />
                            </li> */}
                            <li>
                                <a
                                    href={`/form`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="cursor-pointer text-slate-500 transition duration-300 hover:text-first"
                                >
                                    <ShoppingBag className="-mt-1 mr-0.5 inline-block h-4 w-4" /> Form Order
                                </a>
                            </li>
                        </ul>
                    </div>

                    {/* medsos */}
                    <div>
                        <h4 className="md:text-md lg:text-[16px] mb-2 text-sm font-semibold md:mb-3">Media Sosial</h4>
                        <ul className="space-y-1">
                            <li>
                                <a
                                    href={`https://www.instagram.com/${instagram ?? 'qatia.rent'}`}
                                    target="_blank"
                                    className="flex items-center text-sm text-slate-500 transition duration-300 hover:text-first md:text-sm"
                                >
                                    <Instagram className="mr-1 inline h-4 w-4 text-first" />
                                    {instagram ?? 'qatia.rent'}
                                </a>
                            </li>
                        </ul>
                    </div>

                    {/* kontak */}
                    <div>
                        <h4 className="md:text-md lg:text-[16px] mb-2 text-sm font-semibold md:mb-3">Kontak</h4>
                        <div className="space-y-1 md:space-y-2">
                            <div className="flex items-center space-x-1">
                                <MessageCircle className="h-4 w-4 text-first" />
                                <a
                                    href={`https://wa.me/${formatWhatsAppNumber(whatsapp_number ?? '08877935678')}?text=${encodeURIComponent(message)}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    <span className="text-sm text-slate-500 transition duration-300 hover:text-first md:text-sm">
                                        {whatsapp_number?.trim() ?? '08877935678'}
                                    </span>
                                </a>
                            </div>
                            {email && (
                                <div className="flex items-center space-x-1">
                                    <Mail className="h-4 w-4 text-first" />
                                    <span className="text-sm text-slate-500 md:text-sm">{email}</span>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                <div className="mt-16 text-center">
                    <p className="text-sm font-semibold text-slate-500">&copy; 2025 {app_name ?? 'Qatiarent'}. All rights reserved.</p>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
