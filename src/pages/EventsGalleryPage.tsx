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
  EVENTS_CINEMATIC_MOMENT,
  EVENTS_FILTER_OPTIONS,
  EVENTS_GALLERY_HERO,
  EVENTS_GALLERY_PLATES,
  type EventGalleryFilter,
  type EventGalleryPlate,
  type EventStudyMotif,
} from '../data/eventsGalleryMedia';

const EASE_CINEMATIC = [0.16, 1, 0.3, 1] as const;

function EventStudyArtwork({ motif }: { motif?: EventStudyMotif }) {
  const stroke = 'stroke-[#C6A66A]/70 fill-none';
  switch (motif) {
    case 'lawn-plan':
      return (
        <svg viewBox="0 0 400 220" className={`w-full h-full ${stroke}`} strokeWidth="1" aria-hidden="true">
          <rect x="28" y="28" width="344" height="164" />
          <rect x="140" y="56" width="120" height="58" strokeDasharray="4 4" />
          <line x1="200" y1="114" x2="200" y2="192" />
          {[90, 145, 255, 310].map((cx) => (
            <circle key={cx} cx={cx} cy={146} r="14" />
          ))}
          <circle cx="200" cy="85" r="20" className="stroke-[#B98782]/80" />
        </svg>
      );
    case 'banquet-grid':
      return (
        <svg viewBox="0 0 400 220" className={`w-full h-full ${stroke}`} strokeWidth="1" aria-hidden="true">
          <rect x="36" y="34" width="328" height="152" strokeDasharray="3 5" />
          {[95, 165, 235, 305].map((cx) =>
            [78, 142].map((cy) => <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="16" />)
          )}
          <line x1="200" y1="34" x2="200" y2="186" strokeDasharray="2 6" />
        </svg>
      );
    case 'anniversary-arch':
      return (
        <svg viewBox="0 0 300 320" className={`w-full h-full ${stroke}`} strokeWidth="1" aria-hidden="true">
          <path d="M 65 268 V 135 A 85 85 0 0 1 235 135 V 268" />
          <path d="M 88 268 V 142 A 62 62 0 0 1 212 142 V 268" className="stroke-[#B98782]/75" />
          <rect x="112" y="210" width="76" height="58" />
          <circle cx="150" cy="186" r="10" />
          <line x1="40" y1="268" x2="260" y2="268" />
        </svg>
      );
    case 'courtyard-lights':
      return (
        <svg viewBox="0 0 400 220" className={`w-full h-full ${stroke}`} strokeWidth="1" aria-hidden="true">
          <path d="M 35 46 Q 200 112 365 46" />
          <path d="M 35 78 Q 200 134 365 78" className="stroke-[#B98782]/65" />
          {[80, 140, 200, 260, 320].map((cx) => (
            <circle key={cx} cx={cx} cy={cx === 200 ? 79 : cx === 140 || cx === 260 ? 74 : 62} r="3" />
          ))}
          <rect x="75" y="140" width="250" height="44" />
          <line x1="120" y1="140" x2="120" y2="184" />
          <line x1="280" y1="140" x2="280" y2="184" />
        </svg>
      );
    case 'seminar-hall':
      return (
        <svg viewBox="0 0 400 220" className={`w-full h-full ${stroke}`} strokeWidth="1" aria-hidden="true">
          <rect x="108" y="34" width="184" height="32" />
          <rect x="184" y="42" width="32" height="16" className="stroke-[#F5F1E8]/55" />
          {[96, 122, 148, 174].map((y) => (
            <g key={y}>
              <line x1="64" y1={y} x2="178" y2={y} />
              <line x1="222" y1={y} x2="336" y2={y} />
            </g>
          ))}
        </svg>
      );
    case 'private-salon':
      return (
        <svg viewBox="0 0 400 220" className={`w-full h-full ${stroke}`} strokeWidth="1" aria-hidden="true">
          <rect x="52" y="36" width="296" height="148" strokeDasharray="4 4" />
          <rect x="96" y="88" width="208" height="44" />
          {[120, 160, 200, 240, 280].map((cx) => (
            <g key={cx}>
              <circle cx={cx} cy="72" r="7" />
              <circle cx={cx} cy="148" r="7" />
            </g>
          ))}
        </svg>
      );
    case 'entrance-portal':
      return (
        <svg viewBox="0 0 300 320" className={`w-full h-full ${stroke}`} strokeWidth="1" aria-hidden="true">
          <rect x="58" y="64" width="184" height="214" />
          <path d="M 90 278 V 140 A 60 60 0 0 1 210 140 V 278" className="stroke-[#B98782]/80" />
          <line x1="42" y1="64" x2="258" y2="64" />
          <circle cx="74" cy="252" r="7" />
          <circle cx="226" cy="252" r="7" />
        </svg>
      );
    case 'twilight-canopy':
      return (
        <svg viewBox="0 0 400 220" className={`w-full h-full ${stroke}`} strokeWidth="1" aria-hidden="true">
          <circle cx="200" cy="40" r="6" />
          {[40, 95, 150, 250, 305, 360].map((x) => (
            <line key={x} x1="200" y1="40" x2={x} y2="148" strokeDasharray="3 4" />
          ))}
          <line x1="26" y1="168" x2="374" y2="168" className="stroke-[#B98782]/75" />
          <rect x="130" y="148" width="140" height="44" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 700 210" className={`w-full h-full ${stroke}`} strokeWidth="1" aria-hidden="true">
          <rect x="34" y="24" width="632" height="162" />
          <line x1="350" y1="24" x2="350" y2="186" strokeDasharray="4 6" />
          <rect x="285" y="56" width="130" height="98" className="stroke-[#B98782]/85" />
          <circle cx="350" cy="105" r="32" />
          {[110, 175, 235, 465, 525, 590].map((cx) =>
            [70, 140].map((cy) => <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="14" />)
          )}
          <path d="M 34 105 H 285 M 415 105 H 666" strokeDasharray="2 5" />
        </svg>
      );
  }
}

