import { useState } from 'react';
import { Trees } from 'lucide-react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  caption?: string;
  showCaption?: boolean;
  priority?: boolean;
  sizes?: string;
  width?: number;
  height?: number;
}

function getWebpSources(src: string): { srcSet: string } | null {
  const isOptimisedLocal =
    (src.startsWith('/src/assets/images/') && src.endsWith('.jpg')) ||
    src === '/assets/videos/sambodhi-wedding-film-poster.jpg';

  if (!isOptimisedLocal) return null;

  const base = src.slice(0, -4);
  return {
    srcSet: `${base}-768.webp 768w, ${base}.webp 1440w`,
  };
}

export function ResilientImage({
  src,
  alt,
  className = 'w-full h-full object-cover',
  caption,
  showCaption = false,
  priority = false,
  sizes = '(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 1200px',
  width,
  height,
}: ResilientImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className="w-full h-full bg-gradient-to-br from-[#172C24] via-[#243B31] to-[#344536] flex flex-col items-center justify-center p-6 text-center text-[#F4F0E7]"
      >
        <Trees className="w-8 h-8 text-[#C5A46D] mb-3 opacity-80" strokeWidth={1.25} />
        <p className="font-editorial text-lg tracking-wide">{alt}</p>
        {caption && <p className="text-xs text-[#E7DFD0]/70 mt-1">{caption}</p>}
      </div>
    );
  }

  const webp = getWebpSources(src);

  return (
    <div className="relative w-full h-full overflow-hidden">
      <picture className="block w-full h-full">
        {webp && (
          <source
            type="image/webp"
            srcSet={webp.srcSet}
            sizes={priority ? '100vw' : sizes}
          />
        )}
        <img
          src={src}
          alt={alt}
          width={width}
          height={height}
          referrerPolicy="no-referrer"
          loading={priority ? 'eager' : 'lazy'}
          decoding={priority ? 'sync' : 'async'}
          fetchPriority={priority ? 'high' : undefined}
          onError={() => setFailed(true)}
          className={className}
        />
      </picture>
      {showCaption && caption && (
        <span className="pointer-events-none absolute bottom-3 left-3 bg-[#172C24]/80 backdrop-blur-sm text-[#F4F0E7]/90 text-[11px] tracking-wide px-2.5 py-1">
          {caption}
        </span>
      )}
    </div>
  );
}
