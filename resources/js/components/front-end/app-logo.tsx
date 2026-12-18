import { getMediaUrl } from '@/lib/media';
import { AppSetting } from '@/types/models';
import { Link } from '@inertiajs/react';

interface AppLogoProps {
    setting: AppSetting;
    logoSize?: number;
    className?: string;
    href?: string;
}

const AppLogo = ({ setting, logoSize = 50, className, href = '/' }: AppLogoProps) => {
    return (
        <Link href={href} className={`${className}`}>
            <div className="flex-shrink-0">
                {setting.app_logo ? (
                    <img
                        src={getMediaUrl(setting.app_logo, 240)}
                        width={logoSize}
                        height={logoSize}
                        alt="App Logo"
                        loading="eager"
                        decoding="sync"
                        fetchPriority="high"
                        className="rounded object-cover"
                    />
                ) : (
                    <h1 className="text-2xl font-bold text-gray-700">{setting.app_name ?? 'Qatiarent'}</h1>
                )}
            </div>
        </Link>
    );
};

export default AppLogo;