export function EventsGalleryPage() {
  const reduceMotion = useReducedMotion();

  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroScale = useTransform(heroScroll, [0, 1], reduceMotion ? [1, 1] : [1, 1.07]);
  const heroTextY = useTransform(heroScroll, [0, 1], reduceMotion ? [0, 0] : [0, 40]);

  const [selectedFilter, setSelectedFilter] = useState<EventGalleryFilter>('All');
  const [lightboxPhotoId, setLightboxPhotoId] = useState<string | null>(null);
  const [showCaptions, setShowCaptions] = useState(true);
  const touchStartXRef = useRef<number | null>(null);

  const visiblePlates: EventGalleryPlate[] =
    selectedFilter === 'All'
      ? EVENTS_GALLERY_PLATES
      : EVENTS_GALLERY_PLATES.filter((plate) => plate.category === selectedFilter);

  const visiblePhotos = visiblePlates.filter(
    (p): p is EventGalleryPlate & { src: string; alt: string } =>
      p.kind === 'photo' && Boolean(p.src)
  );

  const lightboxIndex =
    lightboxPhotoId !== null ? visiblePhotos.findIndex((p) => p.id === lightboxPhotoId) : -1;
  const activePhoto = lightboxIndex >= 0 ? visiblePhotos[lightboxIndex] : null;

  useEffect(() => {
    if (!activePhoto || lightboxIndex < 0) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxPhotoId(null);
      } else if (e.key === 'ArrowRight') {
        const next = visiblePhotos[(lightboxIndex + 1) % visiblePhotos.length];
        if (next) setLightboxPhotoId(next.id);
      } else if (e.key === 'ArrowLeft') {
        const prev =
          visiblePhotos[(lightboxIndex - 1 + visiblePhotos.length) % visiblePhotos.length];
        if (prev) setLightboxPhotoId(prev.id);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [activePhoto, lightboxIndex, visiblePhotos]);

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
      const next = visiblePhotos[(lightboxIndex + 1) % visiblePhotos.length];
      if (next) setLightboxPhotoId(next.id);
    } else {
      const prev =
        visiblePhotos[(lightboxIndex - 1 + visiblePhotos.length) % visiblePhotos.length];
      if (prev) setLightboxPhotoId(prev.id);
    }
  };

  const countFor = (filter: EventGalleryFilter) =>
    filter === 'All'
      ? EVENTS_GALLERY_PLATES.length
      : EVENTS_GALLERY_PLATES.filter((p) => p.category === filter).length;

  return (
    <div className="bg-[#172B22] text-[#F5F1E8] selection:bg-[#C6A66A]/35 selection:text-[#172B22]">
      {/* =================================================================== */}
      {/* FULL-WIDTH IMMERSIVE TWILIGHT EVENTS HERO                           */}
      {/* =================================================================== */}
      <section
        ref={heroRef}
        className="relative min-h-[84vh] lg:min-h-[90vh] flex flex-col justify-between bg-[#101E19] text-[#F5F1E8] overflow-hidden"
      >
        <motion.div
          style={{ scale: heroScale }}
          className="absolute inset-0 will-change-transform"
        >
          <ResilientImage
            src={EVENTS_GALLERY_HERO.src}
            alt={EVENTS_GALLERY_HERO.alt}
            priority
            className="w-full h-full object-cover object-center"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-b from-[#101E19]/75 via-[#172B22]/30 to-[#172B22]/96"
          />
        </motion.div>

        {/* Breadcrumb Bar */}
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
              <span className="text-[#C6A66A] font-medium">Events</span>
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

        {/* Hero Typography */}
        <motion.div
          style={{ y: heroTextY }}
          className="relative z-10 max-w-[1440px] w-full mx-auto px-4 sm:px-8 py-16 lg:py-22 flex flex-col lg:flex-row lg:items-end justify-between gap-10"
        >
          <div className="max-w-3xl space-y-6">
            <p className="text-[11px] uppercase tracking-[0.28em] text-[#C6A66A]">
              Celebrations Under the Open Sky · Events Gallery
            </p>

            <h1 className="font-editorial text-5xl sm:text-7xl xl:text-[5.2rem] leading-[0.96] tracking-[-0.015em] text-[#F5F1E8]">
              <LineReveal lines={['EVERY OCCASION', 'DESERVES TO SHINE']} />
            </h1>

            <p className="font-editorial italic text-xl sm:text-2xl text-[#F5F1E8]/92 max-w-xl leading-relaxed font-light">
              “Discover beautiful settings for meaningful gatherings, memorable celebrations and
              extraordinary moments.”
            </p>
          </div>

          <div className="flex flex-col items-start lg:items-end gap-5 shrink-0">
            <a
              href="#events-portfolio"
              className="inline-flex items-center gap-2.5 px-6 py-3.5 bg-[#C6A66A] text-[#172B22] hover:bg-[#d5b982] text-xs font-semibold uppercase tracking-[0.2em] transition-colors whitespace-nowrap"
            >
              <span>Explore 15 Event Plates</span>
              <ArrowDown className="w-3.5 h-3.5" />
            </a>
            <p className="text-[10px] uppercase tracking-[0.2em] text-[#F5F1E8]/75">
              {EVENTS_GALLERY_HERO.note}
            </p>
          </div>
        </motion.div>
      </section>

      {/* =================================================================== */}
      {/* EDITORIAL FILTER BAR & ASYMMETRICAL EVENTS FOLIO                    */}
      {/* =================================================================== */}
      <section
        id="events-portfolio"
        className="bg-[#F5F1E8] text-[#292A25] py-20 sm:py-28 scroll-mt-16"
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-14">
          <div className="space-y-8 border-b border-[#292A25]/12 pb-8">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
              <EditorialReveal className="space-y-3 max-w-2xl">
                <p className="text-[11px] uppercase tracking-[0.26em] text-[#B98782] font-semibold">
                  Visual Event Portfolio · Plates 01–15
                </p>
                <h2 className="font-editorial text-4xl sm:text-5xl text-[#172B22] leading-[1.06]">
                  Lawns, Light &amp; Intentional Atmosphere.
                </h2>
              </EditorialReveal>

              <p className="text-xs text-[#292A25]/74 max-w-sm leading-relaxed">
                Six exclusive event concept photographs paired with nine architectural production
                study plates. None depict actual past Sambodhi events; every slot is ready for
                verified property photography.
              </p>
            </div>

            <div
              role="tablist"
              aria-label="Filter events gallery by occasion"
              className="flex flex-wrap items-center gap-1.5"
            >
              {EVENTS_FILTER_OPTIONS.map((filter) => {
                const active = selectedFilter === filter;
                return (
                  <button
                    key={filter}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => {
                      setSelectedFilter(filter);
                      setLightboxPhotoId(null);
                    }}
                    className={`px-4 py-2 text-[11px] uppercase tracking-[0.14em] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                      active
                        ? 'bg-[#172B22] text-[#F5F1E8]'
                        : 'text-[#292A25]/80 hover:bg-[#172B22]/8 hover:text-[#172B22]'
                    }`}
                  >
                    {filter} ({countFor(filter)})
                  </button>
                );
              })}
            </div>
          </div>

          {/* Asymmetrical Editorial Masonry */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-x-8 gap-y-12 items-start">
            {visiblePlates.map((plate, idx) => {
              const gridSpan =
                selectedFilter === 'All'
                  ? plate.layoutClass
                  : visiblePlates.length === 1
                    ? 'lg:col-span-10 lg:col-start-2'
                    : plate.orientation === 'wide'
                      ? 'lg:col-span-12'
                      : idx % 2 === 0
                        ? 'lg:col-span-6'
                        : 'lg:col-span-6';

              if (plate.kind === 'study-plate') {
                return (
                  <ClipRevealFrame
                    key={plate.id}
                    delay={Math.min((idx % 4) * 0.05, 0.18)}
                    className={gridSpan}
                  >
                    <article
                      className={`border border-[#C6A66A]/45 bg-[#172B22] text-[#F5F1E8] p-7 sm:p-9 flex flex-col justify-between ${plate.aspectClass}`}
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="space-y-1">
                          <p className="text-[10px] uppercase tracking-[0.22em] text-[#C6A66A] tabular-nums">
                            Plate {plate.plateNumber} · {plate.category}
                          </p>
                          <h3 className="font-editorial text-2xl sm:text-3xl text-[#F5F1E8]">
                            {plate.title}
                          </h3>
                        </div>
                        <span className="text-[10px] uppercase tracking-[0.18em] text-[#B98782] shrink-0">
                          Study Plate
                        </span>
                      </div>

                      <div className="my-4 flex-1 min-h-[120px] flex items-center justify-center border border-[#C6A66A]/22 bg-[#101E19]/65 p-4">
                        <EventStudyArtwork motif={plate.motif} />
                      </div>

                      <div className="space-y-3">
                        <p className="text-xs sm:text-sm text-[#D9D0BD]/88 leading-relaxed">
                          {plate.caption}
                        </p>

                        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#C6A66A]/20 pt-3">
                          <div className="flex flex-wrap items-center gap-3">
                            {plate.swatches?.map((swatch) => (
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
                          {plate.lightingNote && (
                            <span className="text-[10px] uppercase tracking-[0.16em] text-[#C6A66A]/85">
                              {plate.lightingNote}
                            </span>
                          )}
                        </div>
                      </div>
                    </article>
                  </ClipRevealFrame>
                );
              }

              return (
                <ClipRevealFrame
                  key={plate.id}
                  delay={Math.min((idx % 4) * 0.05, 0.18)}
                  className={gridSpan}
                >
                  <figure className="group space-y-3.5">
                    <button
                      type="button"
                      onClick={() => setLightboxPhotoId(plate.id)}
                      aria-label={`Inspect Plate ${plate.plateNumber}: ${plate.title} in fullscreen viewer`}
                      className={`relative block w-full overflow-hidden border border-[#292A25]/10 bg-[#172B22] text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#172B22] ${plate.aspectClass}`}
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

                    <figcaption className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 border-b border-[#292A25]/12 pb-3.5">
                      <div className="space-y-0.5">
                        <p className="text-[10px] uppercase tracking-[0.22em] text-[#B98782] font-medium tabular-nums">
                          Plate {plate.plateNumber} · {plate.category}
                        </p>
                        <h3 className="font-editorial text-2xl sm:text-[1.75rem] text-[#172B22] leading-tight">
                          {plate.title}
                        </h3>
                      </div>
                      <p className="text-xs text-[#292A25]/74 max-w-xs leading-relaxed sm:text-right">
                        {plate.caption}
                      </p>
                    </figcaption>
                  </figure>
                </ClipRevealFrame>
              );
            })}
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* CINEMATIC MOMENTS SECTION (HONEST STILL + LINK TO VIDEOS GALLERY)   */}
      {/* =================================================================== */}
      <section className="relative py-28 sm:py-36 bg-[#101E19] text-[#F5F1E8] overflow-hidden">
        <div className="absolute inset-0">
          <img
            src={EVENTS_CINEMATIC_MOMENT.src}
            alt={EVENTS_CINEMATIC_MOMENT.alt}
            width={EVENTS_CINEMATIC_MOMENT.naturalWidth}
            height={EVENTS_CINEMATIC_MOMENT.naturalHeight}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center opacity-45"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#172B22]/92 via-[#172B22]/75 to-[#172B22]/90"
          />
        </div>

        <div className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-8 flex flex-col lg:flex-row lg:items-end justify-between gap-10">
          <EditorialReveal className="max-w-2xl space-y-5">
            <p className="text-[11px] uppercase tracking-[0.28em] text-[#C6A66A]">
              Cinematic Moments · Twilight Atmosphere
            </p>
            <h2 className="font-editorial text-4xl sm:text-6xl leading-[1.02] text-[#F5F1E8]">
              MEMORIES THAT LAST BEYOND THE MOMENT
            </h2>
            <p className="text-sm sm:text-base text-[#D9D0BD]/88 leading-relaxed max-w-xl">
              Step from still photography into motion. Visit our dedicated Videos preview to watch
              the resort reel in full cinematic playback.
            </p>
          </EditorialReveal>

          <div className="flex flex-wrap items-center gap-4 shrink-0">
            <Link
              to="/#resort-video"
              className="inline-flex items-center gap-2.5 px-7 py-4 bg-[#C6A66A] text-[#172B22] hover:bg-[#d5b982] text-xs font-semibold uppercase tracking-[0.2em] transition-colors whitespace-nowrap"
            >
              <span>Visit Videos Gallery</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/events"
              className="inline-flex items-center gap-2.5 px-7 py-4 border border-[#F5F1E8]/35 text-[#F5F1E8] hover:border-[#C6A66A] hover:text-[#C6A66A] text-xs font-medium uppercase tracking-[0.2em] transition-colors whitespace-nowrap"
            >
              <span>Explore Events Pages</span>
            </Link>
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* TRANSPARENT ARCHIVE COLOPHON                                        */}
      {/* =================================================================== */}
      <section className="bg-[#172B22] text-[#D9D0BD]/82 py-12 border-t border-[#F5F1E8]/12">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6 text-xs leading-relaxed">
          <p className="max-w-3xl">
            Archive note: Plates 01–06 are replaceable temporary event photography created
            exclusively for this page with no reuse from Resort, Accommodation, Dining, or the
            Weddings, Celebrations, and Corporate Events subpages. Plates 07–15 are architectural
            event production studies awaiting confirmed on-property photography.
          </p>

          <Link
            to="/gallery"
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#C6A66A] hover:text-[#F5F1E8] transition-colors whitespace-nowrap shrink-0"
          >
            <span>Return to Gallery Hub</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </section>

      {/* =================================================================== */}
      {/* FULL-SCREEN LIGHTBOX FOR EVENT PHOTOGRAPHS                          */}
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
            <div
              className="flex items-center justify-between gap-4 text-[#F5F1E8]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center gap-3 text-[11px] uppercase tracking-[0.22em] text-[#C6A66A] tabular-nums">
                <span>
                  {String(lightboxIndex + 1).padStart(2, '0')} /{' '}
                  {String(visiblePhotos.length).padStart(2, '0')}
                </span>
                <span aria-hidden="true" className="text-[#F5F1E8]/35">
                  ·
                </span>
                <span className="text-[#F5F1E8]/85 hidden sm:inline">{activePhoto.category}</span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowCaptions((prev) => !prev)}
                  className="inline-flex items-center gap-2 px-3 py-2 text-[11px] uppercase tracking-[0.16em] text-[#F5F1E8]/85 hover:text-[#C6A66A] border border-[#F5F1E8]/20 hover:border-[#C6A66A]/50 transition-colors cursor-pointer"
                >
                  {showCaptions ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  <span className="hidden sm:inline">
                    {showCaptions ? 'Hide Description' : 'Show Description'}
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

            <div
              className="relative flex-1 flex items-center justify-center my-4 min-h-0"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => {
                  const prev =
                    visiblePhotos[
                      (lightboxIndex - 1 + visiblePhotos.length) % visiblePhotos.length
                    ];
                  if (prev) setLightboxPhotoId(prev.id);
                }}
                aria-label="Previous event photograph"
                className="absolute left-1 sm:left-3 z-10 min-w-[44px] min-h-[44px] bg-[#101E19]/85 border border-[#C6A66A]/45 text-[#F5F1E8] hover:border-[#C6A66A] hover:text-[#C6A66A] flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>

              <motion.img
                key={activePhoto.id}
                initial={reduceMotion ? { opacity: 1 } : { opacity: 0, scale: 0.985 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.28, ease: EASE_CINEMATIC }}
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
                  const next = visiblePhotos[(lightboxIndex + 1) % visiblePhotos.length];
                  if (next) setLightboxPhotoId(next.id);
                }}
                aria-label="Next event photograph"
                className="absolute right-1 sm:right-3 z-10 min-w-[44px] min-h-[44px] bg-[#101E19]/85 border border-[#C6A66A]/45 text-[#F5F1E8] hover:border-[#C6A66A] hover:text-[#C6A66A] flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>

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
                  <p className="text-[10px] uppercase tracking-[0.2em] text-[#C6A66A]/85 mt-1.5">
                    {activePhoto.detailNote} · Arrow Keys or Swipe to Navigate
                  </p>
                </>
              ) : (
                <p className="text-[10px] uppercase tracking-[0.2em] text-[#F5F1E8]/55">
                  Description Hidden · Arrow Keys or Swipe to Navigate · Escape to Close
                </p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
