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
                        <p className="font-dm-sans mb-3 text-left text-sm text-slate-400 md:mb-3 md:text-md">
                            {description ??
                                'Koleksi pakaian eksklusif untuk setiap acara. Nikmati pengalaman sewa yang nyaman, cepat, dan berkualitas tinggi.'}
                        </p>
                        <div className="flex items-center space-x-1">
                            <MapPin className="h-4 w-4 text-first md:h-5 md:w-5" />
                            <span className="font-dm-sans text-sm text-slate-400 md:text-md">{address ?? 'Bandung, Indonesia'}</span>
                        </div>
                    </div>

                    {/* service info */}
                    <div className="pl-0 md:pl-11">
                        <h4 className="md:text-lg lg:text-lg mb-1 text-md font-bold md:mb-1">Informasi</h4>
                        <ul className="space-y-1 text-sm md:text-sm lg:text-md font-dm-sans">
                            <li>
                                <button
                                    onClick={() => {
                                        setShowScheduleModal(true);
                                    }}
                                    className="cursor-pointer text-slate-400 transition duration-300 hover:text-first"
                                >
                                    Cek Jadwal
                                </button>
                            </li>
                            <li>
                                <Link
                                    href="/cara-pemesanan"
                                    onClick={handleInfoNavigation}
                                    className="cursor-pointer text-slate-400 transition duration-300 hover:text-first"
                                >
                                    Cara Pemesanan
                                </Link>
                            </li>
                            <li>
                                <Link
                                    href="/syarat-ketentuan"
                                    onClick={handleInfoNavigation}
                                    className="cursor-pointer text-slate-400 transition duration-300 hover:text-first"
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
                                    className="cursor-pointer text-slate-400 transition duration-300 hover:text-first"
                                >
                                    <ShoppingBag className="-mt-1 mr-0.5 inline-block h-4 w-4" /> Form Order
                                </a>
                            </li>
                        </ul>
                    </div>

                    {/* medsos */}
                    <div>
                        <h4 className="md:text-lg lg:text-lg mb-1 text-md font-semibold md:mb-1">Media Sosial</h4>
                        <ul className="space-y-1 font-dm-sans">
                            <li>
                                <a
                                    href={`https://www.instagram.com/${instagram ?? 'qatia.rent'}`}
                                    target="_blank"
                                    className="flex items-center text-sm text-slate-400 transition duration-300 hover:text-first md:text-md"
                                >
                                    <Instagram className="mr-1 inline h-4 w-4 text-first" />
                                    {instagram ?? 'qatia.rent'}
                                </a>
                            </li>
                        </ul>
                    </div>

                    {/* kontak */}
                    <div>
                        <h4 className="md:text-lg lg:text-lg mb-1 text-md font-semibold md:mb-1">Kontak</h4>
                        <div className="space-y-1 md:space-y-2 font-dm-sans">
                            <div className="flex items-center space-x-1">
                                <MessageCircle className="h-4 w-4 text-first" />
                                <a
                                    href={`https://wa.me/${formatWhatsAppNumber(whatsapp_number ?? '08877935678')}?text=${encodeURIComponent(message)}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    <span className="text-sm text-slate-400 transition duration-300 hover:text-first md:text-sm lg:text-md">
                                        {whatsapp_number?.trim() ?? '08877935678'}
                                    </span>
                                </a>
                            </div>
                            {email && (
                                <div className="flex items-center space-x-1">
                                    <Mail className="h-4 w-4 text-first" />
                                    <span className="text-sm text-slate-400 md:text-sm lg:text-md">{email}</span>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                <div className="mt-16 text-center">
                    <p className="font-dm-sans text-sm md:text-md font-normal text-slate-400">&copy; 2025 {app_name ?? 'Qatiarent'}. All rights reserved.</p>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
