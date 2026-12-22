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
  Droplets,
  Expand,
  Orbit,
  Trees,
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
  GOL_BUILDING_MEDIA,
  GOL_VARIANTS,
  GOL_VIEWPOINTS,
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

interface GolBuildingPageProps {
  onOpenBooking: (preselectedRoom?: string) => void;
}

type VariantFilter = 'all' | 'with-dip-pool' | 'without-dip-pool';

interface GolGalleryEntry {
  id: string;
  eyebrow: string;
  title: string;
  caption: string;
  src: string;
  alt: string;
}

const GOL_GALLERY_ITEMS: GolGalleryEntry[] = [
  {
    id: 'gol-ext',
    eyebrow: 'Exterior Shell Architecture',
    title: 'Curved Igloo-Inspired Form & Terrace',
    caption:
      'Signature rounded shell geometry engineered to diffuse solar heat naturally while offering quiet courtyard privacy.',
    src: GOL_BUILDING_MEDIA.exterior.src,
    alt: GOL_BUILDING_MEDIA.exterior.alt,
  },
  {
    id: 'gol-int',
    eyebrow: 'Domed Interior Sanctuary',
    title: 'Vaulted Shell Ceiling & Arched Glazing',
    caption:
      'Concave plaster sleeping alcove, subtle architectural cove light, and wide arched doors opening onto palm courtyard views.',
    src: GOL_BUILDING_MEDIA.interior.src,
    alt: GOL_BUILDING_MEDIA.interior.alt,
  },
  {
    id: 'gol-pool',
    eyebrow: 'Select Dip Pool Units',
    title: 'Private Plunge Dip Pool & Stone Patio',
    caption:
      'Select Gol Building residences step directly onto a stone-rimmed splash dip pool and shaded lounge seating.',
    src: GOL_BUILDING_MEDIA.dipPool.src,
    alt: GOL_BUILDING_MEDIA.dipPool.alt,
  },
  {
    id: 'gol-main-pool',
    eyebrow: 'Shared Resort Grounds',
    title: 'Main Swimming Pool & Palm Lawns',
    caption:
      'All Gol Building guests enjoy direct access to Sambodhi Retreat’s main freeform resort swimming pool and greens.',
    src: MEDIA_REGISTRY.heroMain.src,
    alt: MEDIA_REGISTRY.heroMain.alt,
  },
];

