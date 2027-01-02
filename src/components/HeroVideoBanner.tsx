import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { HERO_DEFAULT_PHOTOS, HERO_DEFAULT_VIDEOS } from '../data/initialCatalog';
import { useStore } from '../context/StoreContext';
import { BoutiqueImage } from './BoutiqueImage';

// Exact 6-second display duration per slide across all videos and photographs
const SLIDE_DURATION_MS = 6000;

interface HeroSlide {
  id: string;
  type: 'video' | 'photo';
  src: string;
  label: string;
  action: () => void;
}

export function HeroVideoBanner() {
  const { settings, categories, navigate } = useStore();

  // Unified multimedia carousel sequence:
  // 1. Video 1 (6s cropped HD) -> 2. Video 2 (6s cropped HD) -> 3. Video 3 BLACK SAREE (6s cropped HD)
  // 4. Photograph 1 -> 5. Photograph 2 -> 6. Photograph 3 -> 7. Photograph 4 -> loops smoothly to Video 1.
  const slides: HeroSlide[] = useMemo(() => {
    const customVideos = settings.heroVideoUrls.filter(Boolean).slice(0, 3);
    const customPhotos = settings.heroPhotoUrls.filter(Boolean).slice(0, 6);

    const videoSlides: HeroSlide[] =
      customVideos.length > 0
        ? customVideos.map((url, idx) => ({
            id: `hero-vid-custom-${idx}`,
            type: 'video',
            src: url,
            label: categories[idx]?.name || `Campaign Film ${idx + 1}`,
            action: () =>
              categories[idx]
                ? navigate({ page: 'shop', categorySlug: categories[idx].slug })
                : navigate({ page: 'shop', filter: 'all' }),
          }))
        : HERO_DEFAULT_VIDEOS.map((vid, idx) => ({
            id: `hero-vid-default-${idx}`,
            type: 'video',
            src: vid.src,
            label: vid.label,
            action: () => navigate({ page: 'shop', categorySlug: vid.categorySlug }),
          }));

    const photoSlides: HeroSlide[] =
      customPhotos.length > 0
        ? customPhotos.map((url, idx) => ({
            id: `hero-photo-custom-${idx}`,
            type: 'photo',
            src: url,
            label: categories[idx]?.name || `Featured Look ${idx + 1}`,
            action: () =>
              categories[idx]
                ? navigate({ page: 'shop', categorySlug: categories[idx].slug })
                : navigate({ page: 'shop', filter: 'all' }),
          }))
        : HERO_DEFAULT_PHOTOS.map((photo, idx) => ({
            id: `hero-photo-default-${idx}`,
            type: 'photo',
            src: photo.src,
            label: photo.label,
            action: () => navigate({ page: 'product', slug: photo.productSlug }),
          }));

    return [...videoSlides, ...photoSlides];
  }, [settings.heroVideoUrls, settings.heroPhotoUrls, categories, navigate]);

  const [activeIndex, setActiveIndex] = useState(0);
  const videoRefs = useRef<Record<string, HTMLVideoElement | null>>({});

  useEffect(() => {
    if (activeIndex >= slides.length) {
      setActiveIndex(0);
    }
  }, [slides.length, activeIndex]);

  // Continuous 6-second cycle through videos -> photos -> back to Video 1
  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, SLIDE_DURATION_MS);
    return () => window.clearInterval(timer);
  }, [slides.length, activeIndex]);

  // Keep active video playing from frame 0 and next video pre-buffered near frame 0
  // so crossfades are buttery smooth with zero flashing or blank frames.
  useEffect(() => {
    const nextIdx = (activeIndex + 1) % slides.length;
    slides.forEach((slide, idx) => {
      if (slide.type !== 'video') return;
      const video = videoRefs.current[slide.id];
      if (!video) return;

      if (idx === activeIndex) {
        try {
          video.currentTime = 0;
          const p = video.play();
          if (p && typeof p.catch === 'function') {
            p.catch(() => {
              // Ignore browser autoplay interruption
            });
          }
        } catch {
          // Ignore seek errors before metadata finishes loading
        }
      } else {
        try {
          video.pause();
          if (idx === nextIdx) {
            video.currentTime = 0;
          }
        } catch {
          // Ignore seek errors
        }
      }
    });
  }, [activeIndex, slides]);

  const goTo = (index: number) => {
    if (slides.length === 0) return;
    setActiveIndex((index + slides.length) % slides.length);
  };

  if (slides.length === 0) return null;

  const activeSlide = slides[activeIndex];

  return (
    <section
      className="max-w-7xl mx-auto px-4 sm:px-6 pb-10 sm:pb-14"
      aria-label="Hero fashion showcase"
    >
      <div className="flex items-end justify-between gap-4 mb-5 sm:mb-6">
        <div>
          <h1 className="font-serif-luxury text-[1.95rem] sm:text-[2.8rem] lg:text-[3.05rem] font-bold text-[#0E1A11] leading-[1.1] tracking-tight text-balance drop-shadow-[0_1px_0_rgba(255,255,255,0.28)]">
            The Signature Showcase
          </h1>
          <p className="text-[15px] sm:text-[17px] font-medium text-[#15291B] mt-1.5">
            Curated campaign films &amp; drapes in seamless harmony
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => goTo(activeIndex - 1)}
            aria-label="Previous slide"
            className="w-10 h-10 sm:w-11 sm:h-11 rounded-full border border-[#FAF6EF]/55 bg-gradient-to-b from-[#FAF6EF] to-[#E6EBE5] text-[#0E1A11] hover:bg-[#5B1E25] hover:from-[#6A262E] hover:to-[#4A171E] hover:text-[#FAF6EF] hover:border-[#5B1E25] flex items-center justify-center transition-all shadow-md cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => goTo(activeIndex + 1)}
            aria-label="Next slide"
            className="w-10 h-10 sm:w-11 sm:h-11 rounded-full border border-[#FAF6EF]/55 bg-gradient-to-b from-[#FAF6EF] to-[#E6EBE5] text-[#0E1A11] hover:bg-[#5B1E25] hover:from-[#6A262E] hover:to-[#4A171E] hover:text-[#FAF6EF] hover:border-[#5B1E25] flex items-center justify-center transition-all shadow-md cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Single unified 9:14 stage matching the exact watermark-cropped HD video ratio.
          Both videos and photographs share the exact same container dimensions. */}
      <div className="relative mx-auto w-full max-w-[440px] sm:max-w-[470px] lg:max-w-[500px] aspect-[9/14] rounded-3xl overflow-hidden bg-[#1D2B20] shadow-[0_24px_52px_-16px_rgba(12,26,16,0.62)] border border-[#E7EFE8]/45">
        {slides.map((slide, idx) => {
          const isActive = idx === activeIndex;
          return (
            <div
              key={slide.id}
              aria-hidden={!isActive}
              className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
                isActive ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
              }`}
            >
              {slide.type === 'video' ? (
                <video
                  ref={(el) => {
                    videoRefs.current[slide.id] = el;
                  }}
                  src={slide.src}
                  preload={idx <= 1 ? 'auto' : 'metadata'}
                  muted
                  playsInline
                  autoPlay={idx === 0}
                  loop
                  className="w-full h-full object-cover object-top"
                />
              ) : (
                <BoutiqueImage
                  src={slide.src}
                  alt={slide.label}
                  objectPosition="object-center"
                  loading="eager"
                  className="w-full h-full"
                />
              )}
            </div>
          );
        })}

        {/* Subtle bottom-only contrast scrim keeping model & saree completely unobstructed */}
        <div className="absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-[#1A090D]/88 via-[#1A090D]/42 to-transparent px-5 pb-5 pt-20 flex items-end justify-between gap-4">
          <div className="min-w-0">
            <p className="font-serif-luxury text-[1.45rem] sm:text-[1.75rem] font-semibold text-[#FAF4EB] leading-tight line-clamp-2">
              {activeSlide.label}
            </p>
            <div
              className="mt-3 flex items-center gap-1.5"
              role="tablist"
              aria-label="Showcase slides"
            >
              {slides.map((s, idx) => (
                <button
                  key={`dot-${s.id}`}
                  type="button"
                  role="tab"
                  aria-selected={idx === activeIndex}
                  aria-label={`Show slide ${idx + 1}: ${s.label}`}
                  onClick={() => goTo(idx)}
                  className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                    idx === activeIndex
                      ? 'w-7 bg-[#E7C2B9]'
                      : 'w-2 bg-[#FAF4EB]/45 hover:bg-[#FAF4EB]/80'
                  }`}
                />
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={activeSlide.action}
            className="px-4 py-2.5 rounded-xl bg-[#8E4A4D] hover:bg-[#5B1E25] text-[#FAF4EB] text-sm font-semibold tracking-wide transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-md"
          >
            Explore
          </button>
        </div>
      </div>
    </section>
  );
}
