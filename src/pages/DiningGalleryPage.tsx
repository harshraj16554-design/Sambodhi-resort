import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Expand,
  Eye,
  EyeOff,
  X,
} from 'lucide-react';
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'motion/react';
import { ResilientImage } from '../components/ResilientImage';
import {
  ClipRevealFrame,
  EditorialReveal,
  LineReveal,
} from '../components/MotionPrimitives';
import {
  DINING_COLLECTIONS,
  DINING_FILTER_OPTIONS,
  DINING_GALLERY_HERO,
  DINING_GALLERY_PLATES,
  type DiningCollectionMeta,
  type DiningGalleryFilter,
  type DiningGalleryPlate,
} from '../data/diningGalleryMedia';

const EASE_EDITORIAL = [0.16, 1, 0.3, 1] as const;

export function DiningGalleryPage() {
  const reduceMotion = useReducedMotion();

  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroScale = useTransform(heroScroll, [0, 1], reduceMotion ? [1, 1] : [1, 1.07]);
  const heroTextY = useTransform(heroScroll, [0, 1], reduceMotion ? [0, 0] : [0, 36]);

  const [activeFilter, setActiveFilter] = useState<DiningGalleryFilter>('all');
  const [lightboxPlateId, setLightboxPlateId] = useState<string | null>(null);
  const [showCaptions, setShowCaptions] = useState(true);
  const touchStartXRef = useRef<number | null>(null);

  const visiblePlates: DiningGalleryPlate[] =
    activeFilter === 'all'
      ? DINING_GALLERY_PLATES
      : DINING_GALLERY_PLATES.filter((plate) => plate.collection === activeFilter);

  const lightboxIndex =
    lightboxPlateId !== null
      ? visiblePlates.findIndex((plate) => plate.id === lightboxPlateId)
      : -1;
  const activePlate = lightboxIndex >= 0 ? visiblePlates[lightboxIndex] : null;

  const visibleCollections: DiningCollectionMeta[] =
    activeFilter === 'all'
      ? DINING_COLLECTIONS
      : DINING_COLLECTIONS.filter((col) => col.key === activeFilter);

  useEffect(() => {
    if (!activePlate || lightboxIndex < 0) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxPlateId(null);
      } else if (e.key === 'ArrowRight') {
        const next = visiblePlates[(lightboxIndex + 1) % visiblePlates.length];
        if (next) setLightboxPlateId(next.id);
      } else if (e.key === 'ArrowLeft') {
        const prev =
          visiblePlates[(lightboxIndex - 1 + visiblePlates.length) % visiblePlates.length];
        if (prev) setLightboxPlateId(prev.id);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [activePlate, lightboxIndex, visiblePlates]);

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    touchStartXRef.current = e.changedTouches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (touchStartXRef.current === null || lightboxIndex < 0) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartXRef.current;
    const delta = endX - touchStartXRef.current;
    touchStartXRef.current = null;
    if (Math.abs(delta) < 44) return;
    if (delta < 0) {
      const next = visiblePlates[(lightboxIndex + 1) % visiblePlates.length];
      if (next) setLightboxPlateId(next.id);
    } else {
      const prev =
        visiblePlates[(lightboxIndex - 1 + visiblePlates.length) % visiblePlates.length];
      if (prev) setLightboxPlateId(prev.id);
    }
  };

  const getPlateCount = (key: DiningGalleryFilter) =>
    key === 'all'
      ? DINING_GALLERY_PLATES.length
      : DINING_GALLERY_PLATES.filter((p) => p.collection === key).length;

  return (
    <div className="bg-[#F5F1E8] text-[#292A25] selection:bg-[#C6A66A]/35 selection:text-[#172B22]">
      {/* =================================================================== */}
      {/* FULL-BLEED CINEMATIC DINING HERO                                    */}
      {/* =================================================================== */}
      <section
        ref={heroRef}
        className="relative min-h-[82vh] lg:min-h-[88vh] flex flex-col justify-between bg-[#172B22] text-[#F5F1E8] overflow-hidden"
      >
        <motion.div
          style={{ scale: heroScale }}
          className="absolute inset-0 will-change-transform"
        >
          <ResilientImage
            src={DINING_GALLERY_HERO.src}
            alt={DINING_GALLERY_HERO.alt}
            priority
            className="w-full h-full object-cover object-center"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-b from-[#172B22]/70 via-[#172B22]/32 to-[#172B22]/90"
          />
        </motion.div>

        {/* Top Breadcrumb Bar */}
        <div className="relative z-10 max-w-[1440px] w-full mx-auto px-4 sm:px-8 pt-24 lg:pt-28">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#F5F1E8]/20 pb-4">
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-[#F5F1E8]/88"
            >
              <Link to="/" className="hover:text-[#C6A66A] transition-colors">
                Home
              </Link>
              <span aria-hidden="true" className="text-[#C6A66A]">
                →
              </span>
              <Link to="/gallery" className="hover:text-[#C6A66A] transition-colors">
                Gallery
              </Link>
              <span aria-hidden="true" className="text-[#C6A66A]">
                →
              </span>
              <span className="text-[#C6A66A] font-medium">Dining</span>
            </nav>

            <Link
              to="/gallery"
              className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-[#F5F1E8]/88 hover:text-[#C6A66A] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>All Gallery Categories</span>
            </Link>
          </div>
        </div>

        {/* Hero Headline Composition */}
        <motion.div
          style={{ y: heroTextY }}
          className="relative z-10 max-w-[1440px] w-full mx-auto px-4 sm:px-8 py-16 lg:py-20 flex flex-col lg:flex-row lg:items-end justify-between gap-10"
        >
          <div className="max-w-3xl space-y-6">
            <p className="text-[11px] uppercase tracking-[0.28em] text-[#C6A66A]">
              Restaurant · Bit &amp; Bits Café · Table Scenes
            </p>

            <h1 className="font-editorial text-5xl sm:text-7xl xl:text-[5.4rem] leading-[0.96] tracking-[-0.015em] text-[#F5F1E8]">
              <LineReveal lines={['AN EXPERIENCE', 'TO SAVOR']} />
            </h1>

            <p className="font-editorial italic text-xl sm:text-2xl text-[#F5F1E8]/92 max-w-xl leading-relaxed font-light">
              “Explore the flavours, spaces and moments that bring people together.”
            </p>
          </div>

          <div className="flex flex-col items-start lg:items-end gap-5 shrink-0">
            <a
              href="#dining-collections"
              className="inline-flex items-center gap-2.5 px-6 py-3.5 bg-[#C6A66A] text-[#172B22] hover:bg-[#d5b982] text-xs font-semibold uppercase tracking-[0.2em] transition-colors whitespace-nowrap"
            >
              <span>Explore 15 Dining Plates</span>
              <ArrowDown className="w-3.5 h-3.5" />
            </a>

            <p className="text-[10px] uppercase tracking-[0.2em] text-[#F5F1E8]/75">
              {DINING_GALLERY_HERO.note}
            </p>
          </div>
        </motion.div>
      </section>

      {/* =================================================================== */}
      {/* STICKY-FREE EDITORIAL FILTER & CHAPTER INDEX                        */}
      {/* =================================================================== */}
      <section
        id="dining-collections"
        className="bg-[#F5F1E8] border-b border-[#292A25]/12 scroll-mt-16"
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-10 lg:py-12 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <p className="text-[11px] uppercase tracking-[0.24em] text-[#344536] font-semibold">
              Curated Visual Monograph · 3 Subcollections
            </p>
            <p className="text-sm text-[#292A25]/78 max-w-xl">
              Browse all fifteen distinct plates or focus on a dedicated chapter below. All food,
              beverage, and buffet photographs serve as illustrative visual concepts pending
              confirmed property shoots.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter dining gallery collections"
            className="flex flex-wrap items-center gap-1.5"
          >
            {DINING_FILTER_OPTIONS.map((option) => {
              const isActive = activeFilter === option.key;
              return (
                <button
                  key={option.key}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => {
                    setActiveFilter(option.key);
                    setLightboxPlateId(null);
                  }}
                  className={`px-4 py-2.5 text-[11px] uppercase tracking-[0.15em] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                    isActive
                      ? 'bg-[#172B22] text-[#F5F1E8]'
                      : 'text-[#344536] hover:bg-[#172B22]/8 hover:text-[#172B22]'
                  }`}
                >
                  {option.shortLabel} ({getPlateCount(option.key)})
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* THREE DISTINCT EDITORIAL CHAPTERS WITH ASYMMETRICAL MASONRY         */}
      {/* =================================================================== */}
      {visibleCollections.map((collection) => {
        const plates = DINING_GALLERY_PLATES.filter(
          (plate) => plate.collection === collection.key
        );
        const isForest = collection.theme === 'forest';
        const isLinen = collection.theme === 'linen';

        const sectionBg = isForest
          ? 'bg-[#172B22] text-[#F5F1E8]'
          : isLinen
            ? 'bg-[#EFEADF] text-[#292A25]'
            : 'bg-[#F5F1E8] text-[#292A25]';

        const headingColor = isForest ? 'text-[#F5F1E8]' : 'text-[#172B22]';
        const kickerColor = isForest ? 'text-[#C6A66A]' : 'text-[#344536]';
        const mutedText = isForest ? 'text-[#D9D0BD]/82' : 'text-[#292A25]/74';
        const ruleColor = isForest ? 'border-[#F5F1E8]/14' : 'border-[#292A25]/12';
        const frameBorder = isForest ? 'border-[#C6A66A]/28' : 'border-[#292A25]/10';
        const captionRule = isForest ? 'border-[#F5F1E8]/14' : 'border-[#292A25]/12';

        return (
          <section
            key={collection.key}
            id={`collection-${collection.key}`}
            className={`${sectionBg} py-20 sm:py-28 scroll-mt-16`}
          >
            <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-14">
              {/* Chapter Header */}
              <EditorialReveal
                className={`flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b ${ruleColor} pb-8`}
              >
                <div className="space-y-3 max-w-2xl">
                  <div
                    className={`flex items-center gap-3 text-[11px] uppercase tracking-[0.26em] font-semibold ${kickerColor}`}
                  >
                    <span>
                      {collection.indexLabel}. {collection.label}
                    </span>
                    <span
                      aria-hidden="true"
                      className={`w-8 h-px ${isForest ? 'bg-[#C6A66A]/60' : 'bg-[#344536]/40'}`}
                    />
                    <span className="tabular-nums">{plates.length} Plates</span>
                  </div>
                  <h2
                    className={`font-editorial text-4xl sm:text-5xl lg:text-6xl leading-[1.04] ${headingColor}`}
                  >
                    {collection.heading}
                  </h2>
                </div>

                <p className={`text-sm leading-relaxed max-w-md ${mutedText}`}>
                  {collection.subtitle}
                </p>
              </EditorialReveal>

              {/* Asymmetrical Editorial Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-x-8 gap-y-12 items-start">
                {plates.map((plate, idx) => (
                  <ClipRevealFrame
                    key={plate.id}
                    delay={Math.min((idx % 4) * 0.05, 0.18)}
                    className={plate.layoutClass}
                  >
                    <figure className="group space-y-3.5">
                      <button
                        type="button"
                        onClick={() => setLightboxPlateId(plate.id)}
                        aria-label={`Inspect Plate ${plate.plateNumber}: ${plate.title} in fullscreen viewer`}
                        className={`relative block w-full overflow-hidden border ${frameBorder} bg-[#101E19] text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 ${
                          isForest
                            ? 'focus-visible:outline-[#C6A66A]'
                            : 'focus-visible:outline-[#172B22]'
                        } ${plate.aspectClass}`}
                      >
                        <img
                          src={plate.src}
                          alt={plate.alt}
                          width={plate.naturalWidth}
                          height={plate.naturalHeight}
                          loading={collection.key === 'restaurant' && idx < 2 ? 'eager' : 'lazy'}
                          decoding="async"
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.035]"
                        />
                        <div
                          aria-hidden="true"
                          className="absolute inset-0 bg-[#172B22]/0 group-hover:bg-[#172B22]/22 transition-colors duration-500"
                        />
                        <span className="absolute top-4 right-4 w-10 h-10 bg-[#172B22]/85 border border-[#C6A66A]/45 text-[#F5F1E8] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                          <Expand className="w-4 h-4" />
                        </span>
                      </button>

                      <figcaption
                        className={`flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 border-b ${captionRule} pb-3.5`}
                      >
                        <div className="space-y-0.5">
                          <p
                            className={`text-[10px] uppercase tracking-[0.22em] tabular-nums ${kickerColor}`}
                          >
                            Plate {plate.plateNumber} · {plate.collectionLabel}
                          </p>
                          <h3
                            className={`font-editorial text-2xl sm:text-[1.7rem] leading-tight ${headingColor}`}
                          >
                            {plate.title}
                          </h3>
                        </div>
                        <p
                          className={`text-xs max-w-xs leading-relaxed sm:text-right ${mutedText}`}
                        >
                          {plate.isPlaceholderNote ? `${plate.caption} (${plate.isPlaceholderNote}.)` : plate.caption}
                        </p>
                      </figcaption>
                    </figure>
                  </ClipRevealFrame>
                ))}
              </div>
            </div>
          </section>
        );
      })}

      {/* =================================================================== */}
      {/* TRANSPARENT ARCHIVE COLOPHON & RELATED LINKS                        */}
      {/* =================================================================== */}
      <section className="bg-[#EFEADF] text-[#292A25] py-14 border-t border-[#292A25]/10">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 flex flex-col lg:flex-row lg:items-center justify-between gap-8 text-xs text-[#292A25]/76 leading-relaxed">
          <p className="max-w-3xl">
            Editorial note: All fifteen dining, café, beverage, and buffet plates on this page are
            exclusive temporary concept photographs that do not repeat imagery from the Resort,
            Accommodation, or Events galleries. No pictured dish or buffet spread represents a
            confirmed Sambodhi Retreat menu item or pricing; please connect with our hospitality
            team for current culinary offerings.
          </p>

          <div className="flex flex-wrap items-center gap-6 shrink-0">
            <Link
              to="/dining"
              className="inline-flex items-center gap-2 font-semibold uppercase tracking-[0.18em] text-[#172B22] hover:text-[#C6A66A] transition-colors whitespace-nowrap"
            >
              <span>Dining Overview</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link
              to="/dining/cafe"
              className="inline-flex items-center gap-2 font-semibold uppercase tracking-[0.18em] text-[#172B22] hover:text-[#C6A66A] transition-colors whitespace-nowrap"
            >
              <span>Bit &amp; Bits Café</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* QUIET FOOTER CALLOUT BAND                                           */}
      {/* =================================================================== */}
      <section className="py-20 sm:py-24 bg-[#172B22] text-[#F5F1E8] border-t border-[#F5F1E8]/10">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 flex flex-col md:flex-row md:items-center justify-between gap-8">
          <div className="space-y-2 max-w-xl">
            <p className="text-[11px] uppercase tracking-[0.26em] text-[#C6A66A]">
              Explore Dining Spaces
            </p>
            <h2 className="font-editorial text-3xl sm:text-5xl leading-[1.08]">
              From Morning Brews to Candlelit Tables.
            </h2>
          </div>

          <div className="flex flex-wrap gap-4">
            <Link
              to="/dining/restaurant"
              className="inline-flex items-center gap-2.5 px-7 py-3.5 bg-[#C6A66A] text-[#172B22] hover:bg-[#d5b982] text-xs font-semibold uppercase tracking-[0.2em] transition-colors whitespace-nowrap"
            >
              <span>Explore The Restaurant</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/gallery"
              className="inline-flex items-center gap-2.5 px-7 py-3.5 border border-[#F5F1E8]/35 text-[#F5F1E8] hover:border-[#C6A66A] hover:text-[#C6A66A] text-xs font-medium uppercase tracking-[0.2em] transition-colors whitespace-nowrap"
            >
              <span>Return to Gallery</span>
            </Link>
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* FULL-SCREEN LIGHTBOX VIEWER                                         */}
      {/* =================================================================== */}
      <AnimatePresence>
        {activePlate && lightboxIndex >= 0 && (
          <motion.div
            initial={reduceMotion ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            role="dialog"
            aria-modal="true"
            aria-label={`Plate ${activePlate.plateNumber}: ${activePlate.title}`}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            onClick={() => setLightboxPlateId(null)}
            className="fixed inset-0 z-50 bg-[#172B22]/97 backdrop-blur-md flex flex-col justify-between p-4 sm:p-8"
          >
            {/* Lightbox Header */}
            <div
              className="flex items-center justify-between gap-4 text-[#F5F1E8]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center gap-3 text-[11px] uppercase tracking-[0.22em] text-[#C6A66A] tabular-nums">
                <span>
                  {String(lightboxIndex + 1).padStart(2, '0')} /{' '}
                  {String(visiblePlates.length).padStart(2, '0')}
                </span>
                <span aria-hidden="true" className="text-[#F5F1E8]/35">
                  ·
                </span>
                <span className="text-[#F5F1E8]/85 hidden sm:inline">
                  {activePlate.collectionLabel}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowCaptions((prev) => !prev)}
                  className="inline-flex items-center gap-2 px-3 py-2 text-[11px] uppercase tracking-[0.16em] text-[#F5F1E8]/85 hover:text-[#C6A66A] border border-[#F5F1E8]/20 hover:border-[#C6A66A]/50 transition-colors cursor-pointer"
                >
                  {showCaptions ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  <span className="hidden sm:inline">
                    {showCaptions ? 'Hide Caption' : 'Show Caption'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setLightboxPlateId(null)}
                  aria-label="Close lightbox"
                  className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center text-[#F5F1E8] hover:text-[#C6A66A] cursor-pointer"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>

            {/* Image Stage */}
            <div
              className="relative flex-1 flex items-center justify-center my-4 min-h-0"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => {
                  const prev =
                    visiblePlates[
                      (lightboxIndex - 1 + visiblePlates.length) % visiblePlates.length
                    ];
                  if (prev) setLightboxPlateId(prev.id);
                }}
                aria-label="Previous dining photograph"
                className="absolute left-1 sm:left-3 z-10 min-w-[44px] min-h-[44px] bg-[#101E19]/85 border border-[#C6A66A]/45 text-[#F5F1E8] hover:border-[#C6A66A] hover:text-[#C6A66A] flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>

              <motion.img
                key={activePlate.id}
                initial={reduceMotion ? { opacity: 1 } : { opacity: 0, scale: 0.985 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.28, ease: EASE_EDITORIAL }}
                src={activePlate.src}
                alt={activePlate.alt}
                width={activePlate.naturalWidth}
                height={activePlate.naturalHeight}
                referrerPolicy="no-referrer"
                className="max-h-[76vh] max-w-[88vw] sm:max-w-[82vw] w-auto h-auto object-contain border border-[#C6A66A]/25"
              />

              <button
                type="button"
                onClick={() => {
                  const next = visiblePlates[(lightboxIndex + 1) % visiblePlates.length];
                  if (next) setLightboxPlateId(next.id);
                }}
                aria-label="Next dining photograph"
                className="absolute right-1 sm:right-3 z-10 min-w-[44px] min-h-[44px] bg-[#101E19]/85 border border-[#C6A66A]/45 text-[#F5F1E8] hover:border-[#C6A66A] hover:text-[#C6A66A] flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>

            {/* Optional Caption Footer */}
            <div
              className="text-center min-h-[56px] flex flex-col justify-center"
              onClick={(e) => e.stopPropagation()}
            >
              {showCaptions ? (
                <>
                  <h3 className="font-editorial text-2xl sm:text-3xl text-[#F5F1E8]">
                    {activePlate.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#D9D0BD]/88 mt-1 max-w-2xl mx-auto">
                    {activePlate.caption}
                  </p>
                  <p className="text-[10px] uppercase tracking-[0.2em] text-[#C6A66A]/85 mt-1.5">
                    {activePlate.detailNote} · Arrow Keys or Swipe to Navigate
                  </p>
                </>
              ) : (
                <p className="text-[10px] uppercase tracking-[0.2em] text-[#F5F1E8]/55">
                  Captions Hidden · Arrow Keys or Swipe to Navigate · Escape to Close
                </p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
