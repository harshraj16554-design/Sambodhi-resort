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
  ACCOMMODATION_FILTER_CATEGORIES,
  ACCOMMODATION_GALLERY_HERO,
  ACCOMMODATION_GALLERY_PLATES,
  type AccommodationGalleryPlate,
  type VerifiedAccommodationCategory,
} from '../data/accommodationGalleryMedia';

const EASE_INTIMATE = [0.16, 1, 0.3, 1] as const;

function ArchitecturalStudyArtwork({
  motif,
}: {
  motif: AccommodationGalleryPlate['elevationMotif'];
}) {
  if (motif === 'buddha-wing') {
    return (
      <svg
        viewBox="0 0 400 220"
        className="w-full h-full stroke-[#C6A66A]/65 fill-none"
        strokeWidth="1"
        aria-hidden="true"
      >
        <rect x="40" y="55" width="320" height="120" />
        <line x1="40" y1="90" x2="360" y2="90" strokeDasharray="3 4" />
        <line x1="145" y1="55" x2="145" y2="175" />
        <line x1="255" y1="55" x2="255" y2="175" />
        <rect x="165" y="108" width="70" height="67" />
        <path d="M 32 55 L 200 32 L 368 55" />
        <circle cx="200" cy="44" r="5" />
      </svg>
    );
  }
  if (motif === 'suite-plan') {
    return (
      <svg
        viewBox="0 0 400 220"
        className="w-full h-full stroke-[#C6A66A]/65 fill-none"
        strokeWidth="1"
        aria-hidden="true"
      >
        <rect x="60" y="38" width="280" height="144" />
        <line x1="205" y1="38" x2="205" y2="182" />
        <rect x="82" y="64" width="96" height="64" />
        <rect x="228" y="68" width="88" height="44" />
        <rect x="228" y="128" width="88" height="32" strokeDasharray="4 3" />
        <path d="M 205 150 A 26 26 0 0 0 179 124" />
      </svg>
    );
  }
  if (motif === 'golden-gable') {
    return (
      <svg
        viewBox="0 0 400 220"
        className="w-full h-full stroke-[#C6A66A]/65 fill-none"
        strokeWidth="1"
        aria-hidden="true"
      >
        <path d="M 55 155 L 200 58 L 345 155" />
        <rect x="88" y="110" width="224" height="72" />
        <line x1="200" y1="58" x2="200" y2="182" strokeDasharray="3 4" />
        <circle cx="200" cy="112" r="24" />
        <line x1="30" y1="182" x2="370" y2="182" />
      </svg>
    );
  }
  return (
    <svg
      viewBox="0 0 400 220"
      className="w-full h-full stroke-[#C6A66A]/65 fill-none"
      strokeWidth="1"
      aria-hidden="true"
    >
      <rect x="52" y="42" width="296" height="136" />
      <rect x="115" y="66" width="170" height="88" />
      <line x1="52" y1="42" x2="115" y2="66" />
      <line x1="348" y1="42" x2="285" y2="66" />
      <line x1="52" y1="178" x2="115" y2="154" />
      <line x1="348" y1="178" x2="285" y2="154" />
    </svg>
  );
}

