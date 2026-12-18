import React from 'react';

type BannerImageProps = {
    src: string;
    srcSet?: string;
    sizes?: string;
    alt: string;
    className?: string;
    imageClassName?: string;
    loading?: 'lazy' | 'eager';
    fetchPriority?: 'high' | 'low' | 'auto';
    decoding?: 'sync' | 'async' | 'auto';
    width?: number;
    height?: number;
};

const BannerImage: React.FC<BannerImageProps> = ({
    src,
    srcSet,
    sizes,
    alt,
    className,
    imageClassName = 'object-contain',
    loading = 'eager',
    fetchPriority = 'auto',
    decoding = 'async',
    width = 640,
    height = 480,
}) => {
    return (
        <div className={`relative overflow-hidden bg-slate-100 ${className ?? ''}`}>
            <img
                src={src}
                srcSet={srcSet}
                sizes={sizes}
                alt={alt}
                width={width}
                height={height}
                loading={loading}
                decoding={decoding}
                fetchPriority={fetchPriority}
                className={`h-full w-full ${imageClassName} object-center`}
            />
        </div>
    );
};

export default BannerImage;
