import { useEffect, useRef, useState } from 'react';

interface LoopingVideoTileProps {
  src: string;
  title: string;
  className?: string;
  aspectClass?: string;
  onClick?: () => void;
  ctaLabel?: string;
}

export function LoopingVideoTile({
  src,
  title,
  className = '',
  aspectClass = 'aspect-[9/14]',
  onClick,
  ctaLabel,
}: LoopingVideoTileProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [inView, setInView] = useState(false);

  // Lazy-load & play only when visible in viewport for crisp mobile performance
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
      },
      { rootMargin: '160px 0px', threshold: 0.1 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (inView) {
      const p = video.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => {
          // Ignore muted autoplay interruption
        });
      }
    } else {
      video.pause();
    }
  }, [inView]);

  return (
    <div
      ref={containerRef}
      onClick={onClick}
      onKeyDown={(e) => {
        if (onClick && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          onClick();
        }
      }}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      aria-label={onClick ? title : undefined}
      className={`relative overflow-hidden bg-[#261215] group ${aspectClass} ${
        onClick ? 'cursor-pointer' : ''
      } ${className}`}
    >
      <video
        ref={videoRef}
        src={src}
        muted
        loop
        playsInline
        preload="metadata"
        className="w-full h-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03]"
      />
      {(title || ctaLabel) && (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#1A090D]/86 via-[#1A090D]/42 to-transparent p-3.5 sm:p-5 pt-12 flex items-end justify-between gap-2.5">
          <p className="font-serif-luxury text-lg sm:text-xl font-semibold text-[#FAF4EB] leading-tight line-clamp-2">
            {title}
          </p>
          {ctaLabel && (
            <span className="px-3 py-1.5 rounded-lg bg-[#8E4A4D] group-hover:bg-[#5B1E25] text-[#FAF4EB] text-xs sm:text-[13px] font-semibold whitespace-nowrap shrink-0 transition-colors">
              {ctaLabel}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
