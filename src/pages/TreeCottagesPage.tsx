import {
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Compass,
  Expand,
  Orbit,
  Users,
  X,
} from 'lucide-react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'motion/react';
import { MEDIA_REGISTRY } from '../data/mediaRegistry';
import { ACCOMMODATIONS, VERIFIED_CONTACT } from '../data/resortData';
import { ResilientImage } from '../components/ResilientImage';
import {
  TREE_COTTAGE_MEDIA,
  TREE_COTTAGE_VARIANTS,
  TREE_COTTAGE_VIEWPOINTS,
} from '../data/universalTourRegistry';
import {
  ClipRevealFrame,
  EditorialReveal,
  LineReveal,
  MagneticCTA,
  ParallaxFrame,
  WordReveal,
} from '../components/MotionPrimitives';

const LazyUniversalRoomTour = lazy(() =>
  import('../components/UniversalRoomTour').then((m) => ({
    default: m.UniversalRoomTour,
  }))
);

interface TreeCottagesPageProps {
  onOpenBooking: (preselectedRoom?: string) => void;
}

interface WoodlandGalleryEntry {
  id: string;
  eyebrow: string;
  title: string;
  caption: string;
  src: string;
  alt: string;
}

const WOODLAND_GALLERY_ITEMS: WoodlandGalleryEntry[] = [
  {
    id: 'tc-ext',
    eyebrow: 'Elevated Woodland Exterior',
    title: 'Timber Sanctuary Amongst Mature Trees',
    caption:
      'Elevated timber structure raised peacefully amidst Dhanbad foliage for cool natural airflow and woodland privacy.',
    src: TREE_COTTAGE_MEDIA.exterior.src,
    alt: TREE_COTTAGE_MEDIA.exterior.alt,
  },
  {
    id: 'tc-int',
    eyebrow: 'Woodland Interior · Sleeping & Tea Nook',
    title: 'Natural Timber Planks & Exposed Rafters',
    caption:
      'Warm horizontal timber panelling, pitched wood ceiling beams, king sleeping area, and dedicated tea seating nook.',
    src: TREE_COTTAGE_MEDIA.interior.src,
    alt: TREE_COTTAGE_MEDIA.interior.alt,
  },
  {
    id: 'tc-veranda',
    eyebrow: 'Verified Outdoor Space · Private Verandah',
    title: 'Canopy Verandah Overlooking Garden Trails',
    caption:
      'Hand-carved timber deck balustrade and cushioned armchairs suspended above calm forest walkways.',
    src: TREE_COTTAGE_MEDIA.veranda.src,
    alt: TREE_COTTAGE_MEDIA.veranda.alt,
  },
  {
    id: 'tc-surroundings',
    eyebrow: 'Resort Surroundings · Dhanbad',
    title: 'Pathways to Poolside & Resort Greens',
    caption:
      'Stroll gently from your elevated woodland deck toward Sambodhi Retreat’s central swimming pool and lawns.',
    src: MEDIA_REGISTRY.heroMain.src,
    alt: MEDIA_REGISTRY.heroMain.alt,
  },
];

