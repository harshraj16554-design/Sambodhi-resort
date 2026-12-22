import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight, Expand, X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { GALLERY_ITEMS, type GalleryItem } from '../data/resortData';
import { ResilientImage } from './ResilientImage';
import { ClipRevealFrame, EditorialReveal, SubtleTiltCard } from './MotionPrimitives';

const CATEGORIES: Array<'All' | GalleryItem['category']> = [
  'All',
  'Resort',
  'Accommodation',
  'Swimming Pool',
  'Dining',
  'Nature',
  'Events',
];

interface GallerySectionProps {
  compact?: boolean;
}

export function GallerySection({ compact = false }: GallerySectionProps) {
  const [searchParams] = useSearchParams();
  const [selectedCategory, setSelectedCategory] = useState<'All' | GalleryItem['category']>('All');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const touchStartXRef = useRef<number | null>(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const param = searchParams.get('category') as 'All' | GalleryItem['category'] | null;
    if (param && CATEGORIES.includes(param)) {
      setSelectedCategory(param);
      setLightboxIndex(null);
    }
  }, [searchParams]);

  const filteredItems =
    selectedCategory === 'All' || selectedCategory === 'Resort'
      ? GALLERY_ITEMS
      : GALLERY_ITEMS.filter((item) => item.category === selectedCategory);

  const visibleItems = compact ? filteredItems.slice(0, 6) : filteredItems;

  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) => (prev === null ? null : (prev + 1) % visibleItems.length));
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev - 1 + visibleItems.length) % visibleItems.length
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxIndex, visibleItems.length]);

  const activeItem = lightboxIndex !== null ? visibleItems[lightboxIndex] : null;

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    touchStartXRef.current = e.changedTouches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (touchStartXRef.current === null || lightboxIndex === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartXRef.current;
    const delta = endX - touchStartXRef.current;
    touchStartXRef.current = null;
    if (Math.abs(delta) < 40) return;
    if (delta < 0) {
      setLightboxIndex((lightboxIndex + 1) % visibleItems.length);
    } else {
      setLightboxIndex((lightboxIndex - 1 + visibleItems.length) % visibleItems.length);
    }
  };

  const getMasonryLayout = (idx: number): string => {
    switch (idx % 6) {
      case 0:
        return 'lg:col-span-7 aspect-[16/10]';
      case 1:
        return 'lg:col-span-5 aspect-[4/3] lg:aspect-[5/4] lg:translate-y-6';
      case 2:
        return 'lg:col-span-4 aspect-[3/4] sm:aspect-[4/5]';
      case 3:
        return 'lg:col-span-4 aspect-[4/3] lg:self-center';
      case 4:
        return 'lg:col-span-4 aspect-[4/5] lg:-translate-y-4';
      default:
        return 'lg:col-span-12 aspect-[21/9]';
    }
  };

  return (
    <section className="py-24 lg:py-32 bg-[#F5F1E8]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
        <EditorialReveal className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-14 lg:mb-20">
          <div className="max-w-2xl space-y-4">
            <div className="flex items-center gap-3 text-[11px] uppercase tracking-[0.26em] text-[#C6A66A]">
              <span>Signature Gallery</span>
              <span className="w-8 h-px bg-[#C6A66A]/60" aria-hidden="true" />
              <span>Visual Archive</span>
            </div>
            <h2 className="font-editorial text-4xl sm:text-5xl lg:text-6xl text-[#101E19] leading-[1.06]">
              A Closer Look at Sambodhi.
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Gallery category filter"
            className="flex flex-wrap items-center gap-2 border-b border-[#292A25]/12 pb-2"
          >
            {CATEGORIES.map((cat) => {
              const active = selectedCategory === cat;
              if (
                cat === 'Resort' ||
                cat === 'Accommodation' ||
                cat === 'Dining' ||
                cat === 'Events'
              ) {
                const to =
                  cat === 'Resort'
                    ? '/gallery/resort'
                    : cat === 'Accommodation'
                      ? '/gallery/accommodation'
                      : cat === 'Dining'
                        ? '/gallery/dining'
                        : '/gallery/events';
                return (
                  <Link
                    key={cat}
                    to={to}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-[11px] font-medium tracking-[0.15em] uppercase text-[#243A2E] hover:text-[#101E19] hover:bg-[#D9D0BD]/55 transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>{cat}</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                );
              }
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setSelectedCategory(cat);
                    setLightboxIndex(null);
                  }}
                  className={`px-3.5 py-2 text-[11px] font-medium tracking-[0.15em] uppercase transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#101E19] text-[#F5F1E8]'
                      : 'text-[#243A2E] hover:text-[#101E19] hover:bg-[#D9D0BD]/55'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </EditorialReveal>

        {!compact && (
          <div className="mb-12 flex flex-col lg:flex-row lg:items-center justify-between gap-5 border border-[#C6A66A]/35 bg-[#101E19] text-[#F5F1E8] px-6 py-5">
            <div>
              <p className="text-[11px] uppercase tracking-[0.22em] text-[#C6A66A]">
                Featured Collections · 15 Distinct Plates Each
              </p>
              <p className="font-editorial text-2xl sm:text-3xl mt-0.5">
                Explore Our Curated Sanctuary &amp; Accommodation Galleries
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                to="/gallery/resort"
                className="inline-flex items-center justify-center gap-2.5 px-5 py-3 bg-[#C6A66A] text-[#101E19] hover:bg-[#d5b982] text-xs font-semibold uppercase tracking-[0.18em] transition-colors whitespace-nowrap shrink-0"
              >
                <span>Resort Gallery</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/gallery/accommodation"
                className="inline-flex items-center justify-center gap-2.5 px-5 py-3 border border-[#C6A66A]/65 text-[#F5F1E8] hover:bg-[#C6A66A]/15 text-xs font-semibold uppercase tracking-[0.18em] transition-colors whitespace-nowrap shrink-0"
              >
                <span>Accommodation Gallery</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/gallery/dining"
                className="inline-flex items-center justify-center gap-2.5 px-5 py-3 border border-[#F5F1E8]/35 text-[#F5F1E8] hover:border-[#C6A66A] hover:text-[#C6A66A] text-xs font-semibold uppercase tracking-[0.18em] transition-colors whitespace-nowrap shrink-0"
              >
                <span>Dining Gallery</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/gallery/events"
                className="inline-flex items-center justify-center gap-2.5 px-5 py-3 border border-[#F5F1E8]/35 text-[#F5F1E8] hover:border-[#C6A66A] hover:text-[#C6A66A] text-xs font-semibold uppercase tracking-[0.18em] transition-colors whitespace-nowrap shrink-0"
              >
                <span>Events Gallery</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/gallery/videos"
                className="inline-flex items-center justify-center gap-2.5 px-5 py-3 border border-[#C6A66A]/65 text-[#C6A66A] hover:bg-[#C6A66A] hover:text-[#101E19] text-xs font-semibold uppercase tracking-[0.18em] transition-colors whitespace-nowrap shrink-0"
              >
                <span>Videos Gallery</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        )}

        {/* Asymmetric Editorial Masonry with 3D Hover Tilt */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {visibleItems.map((item, idx) => (
            <ClipRevealFrame
              key={item.id}
              delay={Math.min(idx * 0.06, 0.25)}
              className={getMasonryLayout(idx)}
            >
              <SubtleTiltCard intensity={2.6} className="w-full h-full">
                <button
                  type="button"
                  onClick={() => setLightboxIndex(idx)}
                  className="group relative w-full h-full overflow-hidden bg-[#D9D0BD]/40 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#101E19]"
                >
                  <ResilientImage
                    src={item.media.src}
                    alt={item.media.alt}
                    className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#101E19]/88 via-[#101E19]/15 to-transparent opacity-80 group-hover:opacity-95 transition-opacity" />

                  <div className="absolute top-4 right-4 w-10 h-10 bg-[#101E19]/75 backdrop-blur-sm border border-[#C6A66A]/45 flex items-center justify-center text-[#F5F1E8] opacity-0 group-hover:opacity-100 transition-all duration-300">
                    <Expand className="w-4 h-4" />
                  </div>

                  <div className="absolute inset-x-0 bottom-0 p-5 sm:p-7 transform transition-transform duration-300 group-hover:-translate-y-1">
                    <p className="text-[11px] uppercase tracking-[0.22em] text-[#C6A66A] mb-1.5">
                      {item.category}
                    </p>
                    <h3 className="font-editorial text-2xl sm:text-3xl text-[#F5F1E8] leading-tight">
                      {item.title}
                    </h3>
                    <p className="text-xs text-[#D9D0BD]/90 mt-1.5 line-clamp-1">{item.caption}</p>
                  </div>
                </button>
              </SubtleTiltCard>
            </ClipRevealFrame>
          ))}
        </div>
      </div>

      {/* Fullscreen Lightbox with Keyboard & Mobile Touch Swipe */}
      <AnimatePresence>
        {activeItem && lightboxIndex !== null && (
          <motion.div
            initial={reduceMotion ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            role="dialog"
            aria-modal="true"
            aria-label={activeItem.title}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            className="fixed inset-0 z-50 bg-[#101E19]/96 backdrop-blur-md flex flex-col justify-between p-4 sm:p-8"
          >
            <div className="flex items-center justify-between text-[#F5F1E8]">
              <div className="text-xs tracking-[0.18em] uppercase text-[#C6A66A] tabular-nums">
                {activeItem.category} · {lightboxIndex + 1} / {visibleItems.length}
              </div>
              <button
                type="button"
                onClick={() => setLightboxIndex(null)}
                aria-label="Close lightbox"
                className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center text-[#F5F1E8] hover:text-[#C6A66A] cursor-pointer"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="relative flex-1 flex items-center justify-center my-4 overflow-hidden">
              <button
                type="button"
                onClick={() =>
                  setLightboxIndex((lightboxIndex - 1 + visibleItems.length) % visibleItems.length)
                }
                aria-label="Previous image"
                className="absolute left-2 sm:left-4 z-10 min-w-[44px] min-h-[44px] bg-[#101E19]/80 border border-[#C6A66A]/45 text-[#F5F1E8] flex items-center justify-center hover:border-[#C6A66A] cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>

              <motion.img
                key={activeItem.id}
                initial={reduceMotion ? { opacity: 1 } : { opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                src={activeItem.media.src}
                alt={activeItem.media.alt}
                referrerPolicy="no-referrer"
                className="max-h-[75vh] max-w-full object-contain border border-[#C6A66A]/25"
              />

              <button
                type="button"
                onClick={() => setLightboxIndex((lightboxIndex + 1) % visibleItems.length)}
                aria-label="Next image"
                className="absolute right-2 sm:right-4 z-10 min-w-[44px] min-h-[44px] bg-[#101E19]/80 border border-[#C6A66A]/45 text-[#F5F1E8] flex items-center justify-center hover:border-[#C6A66A] cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>

            <div className="text-center text-[#F5F1E8]">
              <h3 className="font-editorial text-2xl sm:text-3xl">{activeItem.title}</h3>
              <p className="text-xs text-[#D9D0BD]/85 mt-1">
                {activeItem.caption}
                {activeItem.media.isIllustrative && ' · Illustrative Concept Visual'}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