export function GolBuildingPage({ onOpenBooking }: GolBuildingPageProps) {
  const reduceMotion = useReducedMotion();
  const room = useMemo(
    () => ACCOMMODATIONS.find((a) => a.slug === 'gol-building') ?? ACCOMMODATIONS[2],
    []
  );

  // Subtle Hero Parallax
  const { scrollY } = useScroll();
  const heroBgY = useTransform(scrollY, [0, 800], reduceMotion ? ['0%', '0%'] : ['0%', '14%']);
  const heroScale = useTransform(scrollY, [0, 800], reduceMotion ? [1, 1] : [1.02, 1.1]);

  // Lazy-Loaded 3D Tour & Variant Inventory Filter State
  const [tourOpen, setTourOpen] = useState(false);
  const [activeVariantId, setActiveVariantId] = useState<string>(GOL_VARIANTS[0].id);
  const [variantFilter, setVariantFilter] = useState<VariantFilter>('all');

  // Lightbox State
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const touchStartXRef = useRef<number | null>(null);

  const filteredVariants = useMemo(() => {
    if (variantFilter === 'with-dip-pool') {
      return GOL_VARIANTS.filter((v) => v.hasDipPool);
    }
    if (variantFilter === 'without-dip-pool') {
      return GOL_VARIANTS.filter((v) => !v.hasDipPool);
    }
    return GOL_VARIANTS;
  }, [variantFilter]);

  const activeLightboxItem =
    lightboxIdx !== null ? GOL_GALLERY_ITEMS[lightboxIdx] ?? null : null;

  useEffect(() => {
    if (lightboxIdx === null || GOL_GALLERY_ITEMS.length === 0) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxIdx(null);
      } else if (e.key === 'ArrowRight') {
        setLightboxIdx((i) =>
          i === null ? null : (i + 1) % GOL_GALLERY_ITEMS.length
        );
      } else if (e.key === 'ArrowLeft') {
        setLightboxIdx((i) =>
          i === null
            ? null
            : (i - 1 + GOL_GALLERY_ITEMS.length) % GOL_GALLERY_ITEMS.length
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
      document.getElementById('gol-360-tour')?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }, 60);
  }, []);

  const scrollToDiscover = () => {
    document.getElementById('gol-discover')?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  };

  return (
    <div className="bg-[#F5F1E8] text-[#292A25] overflow-x-clip">
      {/* =====================================================================
          SECTION A — ARCHITECTURAL HERO (DESIGNED TO STAND APART.)
         ===================================================================== */}
      <section className="relative min-h-[94svh] flex flex-col justify-end pt-28 pb-12 sm:pb-16 overflow-hidden bg-[#101E19] text-[#F5F1E8]">
        <motion.div
          style={reduceMotion ? undefined : { y: heroBgY, scale: heroScale }}
          className="absolute inset-[-3%] w-[106%] h-[108%] pointer-events-none"
        >
          <ResilientImage
            src={GOL_BUILDING_MEDIA.exterior.src}
            alt={GOL_BUILDING_MEDIA.exterior.alt}
            priority
            className="w-full h-full object-cover"
          />
        </motion.div>

        {/* Measured Contrast Scrims */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#101E19] via-[#101E19]/64 to-[#101E19]/56" />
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
                  THE GOL BUILDING COLLECTION
                </p>
              </div>

              <h1 className="font-editorial text-4xl sm:text-6xl lg:text-7xl text-[#F5F1E8] leading-[1.03] uppercase">
                <LineReveal lines={['DESIGNED TO', 'STAND APART.']} />
              </h1>

              <EditorialReveal delay={0.14}>
                <p className="text-base sm:text-lg text-[#D9D0BD] max-w-2xl leading-relaxed">
                  Discover contemporary accommodation with distinctive architectural character.
                </p>
              </EditorialReveal>

              <EditorialReveal delay={0.22}>
                <div className="pt-2 flex flex-wrap items-center gap-4">
                  <MagneticCTA>
                    <button
                      type="button"
                      onClick={scrollToDiscover}
                      className="inline-flex items-center gap-3 px-7 py-4 bg-[#C6A66A] text-[#101E19] text-xs font-semibold uppercase tracking-[0.2em] hover:bg-[#d7ba84] transition-colors cursor-pointer"
                    >
                      <span>EXPLORE GOL BUILDING</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </MagneticCTA>

                  <button
                    type="button"
                    onClick={() => handleLaunchTour()}
                    className="inline-flex items-center gap-2.5 px-6 py-4 border border-[#C6A66A]/55 text-[#F5F1E8] text-xs uppercase tracking-[0.18em] hover:border-[#C6A66A] hover:bg-[#172B22] transition-colors cursor-pointer"
                  >
                    <Orbit className="w-4 h-4 text-[#C6A66A]" />
                    <span>TAKE A 360° TOUR</span>
                  </button>
                </div>
              </EditorialReveal>
            </div>

            {/* Verified Tariff & Shell Architectural Readout */}
            <div className="lg:col-span-4">
              <EditorialReveal delay={0.26}>
                <div className="bg-[#172B22]/94 border border-[#C6A66A]/35 p-6 sm:p-7 space-y-4">
                  <div className="flex items-center justify-between border-b border-[#C6A66A]/20 pb-3 text-[11px] uppercase tracking-[0.2em] text-[#C6A66A]">
                    <span>Gol Building</span>
                    <span>Select Dip Pools</span>
                  </div>

                  <div>
                    <p className="text-[11px] uppercase tracking-[0.18em] text-[#D9D0BD]/75">
                      Starting Tariff
                    </p>
                    <p className="font-editorial text-4xl sm:text-5xl text-[#F5F1E8] tabular-nums mt-1">
                      ₹4,500 onwards
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[#C6A66A]/20 flex flex-wrap items-center gap-2 text-xs text-[#D9D0BD]">
                    <span>{room.occupancy}</span>
                    <span aria-hidden="true">·</span>
                    <span>Domed Thermal Shell</span>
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
          SECTION B — DISCOVER GOL BUILDING (ARCHITECTURAL COMPOSITION)
         ===================================================================== */}
      <section id="gol-discover" className="py-20 sm:py-28 bg-[#F5F1E8]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
            <div className="lg:col-span-6 space-y-7">
              <EditorialReveal className="space-y-4">
                <p className="text-[11px] uppercase tracking-[0.26em] text-[#C6A66A] font-medium">
                  01 · Shell Architecture & Passive Comfort
                </p>
                <h2 className="font-editorial text-4xl sm:text-5xl lg:text-6xl text-[#101E19] leading-[1.05]">
                  <WordReveal text="ARCHITECTURE WITH ITS OWN CHARACTER." />
                </h2>
              </EditorialReveal>

              <EditorialReveal delay={0.1} className="space-y-4 max-w-xl">
                <p className="text-base text-[#344536] leading-relaxed">
                  {room.overview}
                </p>
                <p className="text-sm text-[#344536]/90 leading-relaxed">
                  Engineered for natural thermal coolness and quiet acoustic shelter away from resort thoroughfares, these curved residences pair cool vaulted stone-and-plaster interiors with palm-bordered stone sit-outs and select private plunge dip pools.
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

            {/* Dual Geometric Architectural Frames (Interior + Exterior Shell) */}
            <div className="lg:col-span-6 space-y-6">
              <ClipRevealFrame className="border border-[#292A25]/15 bg-[#D9D0BD]">
                <ParallaxFrame className="aspect-[16/10]">
                  <ResilientImage
                    src={GOL_BUILDING_MEDIA.interior.src}
                    alt={GOL_BUILDING_MEDIA.interior.alt}
                    caption={GOL_BUILDING_MEDIA.interior.caption}
                    showCaption
                    className="w-full h-full object-cover"
                  />
                </ParallaxFrame>
              </ClipRevealFrame>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 items-stretch">
                <div className="border border-[#292A25]/15 bg-white p-6 flex flex-col justify-between space-y-3">
                  <p className="text-[10px] uppercase tracking-[0.22em] text-[#C6A66A]">
                    Architectural Principle
                  </p>
                  <p className="font-editorial text-2xl text-[#101E19] leading-snug">
                    Curved Thermal Shell Geometry
                  </p>
                  <p className="text-xs text-[#344536] leading-relaxed">
                    {room.architectureNote}. Naturally keeps interior temperatures comfortable throughout changing seasons.
                  </p>
                </div>

                <ClipRevealFrame className="border border-[#292A25]/15 bg-[#D9D0BD]">
                  <div className="aspect-[4/3] h-full">
                    <ResilientImage
                      src={GOL_BUILDING_MEDIA.dipPool.src}
                      alt={GOL_BUILDING_MEDIA.dipPool.alt}
                      className="w-full h-full object-cover"
                    />
                  </div>
                </ClipRevealFrame>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION C — IMMERSIVE GOL BUILDING 360° ROOM TOUR
         ===================================================================== */}
      <section
        id="gol-360-tour"
        className="py-20 sm:py-28 bg-[#101E19] text-[#F5F1E8] border-y border-[#C6A66A]/20"
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-7 space-y-3">
              <p className="text-[11px] uppercase tracking-[0.26em] text-[#C6A66A]">
                02 · Photographic Shell & Dip-Pool Viewer
              </p>
              <h2 className="font-editorial text-4xl sm:text-5xl lg:text-6xl text-[#F5F1E8] leading-[1.06]">
                Explore the Curved Shell & Select Dip Pool.
              </h2>
            </div>
            <div className="lg:col-span-5">
              <p className="text-sm sm:text-base text-[#D9D0BD] leading-relaxed">
                Switch effortlessly between our Select Private Dip Pool Suite and Standard Thermal-Shell Suite photographs—clearly showing private dip pool access versus palm courtyard seating—with smooth 2D 360° × 180° support for 2:1 captures.
              </p>
            </div>
          </div>

          {!tourOpen ? (
            <div className="bg-[#172B22] border border-[#C6A66A]/35 p-6 sm:p-10 lg:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-7 space-y-6">
                <div className="inline-flex items-center gap-2.5 text-[11px] uppercase tracking-[0.22em] text-[#C6A66A]">
                  <Compass className="w-4 h-4" />
                  <span>Verified Photographic Room Viewer · Ready to Launch</span>
                </div>

                <h3 className="font-editorial text-3xl sm:text-4xl text-[#F5F1E8]">
                  Domed Interior, Dip-Pool Courtyard & 360° Upload Slots
                </h3>

                <p className="text-sm text-[#D9D0BD]/90 leading-relaxed max-w-xl">
                  Browse real photographs of the curved thermal-shell bedroom, exterior shell silhouette, and select splash dip pool courtyard—or load any 2:1 equirectangular capture to drag around all 360° seamlessly.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs text-[#D9D0BD]">
                  {GOL_VIEWPOINTS.map((vp, idx) => (
                    <div
                      key={vp.id}
                      className="px-3.5 py-2.5 bg-[#101E19] border border-[#C6A66A]/20 flex items-center justify-between gap-2"
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="text-[#C6A66A] tabular-nums">0{idx + 1}</span>
                        <span>{vp.label}</span>
                      </div>
                      {vp.dipPoolOnly && (
                        <span className="text-[9px] uppercase tracking-[0.14em] text-[#C6A66A]">
                          Select Pool
                        </span>
                      )}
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
                    <span>Launch Gol Building Viewer</span>
                  </button>
                  <span className="text-xs text-[#D9D0BD]/75">
                    Mouse drag, touch swipe, zoom & fullscreen
                  </span>
                </div>
              </div>

              <div className="lg:col-span-5">
                <div className="relative aspect-[4/3] overflow-hidden border border-[#C6A66A]/35 bg-[#101E19]">
                  <ResilientImage
                    src={GOL_BUILDING_MEDIA.interior.src}
                    alt={GOL_BUILDING_MEDIA.interior.alt}
                    className="w-full h-full object-cover opacity-90"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#101E19] via-transparent to-transparent" />
                  <div className="absolute bottom-4 left-4 right-4">
                    <p className="text-[10px] uppercase tracking-[0.2em] text-[#C6A66A]">
                      Gol Building · Select Dip Pools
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
                    Opening Gol Building Viewer...
                  </p>
                </div>
              }
            >
              <LazyUniversalRoomTour
                initialCategorySlug="gol-building"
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
          SECTION D — EXPLORE GOL BUILDING ROOM VARIANTS (WITH DIP POOL FILTER)
         ===================================================================== */}
      <section id="gol-variants" className="py-20 sm:py-28 bg-[#D9D0BD]/35 text-[#292A25]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-[#292A25]/15 pb-8">
            <div className="space-y-3">
              <p className="text-[11px] uppercase tracking-[0.26em] text-[#C6A66A] font-medium">
                03 · Verified Gol Building Configurations
              </p>
              <h2 className="font-editorial text-4xl sm:text-5xl text-[#101E19] leading-[1.06]">
                Compare Dip-Pool & Standard Shell Suites.
              </h2>
            </div>

            {/* Verified Inventory Dip-Pool Filter */}
            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: 'all', label: 'All Rooms' },
                  { id: 'with-dip-pool', label: 'Rooms with Dip Pools' },
                  { id: 'without-dip-pool', label: 'Rooms without Dip Pools' },
                ] as { id: VariantFilter; label: string }[]
              ).map((tab) => {
                const active = variantFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setVariantFilter(tab.id)}
                    className={`px-4 py-2.5 text-[10px] uppercase tracking-[0.16em] border transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-[#101E19] text-[#F5F1E8] border-[#101E19] font-semibold'
                        : 'bg-white text-[#344536] border-[#292A25]/20 hover:border-[#101E19]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div
            className={`grid grid-cols-1 ${
              filteredVariants.length > 1 ? 'md:grid-cols-2' : 'max-w-3xl'
            } gap-8`}
          >
            {filteredVariants.map((variant) => {
              const isSelected = activeVariantId === variant.id;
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
                    <div className="relative aspect-[16/10] overflow-hidden bg-[#172B22]">
                      <ResilientImage
                        src={variant.previewImageSrc ?? GOL_BUILDING_MEDIA.interior.src}
                        alt={variant.previewImageAlt}
                        className="w-full h-full object-cover"
                      />
                      <span
                        className={`absolute top-4 left-4 inline-flex items-center gap-1.5 px-3 py-1.5 text-[10px] uppercase tracking-[0.16em] font-semibold ${
                          variant.hasDipPool
                            ? 'bg-[#C6A66A] text-[#101E19]'
                            : 'bg-[#101E19]/92 text-[#D9D0BD] border border-[#C6A66A]/35'
                        }`}
                      >
                        {variant.hasDipPool ? (
                          <Droplets className="w-3.5 h-3.5" />
                        ) : (
                          <Trees className="w-3.5 h-3.5" />
                        )}
                        <span>{variant.shortTag}</span>
                      </span>
                    </div>

                    <div className="p-6 sm:p-8 space-y-4">
                      <div className="flex items-baseline justify-between gap-4 border-b border-current/15 pb-3">
                        <span className="text-[10px] uppercase tracking-[0.22em] text-[#C6A66A]">
                          Gol Building · {variant.hasDipPool ? 'Dip Pool Tier' : 'Standard Tier'}
                        </span>
                        <span className="font-editorial text-2xl tabular-nums">
                          {variant.priceLabel}
                        </span>
                      </div>

                      <h3 className="font-editorial text-3xl sm:text-4xl">{variant.label}</h3>

                      <p
                        className={`text-sm leading-relaxed ${
                          isSelected ? 'text-[#D9D0BD]' : 'text-[#344536]'
                        }`}
                      >
                        {variant.description}
                      </p>

                      <ul className="space-y-2 pt-1">
                        {variant.highlights.map((item) => (
                          <li
                            key={item}
                            className={`flex items-start gap-2 text-xs ${
                              isSelected ? 'text-[#D9D0BD]/90' : 'text-[#344536]'
                            }`}
                          >
                            <Check className="w-3.5 h-3.5 text-[#C6A66A] shrink-0 mt-0.5" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>

                      <div
                        className={`text-xs flex items-center gap-2 pt-2 border-t border-current/10 ${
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
                      onClick={() => onOpenBooking(`Gol Building — ${variant.label}`)}
                      className={`flex-1 min-w-[160px] py-3 px-4 border text-[11px] font-medium uppercase tracking-[0.16em] cursor-pointer transition-colors ${
                        isSelected
                          ? 'border-[#C6A66A]/55 text-[#F5F1E8] hover:border-[#C6A66A]'
                          : 'border-[#101E19]/35 text-[#101E19] hover:border-[#101E19]'
                      }`}
                    >
                      Request This Unit
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION E — ARCHITECTURE & INTERIOR GALLERY
         ===================================================================== */}
      <section id="gol-gallery" className="py-20 sm:py-28 bg-[#172B22] text-[#F5F1E8]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#C6A66A]/20 pb-8">
            <div className="space-y-3">
              <p className="text-[11px] uppercase tracking-[0.26em] text-[#C6A66A]">
                04 · Architecture & Interior Gallery
              </p>
              <h2 className="font-editorial text-4xl sm:text-5xl text-[#F5F1E8] leading-[1.06]">
                Rounded Shell Geometry, Interiors & Plunge Terraces.
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-[#D9D0BD]/85 max-w-md leading-relaxed">
              Select any frame to expand into the architectural lightbox with keyboard navigation and mobile swipe support.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {GOL_GALLERY_ITEMS.map((item, idx) => (
              <div
                key={item.id}
                className="bg-[#101E19] border border-[#C6A66A]/25 flex flex-col justify-between overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setLightboxIdx(idx)}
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
            ))}
          </div>
        </div>
      </section>

      {/* Lightbox Modal */}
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
            if (Math.abs(deltaX) > 45 && GOL_GALLERY_ITEMS.length > 0) {
              setLightboxIdx((i) => {
                if (i === null) return null;
                return deltaX < 0
                  ? (i + 1) % GOL_GALLERY_ITEMS.length
                  : (i - 1 + GOL_GALLERY_ITEMS.length) % GOL_GALLERY_ITEMS.length;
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
                        : (i - 1 + GOL_GALLERY_ITEMS.length) % GOL_GALLERY_ITEMS.length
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
                      i === null ? null : (i + 1) % GOL_GALLERY_ITEMS.length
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
          SECTION F — VERIFIED ROOM DETAILS & BOOKING CTA
         ===================================================================== */}
      <section id="gol-details" className="py-20 sm:py-28 bg-[#F5F1E8] text-[#292A25]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-5 space-y-6">
              <p className="text-[11px] uppercase tracking-[0.26em] text-[#C6A66A] font-medium">
                05 · Verified Stay Details
              </p>
              <h2 className="font-editorial text-4xl sm:text-5xl text-[#101E19] leading-[1.06]">
                Gol Building Specifications & Dip-Pool Policy.
              </h2>
              <p className="text-sm sm:text-base text-[#344536] leading-relaxed">
                Private plunge dip pools are available exclusively in select Gol Building units and are subject to unit availability at the time of booking. All verified rates, occupancy terms, and amenities are confirmed directly by our Dhanbad desk.
              </p>

              <div className="pt-2 flex flex-wrap gap-3">
                <MagneticCTA>
                  <button
                    type="button"
                    onClick={() => onOpenBooking('Gol Building')}
                    className="inline-flex items-center gap-3 px-7 py-4 bg-[#101E19] text-[#F5F1E8] text-xs font-semibold uppercase tracking-[0.2em] hover:bg-[#172B22] transition-colors cursor-pointer"
                  >
                    <span>CHECK GOL BUILDING AVAILABILITY</span>
                    <ArrowRight className="w-4 h-4 text-[#C6A66A]" />
                  </button>
                </MagneticCTA>

                <Link
                  to="/book"
                  className="inline-flex items-center gap-2 px-6 py-4 border border-[#101E19]/30 text-[#101E19] text-xs uppercase tracking-[0.18em] hover:border-[#101E19] transition-colors"
                >
                  <span>Direct Enquiry Form</span>
                </Link>
              </div>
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
                    Dip-Pool Availability
                  </dt>
                  <dd className="sm:col-span-2 text-[#101E19] font-medium">
                    Select Private Splash Dip Pool Units (subject to unit availability upon booking)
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
                    Room Size & Shell Note
                  </dt>
                  <dd className="sm:col-span-2 text-[#344536]">
                    {room.architectureNote}. Exact floor area measurements can be confirmed directly with the Dhanbad front desk.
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
                      Standard check-in, check-out, identification, and seasonal cancellation terms are issued clearly alongside your reservation confirmation.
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
    </div>
  );
}
