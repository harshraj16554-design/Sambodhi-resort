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
  RESORT_GALLERY_CHAPTERS,
  RESORT_GALLERY_HERO,
  RESORT_GALLERY_PLATES,
  type ResortGalleryPlate,
} from '../data/resortGalleryMedia';

const EASE_EDITORIAL = [0.16, 1, 0.3, 1] as const;

export function ResortGalleryPage() {
  const reduceMotion = useReducedMotion();

  // Subtle hero scroll parallax
  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroScale = useTransform(heroScroll, [0, 1], reduceMotion ? [1, 1] : [1, 1.07]);
  const heroOpacity = useTransform(heroScroll, [0, 1], reduceMotion ? [1, 1] : [1, 0.72]);

  // Interactive chapter filter
  const [selectedChapter, setSelectedChapter] = useState<string>('All Plates');

  // Lightbox state
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [showCaptions, setShowCaptions] = useState(true);
  const touchStartXRef = useRef<number | null>(null);

  const visiblePlates: ResortGalleryPlate[] =
    selectedChapter === 'All Plates'
      ? RESORT_GALLERY_PLATES
      : RESORT_GALLERY_PLATES.filter((plate) => plate.chapter === selectedChapter);

  const activePlate =
    lightboxIndex !== null && visiblePlates[lightboxIndex]
      ? visiblePlates[lightboxIndex]
      : null;

  // Keyboard navigation + body scroll lock when lightbox is open
  useEffect(() => {
    if (lightboxIndex === null) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxIndex(null);
      } else if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % visiblePlates.length
        );
      } else if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) =>
          prev === null
            ? null
            : (prev - 1 + visiblePlates.length) % visiblePlates.length
        );
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [lightboxIndex, visiblePlates.length]);

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    touchStartXRef.current = e.changedTouches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (touchStartXRef.current === null || lightboxIndex === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartXRef.current;
    const delta = endX - touchStartXRef.current;
    touchStartXRef.current = null;
    if (Math.abs(delta) < 44) return;
    if (delta < 0) {
      setLightboxIndex((lightboxIndex + 1) % visiblePlates.length);
    } else {
      setLightboxIndex((lightboxIndex - 1 + visiblePlates.length) % visiblePlates.length);
    }
  };

  const scrollToGallery = () => {
    const el = document.getElementById('resort-portfolio-plates');
    if (el) {
      el.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
    }
  };

  return (
    <div className="bg-[#101E19] text-[#F5F1E8] selection:bg-[#C6A66A]/35 selection:text-[#101E19]">
      {/* =================================================================== */}
      {/* FULL-WIDTH CINEMATIC HERO                                           */}
      {/* =================================================================== */}
      <section
        ref={heroRef}
        className="relative min-h-[92svh] flex flex-col justify-between overflow-hidden bg-[#101E19] pt-24 lg:pt-28 pb-10 sm:pb-12"
      >
        <motion.div
          style={{ scale: heroScale, opacity: heroOpacity }}
          className="absolute inset-0 will-change-transform"
        >
          <ResilientImage
            src={RESORT_GALLERY_HERO.src}
            alt={RESORT_GALLERY_HERO.alt}
            priority
            className="w-full h-full object-cover object-center"
          />
        </motion.div>

        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#101E19]/78 via-[#101E19]/30 to-[#101E19]/92"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#101E19]/78 via-transparent to-transparent"
        />

        {/* Top Breadcrumb Bar */}
        <div className="relative z-10 max-w-[1440px] w-full mx-auto px-4 sm:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#F5F1E8]/15 pb-4">
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-[#F5F1E8]/80"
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
              <span className="text-[#C6A66A] font-medium">Resort</span>
            </nav>

            <Link
              to="/gallery"
              className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-[#F5F1E8]/85 hover:text-[#C6A66A] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>All Gallery Categories</span>
            </Link>
          </div>
        </div>

        {/* Hero Typography */}
        <div className="relative z-10 max-w-[1440px] w-full mx-auto px-4 sm:px-8 py-14 sm:py-20">
          <div className="max-w-4xl space-y-6">
            <p className="text-[11px] sm:text-xs uppercase tracking-[0.3em] text-[#C6A66A] font-medium">
              Complete Sanctuary Overview · Visual Portfolio
            </p>

            <h1 className="font-editorial text-5xl sm:text-7xl lg:text-[5.25rem] leading-[0.98] tracking-[-0.015em] text-[#F5F1E8]">
              <LineReveal lines={['DISCOVER THE WORLD', 'OF SAMBODHI']} />
            </h1>

            <div className="w-16 h-[1px] bg-[#C6A66A]" />

            <p className="font-editorial italic text-xl sm:text-2xl text-[#F5F1E8]/90 leading-relaxed max-w-2xl font-light">
              “A visual journey through nature, architecture, hospitality and the art of slowing
              down.”
            </p>
          </div>
        </div>

        {/* Scroll Cue + Unboxed Metadata */}
        <div className="relative z-10 max-w-[1440px] w-full mx-auto px-4 sm:px-8 border-t border-[#F5F1E8]/15 pt-5 flex flex-wrap items-center justify-between gap-4">
          <p className="text-[11px] uppercase tracking-[0.2em] text-[#F5F1E8]/75 tabular-nums">
            15 Curated Plates · Architecture · Gardens · Water · Dusk
          </p>

          <button
            type="button"
            onClick={scrollToGallery}
            className="inline-flex items-center gap-2.5 text-[11px] uppercase tracking-[0.24em] text-[#C6A66A] hover:text-[#F5F1E8] transition-colors cursor-pointer"
          >
            <span>Explore Portfolio</span>
            <ArrowDown className="w-3.5 h-3.5" />
          </button>
        </div>
      </section>

      {/* =================================================================== */}
      {/* EDITORIAL MASONRY PORTFOLIO (ALL 15 UNIQUE PLATES)                  */}
      {/* =================================================================== */}
      <section
        id="resort-portfolio-plates"
        className="py-20 sm:py-28 bg-[#F5F1E8] text-[#292A25] scroll-mt-16"
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-14">
          {/* Header & Interactive Chapter Filter */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 border-b border-[#292A25]/12 pb-8">
            <EditorialReveal className="space-y-3 max-w-2xl">
              <p className="text-[11px] uppercase tracking-[0.26em] text-[#344536] font-semibold">
                Curated Monograph · Plates 01–15
              </p>
              <h2 className="font-editorial text-4xl sm:text-5xl text-[#101E19] leading-[1.06]">
                Architecture, Canopy &amp; Quiet Water.
              </h2>
            </EditorialReveal>

            <div
              role="tablist"
              aria-label="Filter resort gallery plates"
              className="flex flex-wrap items-center gap-1.5"
            >
              {RESORT_GALLERY_CHAPTERS.map((chapter) => {
                const isActive = selectedChapter === chapter;
                return (
                  <button
                    key={chapter}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => {
                      setSelectedChapter(chapter);
                      setLightboxIndex(null);
                    }}
                    className={`px-3.5 py-2 text-[11px] uppercase tracking-[0.14em] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive
                        ? 'bg-[#101E19] text-[#F5F1E8]'
                        : 'text-[#344536] hover:bg-[#101E19]/8 hover:text-[#101E19]'
                    }`}
                  >
                    {chapter}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Asymmetric Editorial Masonry Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-x-8 gap-y-12 items-start">
            {visiblePlates.map((plate, idx) => (
              <ClipRevealFrame
                key={plate.id}
                delay={Math.min((idx % 4) * 0.05, 0.2)}
                className={
                  selectedChapter === 'All Plates'
                    ? plate.layoutClass
                    : idx % 3 === 0
                      ? 'lg:col-span-7'
                      : 'lg:col-span-5'
                }
              >
                <figure className="group space-y-3.5">
                  <button
                    type="button"
                    onClick={() => setLightboxIndex(idx)}
                    aria-label={`Open Plate ${plate.plateNumber}: ${plate.title} in fullscreen viewer`}
                    className={`relative block w-full overflow-hidden bg-[#172B22] border border-[#292A25]/10 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#101E19] ${plate.aspectClass}`}
                  >
                    <img
                      src={plate.src}
                      alt={plate.alt}
                      width={plate.naturalWidth}
                      height={plate.naturalHeight}
                      loading={idx < 2 ? 'eager' : 'lazy'}
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.035]"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-[#101E19]/0 group-hover:bg-[#101E19]/22 transition-colors duration-500"
                    />
                    <span className="absolute top-4 right-4 w-10 h-10 bg-[#101E19]/80 border border-[#C6A66A]/45 text-[#F5F1E8] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      <Expand className="w-4 h-4" />
                    </span>
                  </button>

                  <figcaption className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 border-b border-[#292A25]/10 pb-3.5">
                    <div className="space-y-0.5">
                      <p className="text-[10px] uppercase tracking-[0.22em] text-[#344536] tabular-nums">
                        Plate {plate.plateNumber} · {plate.chapter}
                      </p>
                      <h3 className="font-editorial text-2xl sm:text-[1.7rem] text-[#101E19] leading-tight">
                        {plate.title}
                      </h3>
                    </div>
                    <p className="text-xs text-[#292A25]/72 max-w-sm leading-relaxed sm:text-right">
                      {plate.caption}
                    </p>
                  </figcaption>
                </figure>
              </ClipRevealFrame>
            ))}
          </div>

          {/* Honest Asset Archive & Replaceability Note */}
          <EditorialReveal>
            <div className="border-t border-[#292A25]/15 pt-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6 text-xs text-[#292A25]/75 leading-relaxed">
              <p className="max-w-3xl">
                Archive note: All 15 plates displayed on this page are distinct temporary visual
                concept assets curated to demonstrate composition and mood. They are not verified
                photographs of the actual Dhanbad or Bodhgaya properties, and each plate maps to an
                independent replaceable slot inside{' '}
                <span className="font-medium text-[#101E19]">src/data/resortGalleryMedia.ts</span>{' '}
                for seamless replacement with high-resolution on-property photography.
              </p>

              <Link
                to="/gallery"
                className="shrink-0 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#101E19] hover:text-[#C6A66A] transition-colors"
              >
                <span>Return to Gallery Overview</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </EditorialReveal>
        </div>
      </section>

      {/* =================================================================== */}
      {/* FULL-SCREEN EDITORIAL CTA BAND                                      */}
      {/* =================================================================== */}
      <section className="py-20 sm:py-24 bg-[#172B22] text-[#F5F1E8]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 flex flex-col md:flex-row md:items-center justify-between gap-8">
          <div className="space-y-2 max-w-xl">
            <p className="text-[11px] uppercase tracking-[0.26em] text-[#C6A66A]">
              Plan Your Escape
            </p>
            <h2 className="font-editorial text-3xl sm:text-5xl leading-[1.08]">
              Experience the Sanctuary in Person.
            </h2>
          </div>

          <div className="flex flex-wrap gap-4">
            <Link
              to="/stay"
              className="inline-flex items-center gap-2.5 px-7 py-3.5 bg-[#C6A66A] text-[#101E19] hover:bg-[#d5b982] text-xs font-semibold uppercase tracking-[0.2em] transition-colors"
            >
              <span>Explore Cottages &amp; Stay</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/contact"
              className="inline-flex items-center gap-2.5 px-7 py-3.5 border border-[#F5F1E8]/35 text-[#F5F1E8] hover:border-[#C6A66A] hover:text-[#C6A66A] text-xs font-medium uppercase tracking-[0.2em] transition-colors"
            >
              <span>Contact Reservations</span>
            </Link>
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* PREMIUM FULL-SCREEN LIGHTBOX WITH SWIPE, ARROWS & CAPTION TOGGLE    */}
      {/* =================================================================== */}
      <AnimatePresence>
        {activePlate && lightboxIndex !== null && (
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
            onClick={() => setLightboxIndex(null)}
            className="fixed inset-0 z-50 bg-[#101E19]/97 backdrop-blur-md flex flex-col justify-between p-4 sm:p-8"
          >
            {/* Lightbox Top Controls */}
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
                <span className="text-[#F5F1E8]/80 hidden sm:inline">{activePlate.chapter}</span>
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
                  onClick={() => setLightboxIndex(null)}
                  aria-label="Close fullscreen gallery viewer"
                  className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center text-[#F5F1E8] hover:text-[#C6A66A] transition-colors cursor-pointer"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>

            {/* Lightbox Center Image Stage */}
            <div
              className="relative flex-1 flex items-center justify-center my-4 min-h-0"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() =>
                  setLightboxIndex((lightboxIndex - 1 + visiblePlates.length) % visiblePlates.length)
                }
                aria-label="Previous photograph"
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
                onClick={() => setLightboxIndex((lightboxIndex + 1) % visiblePlates.length)}
                aria-label="Next photograph"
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
                  <p className="text-[10px] uppercase tracking-[0.2em] text-[#C6A66A]/80 mt-1.5">
                    Temporary Concept Asset · Slot: {activePlate.assetSlot} · Use Arrow Keys or
                    Swipe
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