export function TreeCottagesPage({ onOpenBooking }: TreeCottagesPageProps) {
  const reduceMotion = useReducedMotion();
  const room = useMemo(
    () => ACCOMMODATIONS.find((a) => a.slug === 'tree-cottages') ?? ACCOMMODATIONS[0],
    []
  );

  // Subtle Hero Parallax
  const { scrollY } = useScroll();
  const heroBgY = useTransform(scrollY, [0, 800], reduceMotion ? ['0%', '0%'] : ['0%', '14%']);
  const heroScale = useTransform(scrollY, [0, 800], reduceMotion ? [1, 1] : [1.02, 1.1]);

  // Lazy-Loaded 3D Tour State
  const [tourOpen, setTourOpen] = useState(false);
  const [activeVariantId, setActiveVariantId] = useState<string>(TREE_COTTAGE_VARIANTS[0].id);

  // Lightbox State
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const touchStartXRef = useRef<number | null>(null);

  const activeLightboxItem =
    lightboxIdx !== null ? WOODLAND_GALLERY_ITEMS[lightboxIdx] ?? null : null;

  useEffect(() => {
    if (lightboxIdx === null || WOODLAND_GALLERY_ITEMS.length === 0) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxIdx(null);
      } else if (e.key === 'ArrowRight') {
        setLightboxIdx((i) =>
          i === null ? null : (i + 1) % WOODLAND_GALLERY_ITEMS.length
        );
      } else if (e.key === 'ArrowLeft') {
        setLightboxIdx((i) =>
          i === null
            ? null
            : (i - 1 + WOODLAND_GALLERY_ITEMS.length) % WOODLAND_GALLERY_ITEMS.length
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxIdx]);

  const handleLaunchTour = useCallback((variantId?: string) => {
    if (variantId) setActiveVariantId(variantId);
    setTourOpen(true);
    window.setTimeout(() => {
      document.getElementById('tree-360-tour')?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }, 60);
  }, []);

  const scrollToArchitecture = () => {
    document.getElementById('tree-architecture')?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  };

  return (
    <div className="bg-[#F5F1E8] text-[#292A25] overflow-x-clip">
      {/* =====================================================================
          SECTION A — CINEMATIC HERO (AN ESCAPE, ELEVATED.)
         ===================================================================== */}
      <section className="relative min-h-[94svh] flex flex-col justify-end pt-28 pb-12 sm:pb-16 overflow-hidden bg-[#101E19] text-[#F5F1E8]">
        <motion.div
          style={reduceMotion ? undefined : { y: heroBgY, scale: heroScale }}
          className="absolute inset-[-3%] w-[106%] h-[108%] pointer-events-none"
        >
          <ResilientImage
            src={TREE_COTTAGE_MEDIA.exterior.src}
            alt={TREE_COTTAGE_MEDIA.exterior.alt}
            priority
            className="w-full h-full object-cover"
          />
        </motion.div>

        {/* Measured Woodland Contrast Scrims */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#101E19] via-[#101E19]/62 to-[#101E19]/56" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#101E19]/90 via-[#101E19]/42 to-transparent" />

        <div className="relative z-10 max-w-[1440px] w-full mx-auto px-4 sm:px-8 space-y-8">
          <div>
            <Link
              to="/stay"
              className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-[#D9D0BD]/85 hover:text-[#C6A66A] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to All Accommodation</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-end">
            <div className="lg:col-span-8 space-y-5">
              <div className="flex items-center gap-3">
                <span className="h-[1px] w-10 bg-[#C6A66A]" />
                <p className="text-[11px] uppercase tracking-[0.28em] text-[#C6A66A] font-medium">
                  THE TREE COTTAGE COLLECTION
                </p>
              </div>

              <h1 className="font-editorial text-4xl sm:text-6xl lg:text-7xl text-[#F5F1E8] leading-[1.03] uppercase">
                <LineReveal lines={['AN ESCAPE,', 'ELEVATED.']} />
              </h1>

              <EditorialReveal delay={0.14}>
                <p className="text-base sm:text-lg text-[#D9D0BD] max-w-2xl leading-relaxed">
                  Experience a distinctive stay surrounded by the beauty of nature.
                </p>
              </EditorialReveal>

              <EditorialReveal delay={0.22}>
                <div className="pt-2 flex flex-wrap items-center gap-4">
                  <MagneticCTA>
                    <button
                      type="button"
                      onClick={scrollToArchitecture}
                      className="inline-flex items-center gap-3 px-7 py-4 bg-[#C6A66A] text-[#101E19] text-xs font-semibold uppercase tracking-[0.2em] hover:bg-[#d7ba84] transition-colors cursor-pointer"
                    >
                      <span>EXPLORE TREE COTTAGES</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </MagneticCTA>

                  <button
                    type="button"
                    onClick={() => handleLaunchTour()}
                    className="inline-flex items-center gap-2.5 px-6 py-4 border border-[#C6A66A]/55 text-[#F5F1E8] text-xs uppercase tracking-[0.18em] hover:border-[#C6A66A] hover:bg-[#172B22] transition-colors cursor-pointer"
                  >
                    <Orbit className="w-4 h-4 text-[#C6A66A]" />
                    <span>ENTER THE 360° TOUR</span>
                  </button>
                </div>
              </EditorialReveal>
            </div>

            {/* Verified Tariff & Architecture Card */}
            <div className="lg:col-span-4">
              <EditorialReveal delay={0.26}>
                <div className="bg-[#172B22]/94 border border-[#C6A66A]/35 p-6 sm:p-7 space-y-4">
                  <div className="flex items-center justify-between border-b border-[#C6A66A]/20 pb-3 text-[11px] uppercase tracking-[0.2em] text-[#C6A66A]">
                    <span>Tree Cottages</span>
                    <span>Elevated Woodland</span>
                  </div>

                  <div>
                    <p className="text-[11px] uppercase tracking-[0.18em] text-[#D9D0BD]/75">
                      Starting Tariff
                    </p>
                    <p className="font-editorial text-4xl sm:text-5xl text-[#F5F1E8] tabular-nums mt-1">
                      ₹5,000 onwards
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[#C6A66A]/20 flex flex-wrap items-center gap-2 text-xs text-[#D9D0BD]">
                    <span>{room.occupancy}</span>
                    <span aria-hidden="true">·</span>
                    <span>Grass-Clad Timber Structure</span>
                    <span aria-hidden="true">·</span>
                    <span>Dhanbad</span>
                  </div>
                </div>
              </EditorialReveal>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION B — ARCHITECTURE MEETS NATURE (EDITORIAL SPLIT-SCREEN)
         ===================================================================== */}
      <section id="tree-architecture" className="py-20 sm:py-28 bg-[#F5F1E8]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
            <div className="lg:col-span-6 space-y-7">
              <EditorialReveal className="space-y-4">
                <p className="text-[11px] uppercase tracking-[0.26em] text-[#C6A66A] font-medium">
                  01 · Woodland Architecture
                </p>
                <h2 className="font-editorial text-4xl sm:text-5xl lg:text-6xl text-[#101E19] leading-[1.05]">
                  <WordReveal text="WHERE NATURE SHAPES THE EXPERIENCE." />
                </h2>
              </EditorialReveal>

              <EditorialReveal delay={0.1} className="space-y-4 max-w-xl">
                <p className="text-base text-[#344536] leading-relaxed">
                  {room.overview}
                </p>
                <p className="text-sm text-[#344536]/90 leading-relaxed">
                  Built on elevated timber decks nestled gently among mature foliage, each cottage pairs natural wood insulation with private morning-tea verandah views over serene garden paths.
                </p>
              </EditorialReveal>

              <EditorialReveal delay={0.18}>
                <div className="border-t border-[#292A25]/15 pt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {room.features.map((feat) => (
                    <div key={feat} className="flex items-start gap-2.5 text-sm text-[#101E19]">
                      <Check className="w-4 h-4 text-[#C6A66A] shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>
              </EditorialReveal>
            </div>

            <div className="lg:col-span-6">
              <ClipRevealFrame className="border border-[#292A25]/15 bg-[#D9D0BD]">
                <ParallaxFrame className="aspect-[4/3]">
                  <ResilientImage
                    src={TREE_COTTAGE_MEDIA.interior.src}
                    alt={TREE_COTTAGE_MEDIA.interior.alt}
                    caption={TREE_COTTAGE_MEDIA.interior.caption}
                    showCaption
                    className="w-full h-full object-cover"
                  />
                </ParallaxFrame>
              </ClipRevealFrame>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION C — IMMERSIVE TREE COTTAGE 360° TOUR (SIGNATURE)
         ===================================================================== */}
      <section
        id="tree-360-tour"
        className="py-20 sm:py-28 bg-[#101E19] text-[#F5F1E8] border-y border-[#C6A66A]/20"
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-7 space-y-3">
              <p className="text-[11px] uppercase tracking-[0.26em] text-[#C6A66A]">
                02 · Photographic 360° Woodland Viewer
              </p>
              <h2 className="font-editorial text-4xl sm:text-5xl lg:text-6xl text-[#F5F1E8] leading-[1.06]">
                Explore the Canopy Deck & Timber Interior.
              </h2>
            </div>
            <div className="lg:col-span-5">
              <p className="text-sm sm:text-base text-[#D9D0BD] leading-relaxed">
                Browse genuine elevated Tree Cottage photographs—including the timber bedroom, elevated woodland verandah, and foliage exterior—with smooth 2D 360° × 180° viewing when 2:1 equirectangular captures are uploaded.
              </p>
            </div>
          </div>

          {!tourOpen ? (
            <div className="bg-[#172B22] border border-[#C6A66A]/35 p-6 sm:p-10 lg:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-7 space-y-6">
                <div className="inline-flex items-center gap-2.5 text-[11px] uppercase tracking-[0.22em] text-[#C6A66A]">
                  <Compass className="w-4 h-4" />
                  <span>Verified Photographic Cottage Viewer · Ready to Launch</span>
                </div>

                <h3 className="font-editorial text-3xl sm:text-4xl text-[#F5F1E8]">
                  Timber Interior, Canopy Verandah & 360° Panorama Slots
                </h3>

                <p className="text-sm text-[#D9D0BD]/90 leading-relaxed max-w-xl">
                  Inspect crisp photographs of the natural timber bedroom, overhanging deck verandah, and wooded grounds—or open any genuine 2:1 equirectangular panorama for fluid ceiling-to-floor drag exploration.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs text-[#D9D0BD]">
                  {TREE_COTTAGE_VIEWPOINTS.map((vp, idx) => (
                    <div
                      key={vp.id}
                      className="px-3.5 py-2.5 bg-[#101E19] border border-[#C6A66A]/20 flex items-center gap-2.5"
                    >
                      <span className="text-[#C6A66A] tabular-nums">0{idx + 1}</span>
                      <span>{vp.label}</span>
                    </div>
                  ))}
                </div>

                <div className="pt-2 flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={() => handleLaunchTour()}
                    className="inline-flex items-center gap-3 px-7 py-4 bg-[#C6A66A] text-[#101E19] text-xs font-semibold uppercase tracking-[0.2em] hover:bg-[#d7ba84] transition-colors cursor-pointer"
                  >
                    <Orbit className="w-4 h-4" />
                    <span>Enter Tree Cottage Viewer</span>
                  </button>
                  <span className="text-xs text-[#D9D0BD]/75">
                    Supports smooth mouse drag, touch swipe, zoom & fullscreen
                  </span>
                </div>
              </div>

              <div className="lg:col-span-5">
                <div className="relative aspect-[4/3] overflow-hidden border border-[#C6A66A]/35 bg-[#101E19]">
                  <ResilientImage
                    src={TREE_COTTAGE_MEDIA.veranda.src}
                    alt={TREE_COTTAGE_MEDIA.veranda.alt}
                    className="w-full h-full object-cover opacity-90"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#101E19] via-transparent to-transparent" />
                  <div className="absolute bottom-4 left-4 right-4">
                    <p className="text-[10px] uppercase tracking-[0.2em] text-[#C6A66A]">
                      Tree Cottages · Canopy Verandah
                    </p>
                    <p className="font-editorial text-2xl text-[#F5F1E8]">
                      Verified Gallery & 360° Slot
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <Suspense
              fallback={
                <div className="h-[540px] bg-[#172B22] border border-[#C6A66A]/30 flex flex-col items-center justify-center gap-3 text-center px-6">
                  <Orbit className="w-7 h-7 text-[#C6A66A] animate-spin" />
                  <p className="text-xs uppercase tracking-[0.22em] text-[#D9D0BD]">
                    Opening Tree Cottage Viewer...
                  </p>
                </div>
              }
            >
              <LazyUniversalRoomTour
                initialCategorySlug="tree-cottages"
                initialVariantId={activeVariantId}
                onVariantChange={setActiveVariantId}
                onCheckAvailability={(roomLabel) => onOpenBooking(roomLabel)}
                onClose={() => setTourOpen(false)}
              />
            </Suspense>
          )}
        </div>
      </section>

      {/* =====================================================================
          SECTION D — EXPLORE EVERY AVAILABLE TREE COTTAGE OPTION
         ===================================================================== */}
      <section id="tree-variants" className="py-20 sm:py-28 bg-[#D9D0BD]/35 text-[#292A25]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end border-b border-[#292A25]/15 pb-8">
            <div className="lg:col-span-7 space-y-3">
              <p className="text-[11px] uppercase tracking-[0.26em] text-[#C6A66A] font-medium">
                03 · Elevated Cottage Configuration
              </p>
              <h2 className="font-editorial text-4xl sm:text-5xl text-[#101E19] leading-[1.06]">
                One Elevated Collection, Tailored to Your Stay.
              </h2>
            </div>
            <div className="lg:col-span-5">
              <p className="text-sm text-[#344536] leading-relaxed">
                Sambodhi Retreat’s Tree Cottages follow a unified elevated timber-and-thatch design starting at ₹5,000 onwards for 2 adults, with extra bedding available on request. Preview both stay modes below inside the room tour.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {TREE_COTTAGE_VARIANTS.map((variant, idx) => {
              const isSelected = activeVariantId === variant.id;
              const previewMedia =
                idx === 0 ? TREE_COTTAGE_MEDIA.exterior : TREE_COTTAGE_MEDIA.interior;
              const detailCopy =
                idx === 0
                  ? 'Elevated timber structure amidst mature green trees with private morning-tea verandah deck and natural ventilation.'
                  : 'Warm timber bedroom ambience with climate comfort, brass reading lamps, and optional extra bedding arranged on request.';

              return (
                <div
                  key={variant.id}
                  className={`border transition-colors flex flex-col justify-between ${
                    isSelected
                      ? 'bg-[#101E19] text-[#F5F1E8] border-[#C6A66A]'
                      : 'bg-white text-[#292A25] border-[#292A25]/15'
                  }`}
                >
                  <div>
                    <div className="aspect-[16/10] overflow-hidden bg-[#172B22]">
                      <ResilientImage
                        src={previewMedia.src}
                        alt={previewMedia.alt}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="p-6 sm:p-8 space-y-4">
                      <div className="flex items-baseline justify-between gap-4 border-b border-current/15 pb-3">
                        <span className="text-[10px] uppercase tracking-[0.22em] text-[#C6A66A]">
                          Tree Cottages · Elevated Woodland
                        </span>
                        <span className="font-editorial text-2xl tabular-nums">
                          ₹5,000 onwards
                        </span>
                      </div>

                      <h3 className="font-editorial text-3xl sm:text-4xl">{variant.label}</h3>

                      <p
                        className={`text-sm leading-relaxed ${
                          isSelected ? 'text-[#D9D0BD]' : 'text-[#344536]'
                        }`}
                      >
                        {detailCopy}
                      </p>

                      <div
                        className={`text-xs flex items-center gap-2 pt-1 ${
                          isSelected ? 'text-[#D9D0BD]/85' : 'text-[#344536]/85'
                        }`}
                      >
                        <Users className="w-3.5 h-3.5 text-[#C6A66A]" />
                        <span>{variant.occupancyLabel}</span>
                      </div>
                    </div>
                  </div>

                  <div className="p-6 sm:p-8 pt-0 flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => handleLaunchTour(variant.id)}
                      className={`flex-1 min-w-[160px] py-3 px-4 inline-flex items-center justify-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] cursor-pointer transition-colors ${
                        isSelected
                          ? 'bg-[#C6A66A] text-[#101E19] hover:bg-[#d7ba84]'
                          : 'bg-[#101E19] text-[#F5F1E8] hover:bg-[#172B22]'
                      }`}
                    >
                      <Orbit className="w-3.5 h-3.5" />
                      <span>Preview in 360° Tour</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onOpenBooking(`Tree Cottages (${variant.label})`)}
                      className={`flex-1 min-w-[160px] py-3 px-4 border text-[11px] font-medium uppercase tracking-[0.16em] cursor-pointer transition-colors ${
                        isSelected
                          ? 'border-[#C6A66A]/55 text-[#F5F1E8] hover:border-[#C6A66A]'
                          : 'border-[#101E19]/35 text-[#101E19] hover:border-[#101E19]'
                      }`}
                    >
                      Check Availability
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION E — CINEMATIC ASYMMETRICAL GALLERY
         ===================================================================== */}
      <section id="tree-gallery" className="py-20 sm:py-28 bg-[#172B22] text-[#F5F1E8]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#C6A66A]/20 pb-8">
            <div className="space-y-3">
              <p className="text-[11px] uppercase tracking-[0.26em] text-[#C6A66A]">
                04 · Woodland Visual Gallery
              </p>
              <h2 className="font-editorial text-4xl sm:text-5xl text-[#F5F1E8] leading-[1.06]">
                Amongst Canopies, Timber & Calm Pathways.
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-[#D9D0BD]/85 max-w-md leading-relaxed">
              Elevated woodland exteriors, handcrafted timber interiors, private morning-tea verandahs, and surrounding Sambodhi Retreat grounds.
            </p>
          </div>

          {/* Asymmetrical Editorial Mosaic */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Lead Wide Frame */}
            <div className="lg:col-span-8 bg-[#101E19] border border-[#C6A66A]/30 flex flex-col justify-between overflow-hidden">
              <button
                type="button"
                onClick={() => setLightboxIdx(0)}
                className="group relative aspect-[16/9] w-full overflow-hidden text-left cursor-pointer"
              >
                <ResilientImage
                  src={WOODLAND_GALLERY_ITEMS[0].src}
                  alt={WOODLAND_GALLERY_ITEMS[0].alt}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <span className="absolute top-4 right-4 w-10 h-10 bg-[#101E19]/88 border border-[#C6A66A]/50 inline-flex items-center justify-center text-[#F5F1E8] group-hover:bg-[#C6A66A] group-hover:text-[#101E19] transition-colors">
                  <Expand className="w-4 h-4" />
                </span>
              </button>
              <div className="p-6 space-y-1.5">
                <p className="text-[10px] uppercase tracking-[0.2em] text-[#C6A66A]">
                  {WOODLAND_GALLERY_ITEMS[0].eyebrow}
                </p>
                <h3 className="font-editorial text-2xl sm:text-3xl text-[#F5F1E8]">
                  {WOODLAND_GALLERY_ITEMS[0].title}
                </h3>
                <p className="text-xs text-[#D9D0BD]/85 leading-relaxed">
                  {WOODLAND_GALLERY_ITEMS[0].caption}
                </p>
              </div>
            </div>

            {/* Companion Vertical-Feeling Frame */}
            <div className="lg:col-span-4 bg-[#101E19] border border-[#C6A66A]/30 flex flex-col justify-between overflow-hidden">
              <button
                type="button"
                onClick={() => setLightboxIdx(2)}
                className="group relative aspect-[4/3] lg:aspect-auto lg:flex-1 w-full overflow-hidden text-left cursor-pointer"
              >
                <ResilientImage
                  src={WOODLAND_GALLERY_ITEMS[2].src}
                  alt={WOODLAND_GALLERY_ITEMS[2].alt}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <span className="absolute top-4 right-4 w-9 h-9 bg-[#101E19]/88 border border-[#C6A66A]/45 inline-flex items-center justify-center text-[#F5F1E8] group-hover:bg-[#C6A66A] group-hover:text-[#101E19] transition-colors">
                  <Expand className="w-4 h-4" />
                </span>
              </button>
              <div className="p-6 space-y-1.5">
                <p className="text-[10px] uppercase tracking-[0.2em] text-[#C6A66A]">
                  {WOODLAND_GALLERY_ITEMS[2].eyebrow}
                </p>
                <h3 className="font-editorial text-2xl text-[#F5F1E8]">
                  {WOODLAND_GALLERY_ITEMS[2].title}
                </h3>
                <p className="text-xs text-[#D9D0BD]/85 leading-relaxed">
                  {WOODLAND_GALLERY_ITEMS[2].caption}
                </p>
              </div>
            </div>

            {/* Bottom Two Landscape Frames */}
            {WOODLAND_GALLERY_ITEMS.filter((_, idx) => idx === 1 || idx === 3).map(
              (item) => {
                const realIndex = WOODLAND_GALLERY_ITEMS.findIndex((g) => g.id === item.id);
                return (
                  <div
                    key={item.id}
                    className="lg:col-span-6 bg-[#101E19] border border-[#C6A66A]/25 flex flex-col justify-between overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => setLightboxIdx(realIndex)}
                      className="group relative aspect-[16/10] w-full overflow-hidden text-left cursor-pointer"
                    >
                      <ResilientImage
                        src={item.src}
                        alt={item.alt}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                      <span className="absolute top-3 right-3 w-9 h-9 bg-[#101E19]/88 border border-[#C6A66A]/45 inline-flex items-center justify-center text-[#F5F1E8] group-hover:bg-[#C6A66A] group-hover:text-[#101E19] transition-colors">
                        <Expand className="w-4 h-4" />
                      </span>
                    </button>
                    <div className="p-5 sm:p-6 space-y-1.5">
                      <p className="text-[10px] uppercase tracking-[0.2em] text-[#C6A66A]">
                        {item.eyebrow}
                      </p>
                      <h3 className="font-editorial text-2xl text-[#F5F1E8]">{item.title}</h3>
                      <p className="text-xs text-[#D9D0BD]/80 leading-relaxed">{item.caption}</p>
                    </div>
                  </div>
                );
              }
            )}
          </div>
        </div>
      </section>

      {/* Lightbox Modal (Keyboard + Touch Swipe) */}
      {activeLightboxItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeLightboxItem.title}
          className="fixed inset-0 z-50 bg-[#101E19]/95 flex items-center justify-center p-4 sm:p-8"
          onClick={() => setLightboxIdx(null)}
          onTouchStart={(e) => {
            touchStartXRef.current = e.changedTouches[0]?.clientX ?? null;
          }}
          onTouchEnd={(e) => {
            if (touchStartXRef.current === null || lightboxIdx === null) return;
            const deltaX = (e.changedTouches[0]?.clientX ?? 0) - touchStartXRef.current;
            if (Math.abs(deltaX) > 45 && WOODLAND_GALLERY_ITEMS.length > 0) {
              setLightboxIdx((i) => {
                if (i === null) return null;
                return deltaX < 0
                  ? (i + 1) % WOODLAND_GALLERY_ITEMS.length
                  : (i - 1 + WOODLAND_GALLERY_ITEMS.length) % WOODLAND_GALLERY_ITEMS.length;
              });
            }
            touchStartXRef.current = null;
          }}
        >
          <div
            className="relative max-w-5xl w-full bg-[#172B22] border border-[#C6A66A]/45 p-4 sm:p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-[10px] uppercase tracking-[0.22em] text-[#C6A66A]">
                  {activeLightboxItem.eyebrow}
                </p>
                <p className="font-editorial text-2xl sm:text-3xl text-[#F5F1E8]">
                  {activeLightboxItem.title}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setLightboxIdx(null)}
                aria-label="Close gallery lightbox"
                className="w-10 h-10 border border-[#C6A66A]/40 inline-flex items-center justify-center text-[#F5F1E8] hover:bg-[#C6A66A] hover:text-[#101E19] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="aspect-[16/10] bg-[#101E19] overflow-hidden">
              <ResilientImage
                src={activeLightboxItem.src}
                alt={activeLightboxItem.alt}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="flex items-center justify-between gap-4 text-xs text-[#D9D0BD]">
              <p>{activeLightboxItem.caption}</p>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIdx((i) =>
                      i === null
                        ? null
                        : (i - 1 + WOODLAND_GALLERY_ITEMS.length) %
                          WOODLAND_GALLERY_ITEMS.length
                    )
                  }
                  aria-label="Previous image"
                  className="w-9 h-9 border border-[#C6A66A]/40 inline-flex items-center justify-center text-[#F5F1E8] hover:border-[#C6A66A] cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIdx((i) =>
                      i === null ? null : (i + 1) % WOODLAND_GALLERY_ITEMS.length
                    )
                  }
                  aria-label="Next image"
                  className="w-9 h-9 border border-[#C6A66A]/40 inline-flex items-center justify-center text-[#F5F1E8] hover:border-[#C6A66A] cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          SECTION F — STAY DETAILS (VERIFIED FACTS ONLY)
         ===================================================================== */}
      <section id="tree-stay-details" className="py-20 sm:py-28 bg-[#F5F1E8] text-[#292A25]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-5 space-y-5">
              <p className="text-[11px] uppercase tracking-[0.26em] text-[#C6A66A] font-medium">
                05 · Verified Stay Information
              </p>
              <h2 className="font-editorial text-4xl sm:text-5xl text-[#101E19] leading-[1.06]">
                Tree Cottage Details & Verified Amenities.
              </h2>
              <p className="text-sm sm:text-base text-[#344536] leading-relaxed">
                Every rate, occupancy note, and amenity listed reflects Sambodhi Retreat’s verified Dhanbad records. Please connect with our reservations team to confirm travel dates or extra bedding requests.
              </p>
            </div>

            <div className="lg:col-span-7 bg-white border border-[#292A25]/12 p-6 sm:p-10">
              <dl className="divide-y divide-[#292A25]/12 text-sm">
                <div className="py-4 grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <dt className="text-xs uppercase tracking-[0.16em] text-[#344536]/80">
                    Starting Price
                  </dt>
                  <dd className="sm:col-span-2 font-medium text-[#101E19] tabular-nums">
                    {room.startingRate}
                    <span className="block text-xs font-normal text-[#344536] mt-0.5">
                      {room.rateNote}
                    </span>
                  </dd>
                </div>

                <div className="py-4 grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <dt className="text-xs uppercase tracking-[0.16em] text-[#344536]/80">
                    Category
                  </dt>
                  <dd className="sm:col-span-2 font-medium text-[#101E19]">
                    Tree Cottages · Elevated Woodland
                  </dd>
                </div>

                <div className="py-4 grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <dt className="text-xs uppercase tracking-[0.16em] text-[#344536]/80">
                    Occupancy
                  </dt>
                  <dd className="sm:col-span-2 font-medium text-[#101E19]">{room.occupancy}</dd>
                </div>

                <div className="py-4 grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <dt className="text-xs uppercase tracking-[0.16em] text-[#344536]/80">
                    Size & Architecture
                  </dt>
                  <dd className="sm:col-span-2 text-[#344536]">
                    {room.architectureNote}. Exact floor area measurements can be confirmed directly with our Dhanbad desk.
                  </dd>
                </div>

                <div className="py-4 grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <dt className="text-xs uppercase tracking-[0.16em] text-[#344536]/80">
                    Confirmed Amenities
                  </dt>
                  <dd className="sm:col-span-2">
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[#101E19]">
                      {room.amenities.map((amenity) => (
                        <li key={amenity} className="flex items-center gap-2">
                          <Check className="w-3.5 h-3.5 text-[#C6A66A] shrink-0" />
                          <span>{amenity}</span>
                        </li>
                      ))}
                    </ul>
                  </dd>
                </div>

                <div className="py-4 grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <dt className="text-xs uppercase tracking-[0.16em] text-[#344536]/80">
                    Policies & Check-In
                  </dt>
                  <dd className="sm:col-span-2 text-[#344536] space-y-1">
                    <p>
                      Standard check-in, check-out, valid government ID verification, and cancellation policies are shared clearly alongside your reservation quote.
                    </p>
                    <Link
                      to="/terms-and-conditions"
                      className="inline-block text-xs uppercase tracking-[0.15em] text-[#101E19] underline underline-offset-4 hover:text-[#C6A66A]"
                    >
                      View Resort Terms & Conditions
                    </Link>
                  </dd>
                </div>

                <div className="py-4 grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <dt className="text-xs uppercase tracking-[0.16em] text-[#344536]/80">
                    Reservations Desk
                  </dt>
                  <dd className="sm:col-span-2 text-[#344536] space-y-1">
                    <p className="text-[#101E19] font-medium">
                      Sambodhi Retreat · Dhanbad Reservations Desk
                    </p>
                    <p>{VERIFIED_CONTACT.dhanbad.address}</p>
                    <p className="tabular-nums">
                      {VERIFIED_CONTACT.dhanbad.phone} · {VERIFIED_CONTACT.dhanbad.email}
                    </p>
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION G — FINAL CTA (DISCOVER YOUR OWN LITTLE ESCAPE.)
         ===================================================================== */}
      <section className="py-24 sm:py-32 bg-[#101E19] text-[#F5F1E8] border-t border-[#C6A66A]/20">
        <div className="max-w-4xl mx-auto px-4 sm:px-8 text-center space-y-7">
          <div className="inline-flex items-center gap-3 text-[11px] uppercase tracking-[0.26em] text-[#C6A66A]">
            <span className="h-[1px] w-8 bg-[#C6A66A]" />
            <span>Tree Cottages · ₹5,000 onwards</span>
            <span className="h-[1px] w-8 bg-[#C6A66A]" />
          </div>

          <h2 className="font-editorial text-4xl sm:text-6xl lg:text-7xl text-[#F5F1E8] leading-[1.05]">
            <WordReveal text="DISCOVER YOUR OWN LITTLE ESCAPE." />
          </h2>

          <EditorialReveal delay={0.14}>
            <div className="pt-3 flex flex-col sm:flex-row items-center justify-center gap-4">
              <MagneticCTA>
                <button
                  type="button"
                  onClick={() => onOpenBooking('Tree Cottages')}
                  className="inline-flex items-center gap-3 px-8 py-4 bg-[#C6A66A] text-[#101E19] text-xs font-semibold uppercase tracking-[0.2em] hover:bg-[#d7ba84] transition-colors cursor-pointer"
                >
                  <span>CHECK TREE COTTAGE AVAILABILITY</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </MagneticCTA>

              <Link
                to="/book"
                className="inline-flex items-center gap-2 px-6 py-4 border border-[#C6A66A]/45 text-[#F5F1E8] text-xs uppercase tracking-[0.18em] hover:border-[#C6A66A] transition-colors"
              >
                <span>Open Direct Booking Form</span>
              </Link>
            </div>
          </EditorialReveal>
        </div>
      </section>
    </div>
  );
}