export function AccommodationGalleryPage() {
  const reduceMotion = useReducedMotion();

  // Gentle scroll reveal on hero photograph
  const heroVisualRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: heroScroll } = useScroll({
    target: heroVisualRef,
    offset: ['start start', 'end start'],
  });
  const heroScale = useTransform(heroScroll, [0, 1], reduceMotion ? [1, 1] : [1, 1.06]);

  // Verified accommodation category filter
  const [selectedCategory, setSelectedCategory] =
    useState<VerifiedAccommodationCategory>('All');

  // Lightbox state (only real photographic plates open in the image viewer)
  const [lightboxPhotoId, setLightboxPhotoId] = useState<string | null>(null);
  const [showCaptions, setShowCaptions] = useState(true);
  const touchStartXRef = useRef<number | null>(null);

  const visiblePlates =
    selectedCategory === 'All'
      ? ACCOMMODATION_GALLERY_PLATES
      : ACCOMMODATION_GALLERY_PLATES.filter((plate) => plate.category === selectedCategory);

  const visiblePhotoPlates = visiblePlates.filter(
    (p): p is AccommodationGalleryPlate & { src: string; alt: string } =>
      p.kind === 'photo' && Boolean(p.src)
  );

  const lightboxIndex =
    lightboxPhotoId !== null
      ? visiblePhotoPlates.findIndex((p) => p.id === lightboxPhotoId)
      : -1;
  const activePhoto = lightboxIndex >= 0 ? visiblePhotoPlates[lightboxIndex] : null;

  // Keyboard navigation + body scroll lock while lightbox is open
  useEffect(() => {
    if (!activePhoto || lightboxIndex < 0) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxPhotoId(null);
      } else if (e.key === 'ArrowRight') {
        const next = visiblePhotoPlates[(lightboxIndex + 1) % visiblePhotoPlates.length];
        if (next) setLightboxPhotoId(next.id);
      } else if (e.key === 'ArrowLeft') {
        const prev =
          visiblePhotoPlates[
            (lightboxIndex - 1 + visiblePhotoPlates.length) % visiblePhotoPlates.length
          ];
        if (prev) setLightboxPhotoId(prev.id);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [activePhoto, lightboxIndex, visiblePhotoPlates]);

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
      const next = visiblePhotoPlates[(lightboxIndex + 1) % visiblePhotoPlates.length];
      if (next) setLightboxPhotoId(next.id);
    } else {
      const prev =
        visiblePhotoPlates[
          (lightboxIndex - 1 + visiblePhotoPlates.length) % visiblePhotoPlates.length
        ];
      if (prev) setLightboxPhotoId(prev.id);
    }
  };

  return (
    <div className="bg-[#F5F1E8] text-[#292A25] selection:bg-[#C6A66A]/35 selection:text-[#172B22]">
      {/* =================================================================== */}
      {/* INTIMATE SPLIT EDITORIAL HERO (DISTINCT FROM RESORT GALLERY)        */}
      {/* =================================================================== */}
      <section className="bg-[#172B22] text-[#F5F1E8] pt-24 lg:pt-28 pb-14 sm:pb-20 overflow-hidden">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-10">
          {/* Breadcrumb Bar */}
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
              <span className="text-[#C6A66A] font-medium">Accommodation</span>
            </nav>

            <Link
              to="/gallery"
              className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-[#F5F1E8]/85 hover:text-[#C6A66A] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>All Gallery Categories</span>
            </Link>
          </div>

          {/* Intimate Split Spread */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-5 flex flex-col justify-between py-2 space-y-8">
              <div className="space-y-6">
                <p className="text-[11px] uppercase tracking-[0.28em] text-[#C6A66A]">
                  Cottages &amp; Suite Interiors · Editorial Folio
                </p>

                <h1 className="font-editorial text-5xl sm:text-6xl xl:text-[4.6rem] leading-[0.98] tracking-[-0.015em] text-[#F5F1E8]">
                  <LineReveal lines={['YOUR PRIVATE', 'SPACE TO UNWIND']} />
                </h1>

                <div className="w-14 h-[1px] bg-[#C6A66A]" />

                <p className="font-editorial italic text-xl sm:text-2xl text-[#F5F1E8]/88 leading-relaxed max-w-md font-light">
                  “Discover thoughtfully presented spaces created for comfort, calm and memorable
                  stays.”
                </p>

                <a
                  href="#accommodation-folio"
                  className="inline-flex items-center gap-2.5 text-xs uppercase tracking-[0.22em] text-[#C6A66A] hover:text-[#F5F1E8] transition-colors pt-2"
                >
                  <span>Browse 15 Interior Plates</span>
                  <ArrowDown className="w-3.5 h-3.5" />
                </a>
              </div>

              <div className="pt-6 border-t border-[#F5F1E8]/15 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] uppercase tracking-[0.18em] text-[#D9D0BD]/80 tabular-nums">
                <span>11 Photography Studies</span>
                <span aria-hidden="true">·</span>
                <span>4 Architectural Folio Plates</span>
                <span aria-hidden="true">·</span>
                <span>Comfort &amp; Privacy</span>
              </div>
            </div>

            <div ref={heroVisualRef} className="lg:col-span-7">
              <div className="relative h-full min-h-[340px] sm:min-h-[450px] lg:min-h-[540px] overflow-hidden border border-[#C6A66A]/35 bg-[#101E19]">
                <motion.div
                  style={{ scale: heroScale }}
                  className="w-full h-full will-change-transform"
                >
                  <ResilientImage
                    src={ACCOMMODATION_GALLERY_HERO.src}
                    alt={ACCOMMODATION_GALLERY_HERO.alt}
                    priority
                    className="w-full h-full object-cover object-center"
                  />
                </motion.div>
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#172B22]/80 to-transparent"
                />
                <p className="pointer-events-none absolute bottom-4 left-5 right-5 text-[11px] uppercase tracking-[0.2em] text-[#F5F1E8]/90">
                  Accommodation Gallery · Illustrative Interior Concept
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* ACCOMMODATION CATEGORY FILTER & ASYMMETRICAL MASONRY FOLIO          */}
      {/* =================================================================== */}
      <section id="accommodation-folio" className="py-20 sm:py-28 scroll-mt-16">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-14">
          {/* Header & Verified Category Filter Bar */}
          <div className="space-y-8 border-b border-[#292A25]/12 pb-8">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
              <EditorialReveal className="space-y-3 max-w-2xl">
                <p className="text-[11px] uppercase tracking-[0.26em] text-[#344536] font-semibold">
                  Interior Monograph · Plates 01–15
                </p>
                <h2 className="font-editorial text-4xl sm:text-5xl text-[#172B22] leading-[1.06]">
                  Light, Timber &amp; Restful Proportion.
                </h2>
              </EditorialReveal>

              <p className="text-xs text-[#292A25]/72 max-w-sm leading-relaxed">
                Filter across verified Sambodhi accommodation categories or view neutral interior
                concept plates under <span className="font-medium text-[#172B22]">Accommodation Gallery</span>.
              </p>
            </div>

            <div
              role="tablist"
              aria-label="Filter accommodation gallery by category"
              className="flex flex-wrap items-center gap-1.5"
            >
              {ACCOMMODATION_FILTER_CATEGORIES.map((category) => {
                const isActive = selectedCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => {
                      setSelectedCategory(category);
                      setLightboxPhotoId(null);
                    }}
                    className={`px-3.5 py-2 text-[11px] uppercase tracking-[0.14em] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive
                        ? 'bg-[#172B22] text-[#F5F1E8]'
                        : 'text-[#344536] hover:bg-[#172B22]/8 hover:text-[#172B22]'
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Asymmetrical Editorial Masonry Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-x-8 gap-y-12 items-start">
            {visiblePlates.map((plate, idx) => {
              const gridSpan =
                selectedCategory === 'All'
                  ? plate.layoutClass
                  : visiblePlates.length === 1
                    ? 'lg:col-span-8 lg:col-start-3'
                    : idx % 2 === 0
                      ? 'lg:col-span-7'
                      : 'lg:col-span-5';

              if (plate.kind === 'monograph-study') {
                return (
                  <ClipRevealFrame
                    key={plate.id}
                    delay={Math.min((idx % 4) * 0.05, 0.2)}
                    className={gridSpan}
                  >
                    <article
                      className={`border border-[#C6A66A]/45 bg-[#172B22] text-[#F5F1E8] p-7 sm:p-9 flex flex-col justify-between ${plate.aspectClass}`}
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="space-y-1">
                          <p className="text-[10px] uppercase tracking-[0.22em] text-[#C6A66A] tabular-nums">
                            Plate {plate.plateNumber} · {plate.categoryLabel}
                          </p>
                          <h3 className="font-editorial text-2xl sm:text-3xl text-[#F5F1E8]">
                            {plate.title}
                          </h3>
                        </div>
                        <span className="text-[10px] uppercase tracking-[0.2em] text-[#D9D0BD]/70 shrink-0">
                          Study Plate
                        </span>
                      </div>

                      <div className="my-4 flex-1 flex items-center justify-center border border-[#C6A66A]/20 bg-[#101E19]/60 p-4">
                        <ArchitecturalStudyArtwork motif={plate.elevationMotif} />
                      </div>

                      <div className="space-y-3">
                        <p className="text-xs sm:text-sm text-[#D9D0BD]/88 leading-relaxed">
                          {plate.caption}
                        </p>

                        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#C6A66A]/20 pt-3">
                          <div className="flex items-center gap-3">
                            {plate.materialPalette?.map((swatch) => (
                              <span
                                key={swatch.name}
                                className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.14em] text-[#D9D0BD]/80"
                              >
                                <span
                                  aria-hidden="true"
                                  style={{ backgroundColor: swatch.hex }}
                                  className="w-3 h-3 border border-[#F5F1E8]/30 inline-block"
                                />
                                <span>{swatch.name}</span>
                              </span>
                            ))}
                          </div>
                          <span className="text-[10px] uppercase tracking-[0.18em] text-[#C6A66A]/80">
                            {plate.assetSlot}
                          </span>
                        </div>
                      </div>
                    </article>
                  </ClipRevealFrame>
                );
              }

              return (
                <ClipRevealFrame
                  key={plate.id}
                  delay={Math.min((idx % 4) * 0.05, 0.2)}
                  className={gridSpan}
                >
                  <figure className="group space-y-3.5">
                    <button
                      type="button"
                      onClick={() => setLightboxPhotoId(plate.id)}
                      aria-label={`Inspect Plate ${plate.plateNumber}: ${plate.title} in fullscreen viewer`}
                      className={`relative block w-full overflow-hidden bg-[#172B22] border border-[#292A25]/10 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#172B22] ${plate.aspectClass}`}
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
                        className="absolute inset-0 bg-[#172B22]/0 group-hover:bg-[#172B22]/22 transition-colors duration-500"
                      />
                      <span className="absolute top-4 right-4 w-10 h-10 bg-[#172B22]/85 border border-[#C6A66A]/45 text-[#F5F1E8] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        <Expand className="w-4 h-4" />
                      </span>
                    </button>

                    <figcaption className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 border-b border-[#292A25]/10 pb-3.5">
                      <div className="space-y-0.5">
                        <p className="text-[10px] uppercase tracking-[0.22em] text-[#344536] tabular-nums">
                          Plate {plate.plateNumber} · {plate.categoryLabel}
                        </p>
                        <h3 className="font-editorial text-2xl sm:text-[1.7rem] text-[#172B22] leading-tight">
                          {plate.title}
                        </h3>
                      </div>
                      <p className="text-xs text-[#292A25]/72 max-w-xs leading-relaxed sm:text-right">
                        {plate.caption}
                      </p>
                    </figcaption>
                  </figure>
                </ClipRevealFrame>
              );
            })}
          </div>

          {/* Transparent Archive & Replaceability Colophon */}
          <EditorialReveal>
            <div className="border-t border-[#292A25]/15 pt-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6 text-xs text-[#292A25]/75 leading-relaxed">
              <p className="max-w-3xl">
                Archive note: Plates 01–11 are distinct temporary visual concept photographs that do
                not duplicate any image from the Resort, Dining, or Events galleries. Plates 12–15
                are intentional architectural monograph studies reserving dedicated slots in{' '}
                <span className="font-medium text-[#172B22]">
                  src/data/accommodationGalleryMedia.ts
                </span>{' '}
                for verified high-resolution property photography. Please confirm exact room
                features directly with our reservations desk.
              </p>

              <Link
                to="/stay"
                className="shrink-0 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#172B22] hover:text-[#C6A66A] transition-colors"
              >
                <span>Compare All Stays</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </EditorialReveal>
        </div>
      </section>

      {/* =================================================================== */}
      {/* FULL-WIDTH QUIET CTA BAND                                           */}
      {/* =================================================================== */}
      <section className="py-20 sm:py-24 bg-[#172B22] text-[#F5F1E8]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 flex flex-col md:flex-row md:items-center justify-between gap-8">
          <div className="space-y-2 max-w-xl">
            <p className="text-[11px] uppercase tracking-[0.26em] text-[#C6A66A]">
              Reserve Your Retreat
            </p>
            <h2 className="font-editorial text-3xl sm:text-5xl leading-[1.08]">
              Explore Verified Cottages &amp; Suites.
            </h2>
          </div>

          <div className="flex flex-wrap gap-4">
            <Link
              to="/stay"
              className="inline-flex items-center gap-2.5 px-7 py-3.5 bg-[#C6A66A] text-[#172B22] hover:bg-[#d5b982] text-xs font-semibold uppercase tracking-[0.2em] transition-colors"
            >
              <span>View Rooms &amp; Cottages</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/gallery"
              className="inline-flex items-center gap-2.5 px-7 py-3.5 border border-[#F5F1E8]/35 text-[#F5F1E8] hover:border-[#C6A66A] hover:text-[#C6A66A] text-xs font-medium uppercase tracking-[0.2em] transition-colors"
            >
              <span>Return to Gallery</span>
            </Link>
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* FULL-SCREEN LIGHTBOX FOR ACCOMMODATION PHOTOGRAPHS                  */}
      {/* =================================================================== */}
      <AnimatePresence>
        {activePhoto && lightboxIndex >= 0 && (
          <motion.div
            initial={reduceMotion ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            role="dialog"
            aria-modal="true"
            aria-label={`Plate ${activePhoto.plateNumber}: ${activePhoto.title}`}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            onClick={() => setLightboxPhotoId(null)}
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
                  {String(visiblePhotoPlates.length).padStart(2, '0')}
                </span>
                <span aria-hidden="true" className="text-[#F5F1E8]/35">
                  ·
                </span>
                <span className="text-[#F5F1E8]/80 hidden sm:inline">
                  {activePhoto.categoryLabel}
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
                  onClick={() => setLightboxPhotoId(null)}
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
                    visiblePhotoPlates[
                      (lightboxIndex - 1 + visiblePhotoPlates.length) % visiblePhotoPlates.length
                    ];
                  if (prev) setLightboxPhotoId(prev.id);
                }}
                aria-label="Previous accommodation photograph"
                className="absolute left-1 sm:left-3 z-10 min-w-[44px] min-h-[44px] bg-[#101E19]/85 border border-[#C6A66A]/45 text-[#F5F1E8] hover:border-[#C6A66A] hover:text-[#C6A66A] flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>

              <motion.img
                key={activePhoto.id}
                initial={reduceMotion ? { opacity: 1 } : { opacity: 0, scale: 0.985 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.28, ease: EASE_INTIMATE }}
                src={activePhoto.src}
                alt={activePhoto.alt}
                width={activePhoto.naturalWidth}
                height={activePhoto.naturalHeight}
                referrerPolicy="no-referrer"
                className="max-h-[76vh] max-w-[88vw] sm:max-w-[82vw] w-auto h-auto object-contain border border-[#C6A66A]/25"
              />

              <button
                type="button"
                onClick={() => {
                  const next = visiblePhotoPlates[(lightboxIndex + 1) % visiblePhotoPlates.length];
                  if (next) setLightboxPhotoId(next.id);
                }}
                aria-label="Next accommodation photograph"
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
                    {activePhoto.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#D9D0BD]/88 mt-1 max-w-2xl mx-auto">
                    {activePhoto.caption}
                  </p>
                  <p className="text-[10px] uppercase tracking-[0.2em] text-[#C6A66A]/80 mt-1.5">
                    {activePhoto.detailNote} · Arrow Keys or Swipe to Navigate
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
