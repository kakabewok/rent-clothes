import React, { useState } from 'react';

type BannerImageProps = {
    src: string;
    alt: string;
    className?: string;
    imageClassName?: string;
    loading?: 'lazy' | 'eager';
};

const BannerImage: React.FC<BannerImageProps> = ({ src, alt, className, imageClassName = 'object-contain', loading = 'lazy' }) => {
    const [loaded, setLoaded] = useState<boolean>(false);

    return (
        <div className={`relative overflow-hidden ${className}`}>
            {!loaded && <div className="absolute inset-0 animate-pulse bg-slate-100" />}

            <img
                src={src}
                alt={alt}
                loading={loading}
                onLoad={() => setLoaded(true)}
                onError={() => setLoaded(true)}
                className={`h-full w-full ${imageClassName} object-center transition-opacity duration-300 ${loaded ? 'opacity-100' : 'opacity-0'}`}
                style={!loaded ? { visibility: 'hidden' } : {}}
            />
        </div>
    );
};

export default BannerImage;
