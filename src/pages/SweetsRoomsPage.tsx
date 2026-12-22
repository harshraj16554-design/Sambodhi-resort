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
  SWEETS_ROOM_MEDIA,
  SWEETS_VARIANTS,
  SWEETS_VIEWPOINTS,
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

interface SweetsRoomsPageProps {
  onOpenBooking: (preselectedRoom?: string) => void;
}

type GalleryCategory =
  | 'All'
  | 'Room Interiors'
  | 'Beds & Furnishings'
  | 'En-Suite & Detail'
  | 'Resort Surroundings';

interface SweetsGalleryEntry {
  id: string;
  category: Exclude<GalleryCategory, 'All'>;
  eyebrow: string;
  title: string;
  caption: string;
  src: string;
  alt: string;
}

const GALLERY_FILTERS: GalleryCategory[] = [
  'All',
  'Room Interiors',
  'Beds & Furnishings',
  'En-Suite & Detail',
  'Resort Surroundings',
];

const SWEETS_GALLERY_ITEMS: SweetsGalleryEntry[] = [
  {
    id: 'sr-interior-wide',
    category: 'Room Interiors',
    eyebrow: 'Sweets Rooms · Garden Wing Overview',
    title: 'Spacious King Suite & Balcony Doors',
    caption:
      'Open-plan garden-wing room pairing a teakwood king sleeping zone with lounge seating and sunlit garden balcony access.',
    src: SWEETS_ROOM_MEDIA.interior.src,
    alt: SWEETS_ROOM_MEDIA.interior.alt,
  },
  {
    id: 'sr-lounge-nook',
    category: 'Beds & Furnishings',
    eyebrow: 'Family Seating & Tea Corner',
    title: 'Upholstered Lounge & Teakwood Seating',
    caption:
      'Inviting sofa daybed and cushioned armchairs arranged beside full-height garden windows for morning tea and unhurried conversation.',
    src: SWEETS_ROOM_MEDIA.lounge.src,
    alt: SWEETS_ROOM_MEDIA.lounge.alt,
  },
  {
    id: 'sr-bath-sanctuary',
    category: 'En-Suite & Detail',
    eyebrow: 'Modern En-Suite Amenities',
    title: 'Sandstone Vanity & Rain Shower Sanctuary',
    caption:
      'Warm natural sandstone walls, teak cabinetry, illuminated circular mirror, and glass-enclosed walk-in shower.',
    src: SWEETS_ROOM_MEDIA.bath.src,
    alt: SWEETS_ROOM_MEDIA.bath.alt,
  },
  {
    id: 'sr-pool-gardens',
    category: 'Resort Surroundings',
    eyebrow: 'Direct Garden & Pool Access',
    title: 'Palm-Bordered Pool & Landscaped Lawns',
    caption:
      'Sweets Rooms sit steps from Sambodhi Retreat’s landscaped garden pathways and outdoor freeform swimming pool.',
    src: MEDIA_REGISTRY.heroMain.src,
    alt: MEDIA_REGISTRY.heroMain.alt,
  },
  {
    id: 'sr-bit-bits',
    category: 'Resort Surroundings',
    eyebrow: 'Steps From Your Door',
    title: 'Bit & Bits Café & Multi-Cuisine Dining',
    caption:
      'Easy ground-level walk between the garden wing and warm teakwood hospitality at Bit & Bits Café and restaurant.',
    src: MEDIA_REGISTRY.bitBitsCafe.src,
    alt: MEDIA_REGISTRY.bitBitsCafe.alt,
  },
];

export function SweetsRoomsPage({ onOpenBooking }: SweetsRoomsPageProps) {
  const reduceMotion = useReducedMotion();
  const room = useMemo(
    () => ACCOMMODATIONS.find((a) => a.slug === 'sweets-rooms') ?? ACCOMMODATIONS[3],
    []
  );

  // Subtle Hero Parallax
  const { scrollY } = useScroll();
  const heroBgY = useTransform(scrollY, [0, 800], reduceMotion ? ['0%', '0%'] : ['0%', '14%']);
  const heroScale = useTransform(scrollY, [0, 800], reduceMotion ? [1, 1] : [1.02, 1.1]);

  // Lazy-Loaded 3D Tour State
  const [tourOpen, setTourOpen] = useState(false);
  const [activeVariantId, setActiveVariantId] = useState<string>(SWEETS_VARIANTS[0].id);

  // Gallery Filter & Lightbox State
  const [galleryFilter, setGalleryFilter] = useState<GalleryCategory>('All');
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const touchStartXRef = useRef<number | null>(null);

  const filteredGalleryItems = useMemo(
    () =>
      galleryFilter === 'All'
        ? SWEETS_GALLERY_ITEMS
        : SWEETS_GALLERY_ITEMS.filter((item) => item.category === galleryFilter),
    [galleryFilter]
  );

  const activeLightboxItem =
    lightboxIdx !== null ? filteredGalleryItems[lightboxIdx] ?? null : null;

  useEffect(() => {
    if (lightboxIdx === null || filteredGalleryItems.length === 0) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxIdx(null);
      } else if (e.key === 'ArrowRight') {
        setLightboxIdx((i) =>
          i === null ? null : (i + 1) % filteredGalleryItems.length
        );
      } else if (e.key === 'ArrowLeft') {
        setLightboxIdx((i) =>
          i === null
            ? null
            : (i - 1 + filteredGalleryItems.length) % filteredGalleryItems.length
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxIdx, filteredGalleryItems.length]);

  const handleLaunchTour = useCallback((variantId?: string) => {
    if (variantId) setActiveVariantId(variantId);
    setTourOpen(true);
    window.setTimeout(() => {
      document.getElementById('sweets-360-tour')?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }, 60);
  }, []);

  const scrollToIntro = () => {
    document.getElementById('sweets-introduction')?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  };

  return (
    <div className="bg-[#F5F1E8] text-[#292A25] overflow-x-clip">
      {/* =====================================================================
          SECTION A — HERO (CONTEMPORARY COMFORT FOR SHARED MOMENTS)
         ===================================================================== */}
      <section className="relative min-h-[94svh] flex flex-col justify-end pt-28 pb-12 sm:pb-16 overflow-hidden bg-[#101E19] text-[#F5F1E8]">
        <motion.div
          style={reduceMotion ? undefined : { y: heroBgY, scale: heroScale }}
          className="absolute inset-[-3%] w-[106%] h-[108%] pointer-events-none"
        >
          <ResilientImage
            src={SWEETS_ROOM_MEDIA.interior.src}
            alt={SWEETS_ROOM_MEDIA.interior.alt}
            priority
            className="w-full h-full object-cover"
          />
        </motion.div>

        {/* Measured Midnight Forest Scrims */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#101E19] via-[#101E19]/62 to-[#101E19]/55" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#101E19]/88 via-[#101E19]/42 to-transparent" />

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
                  THE SWEETS ROOMS COLLECTION
                </p>
              </div>

              <h1 className="font-editorial text-4xl sm:text-6xl lg:text-7xl text-[#F5F1E8] leading-[1.03] uppercase">
                <LineReveal lines={['COMFORT THAT BRINGS', 'EVERYONE CLOSER.']} />
              </h1>

              <EditorialReveal delay={0.14}>
                <p className="text-base sm:text-lg text-[#D9D0BD] max-w-2xl leading-relaxed">
                  Discover welcoming accommodation designed around comfort and togetherness.
                </p>
              </EditorialReveal>

              <EditorialReveal delay={0.22}>
                <div className="pt-2 flex flex-wrap items-center gap-4">
                  <MagneticCTA>
                    <button
                      type="button"
                      onClick={scrollToIntro}
                      className="inline-flex items-center gap-3 px-7 py-4 bg-[#C6A66A] text-[#101E19] text-xs font-semibold uppercase tracking-[0.2em] hover:bg-[#d7ba84] transition-colors cursor-pointer"
                    >
                      <span>EXPLORE THE ROOMS</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </MagneticCTA>

                  <button
                    type="button"
                    onClick={() => handleLaunchTour()}
                    className="inline-flex items-center gap-2.5 px-6 py-4 border border-[#C6A66A]/55 text-[#F5F1E8] text-xs uppercase tracking-[0.18em] hover:border-[#C6A66A] hover:bg-[#172B22] transition-colors cursor-pointer"
                  >
                    <Orbit className="w-4 h-4 text-[#C6A66A]" />
                    <span>TAKE A 360° ROOM TOUR</span>
                  </button>
                </div>
              </EditorialReveal>
            </div>

            {/* Verified Tariff & Category Readout */}
            <div className="lg:col-span-4">
              <EditorialReveal delay={0.26}>
                <div className="bg-[#172B22]/94 border border-[#C6A66A]/35 p-6 sm:p-7 space-y-4">
                  <div className="flex items-center justify-between border-b border-[#C6A66A]/20 pb-3 text-[11px] uppercase tracking-[0.2em] text-[#C6A66A]">
                    <span>Sweets Rooms</span>
                    <span>Family Comfort</span>
                  </div>

                  <div>
                    <p className="text-[11px] uppercase tracking-[0.18em] text-[#D9D0BD]/75">
                      Tariff Range
                    </p>
                    <p className="font-editorial text-4xl sm:text-5xl text-[#F5F1E8] tabular-nums mt-1">
                      ₹3,500–₹5,000
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[#C6A66A]/20 flex flex-wrap items-center gap-2 text-xs text-[#D9D0BD]">
                    <span>{room.occupancy}</span>
                    <span aria-hidden="true">·</span>
                    <span>Garden-Wing Guest Rooms</span>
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
          SECTION B — INTRODUCTION (EDITORIAL SPLIT-SCREEN)
         ===================================================================== */}
      <section id="sweets-introduction" className="py-20 sm:py-28 bg-[#F5F1E8]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
            <div className="lg:col-span-6 space-y-7">
              <EditorialReveal className="space-y-4">
                <p className="text-[11px] uppercase tracking-[0.26em] text-[#C6A66A] font-medium">
                  01 · Family Comfort in the Garden Wing
                </p>
                <h2 className="font-editorial text-4xl sm:text-5xl lg:text-6xl text-[#101E19] leading-[1.05]">
                  <WordReveal text="SPACE TO RELAX. MOMENTS TO SHARE." />
                </h2>
              </EditorialReveal>

              <EditorialReveal delay={0.1} className="space-y-4 max-w-xl">
                <p className="text-base text-[#344536] leading-relaxed">
                  {room.overview}
                </p>
                <p className="text-sm text-[#344536]/90 leading-relaxed">
                  Thoughtfully proportioned for relaxed family mornings and peaceful evenings alike, each room balances warm natural timber accents, comfortable lounge seating, and effortless ground-level convenience across Sambodhi Retreat.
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
                    src={SWEETS_ROOM_MEDIA.lounge.src}
                    alt={SWEETS_ROOM_MEDIA.lounge.alt}
                    caption={SWEETS_ROOM_MEDIA.lounge.caption}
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
          SECTION C — IMMERSIVE 360° SWEETS ROOMS TOUR (ON-DEMAND 3D MODEL)
         ===================================================================== */}
      <section
        id="sweets-360-tour"
        className="py-20 sm:py-28 bg-[#101E19] text-[#F5F1E8] border-y border-[#C6A66A]/20"
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-7 space-y-3">
              <p className="text-[11px] uppercase tracking-[0.26em] text-[#C6A66A]">
                02 · Photographic 360° Room Viewer
              </p>
              <h2 className="font-editorial text-4xl sm:text-5xl lg:text-6xl text-[#F5F1E8] leading-[1.06]">
                Explore the Sweets Rooms.
              </h2>
            </div>
            <div className="lg:col-span-5">
              <p className="text-sm sm:text-base text-[#D9D0BD] leading-relaxed">
                Browse genuine Garden-Wing Sweets Rooms photographs—spanning the king bedroom, family lounge alcove, and sandstone en-suite bathroom—with built-in support for real 2:1 equirectangular 360° panoramas.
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
                  Room Photography & 360° Panorama Slots
                </h3>

                <p className="text-sm text-[#D9D0BD]/90 leading-relaxed max-w-xl">
                  Inspect crisp room details across sleeping, lounge, and en-suite bath photographs—or load any verified 2:1 equirectangular Sweet Rooms panorama for smooth drag-to-explore ceiling-to-floor viewing.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs text-[#D9D0BD]">
                  {SWEETS_VIEWPOINTS.map((vp, idx) => (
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
                    <span>Launch Room & 360° Viewer</span>
                  </button>
                  <span className="text-xs text-[#D9D0BD]/75">
                    Supports smooth mouse drag, touch swipe, zoom & fullscreen
                  </span>
                </div>
              </div>

              <div className="lg:col-span-5">
                <div className="relative aspect-[4/3] overflow-hidden border border-[#C6A66A]/35 bg-[#101E19]">
                  <ResilientImage
                    src={SWEETS_ROOM_MEDIA.interior.src}
                    alt={SWEETS_ROOM_MEDIA.interior.alt}
                    className="w-full h-full object-cover opacity-90"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#101E19] via-transparent to-transparent" />
                  <div className="absolute bottom-4 left-4 right-4">
                    <p className="text-[10px] uppercase tracking-[0.2em] text-[#C6A66A]">
                      Sweets Rooms · Garden Wing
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
                    Opening Sweets Rooms Viewer...
                  </p>
                </div>
              }
            >
              <LazyUniversalRoomTour
                initialCategorySlug="sweets-rooms"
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
          SECTION D — EXPLORE AVAILABLE SWEETS ROOMS CONFIGURATIONS
         ===================================================================== */}
      <section id="sweets-variants" className="py-20 sm:py-28 bg-[#D9D0BD]/35 text-[#292A25]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end border-b border-[#292A25]/15 pb-8">
            <div className="lg:col-span-7 space-y-3">
              <p className="text-[11px] uppercase tracking-[0.26em] text-[#C6A66A] font-medium">
                03 · Sweets Rooms Setup Selector
              </p>
              <h2 className="font-editorial text-4xl sm:text-5xl text-[#101E19] leading-[1.06]">
                One Family-Comfort Tier, Two Flexible Setups.
              </h2>
            </div>
            <div className="lg:col-span-5">
              <p className="text-sm text-[#344536] leading-relaxed">
                All Sweets Rooms share our Garden-Wing architectural specification priced between ₹3,500–₹5,000 for 2–3 guests depending on occupancy and travel dates. Compare both stay configurations below and preview each inside the room tour.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {SWEETS_VARIANTS.map((variant, idx) => {
              const isSelected = activeVariantId === variant.id;
              const previewMedia =
                idx === 0 ? SWEETS_ROOM_MEDIA.interior : SWEETS_ROOM_MEDIA.lounge;
              const detailCopy =
                idx === 0
                  ? 'Ideal for couples or pairs seeking generous sleeping quarters with an open lounge seating corner and direct balcony light.'
                  : 'Configured for small families or celebration guests up to 3 guests, pairing the king bed sanctuary with full lounge seating comfort.';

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
                          Sweets Rooms · Garden Wing
                        </span>
                        <span className="font-editorial text-2xl tabular-nums">
                          ₹3,500–₹5,000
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
                      onClick={() => onOpenBooking(`Sweets Rooms (${variant.label})`)}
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
          SECTION E — LUXURY ACCOMMODATION GALLERY (WITH CATEGORY FILTERS)
         ===================================================================== */}
      <section id="sweets-gallery" className="py-20 sm:py-28 bg-[#172B22] text-[#F5F1E8]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-[#C6A66A]/20 pb-8">
            <div className="space-y-3">
              <p className="text-[11px] uppercase tracking-[0.26em] text-[#C6A66A]">
                04 · Sweets Rooms Gallery
              </p>
              <h2 className="font-editorial text-4xl sm:text-5xl text-[#F5F1E8] leading-[1.06]">
                Warm Interiors, Furnishings & Garden Proximity.
              </h2>
            </div>

            {/* Category Filter Tabs */}
            <div className="flex flex-wrap gap-2">
              {GALLERY_FILTERS.map((cat) => {
                const active = galleryFilter === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      setGalleryFilter(cat);
                      setLightboxIdx(null);
                    }}
                    className={`px-3.5 py-2 text-[10px] uppercase tracking-[0.16em] border transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-[#C6A66A] text-[#101E19] border-[#C6A66A] font-semibold'
                        : 'bg-[#101E19] text-[#D9D0BD] border-[#C6A66A]/25 hover:border-[#C6A66A]/70'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Responsive Editorial Gallery Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredGalleryItems.map((item, idx) => (
              <div
                key={item.id}
                className={`bg-[#101E19] border border-[#C6A66A]/25 flex flex-col justify-between overflow-hidden ${
                  idx === 0 && filteredGalleryItems.length >= 4 ? 'md:col-span-2' : ''
                }`}
              >
                <button
                  type="button"
                  onClick={() => setLightboxIdx(idx)}
                  className={`group relative w-full overflow-hidden text-left cursor-pointer ${
                    idx === 0 && filteredGalleryItems.length >= 4
                      ? 'aspect-[16/9]'
                      : 'aspect-[4/3]'
                  }`}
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
            if (Math.abs(deltaX) > 45 && filteredGalleryItems.length > 0) {
              setLightboxIdx((i) => {
                if (i === null) return null;
                return deltaX < 0
                  ? (i + 1) % filteredGalleryItems.length
                  : (i - 1 + filteredGalleryItems.length) % filteredGalleryItems.length;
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
              {filteredGalleryItems.length > 1 && (
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIdx((i) =>
                        i === null
                          ? null
                          : (i - 1 + filteredGalleryItems.length) % filteredGalleryItems.length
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
                        i === null ? null : (i + 1) % filteredGalleryItems.length
                      )
                    }
                    aria-label="Next image"
                    className="w-9 h-9 border border-[#C6A66A]/40 inline-flex items-center justify-center text-[#F5F1E8] hover:border-[#C6A66A] cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          SECTION F — VERIFIED ROOM DETAILS
         ===================================================================== */}
      <section id="sweets-details" className="py-20 sm:py-28 bg-[#F5F1E8] text-[#292A25]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-5 space-y-5">
              <p className="text-[11px] uppercase tracking-[0.26em] text-[#C6A66A] font-medium">
                05 · Verified Room Information
              </p>
              <h2 className="font-editorial text-4xl sm:text-5xl text-[#101E19] leading-[1.06]">
                Sweets Rooms Specifications & Stay Details.
              </h2>
              <p className="text-sm sm:text-base text-[#344536] leading-relaxed">
                Every rate, occupancy guideline, and amenity listed here matches Sambodhi Retreat’s verified Dhanbad stay records. Connect with our reservations team to confirm exact travel dates, celebration room blocks, or family bedding preferences.
              </p>
            </div>

            <div className="lg:col-span-7 bg-white border border-[#292A25]/12 p-6 sm:p-10">
              <dl className="divide-y divide-[#292A25]/12 text-sm">
                <div className="py-4 grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <dt className="text-xs uppercase tracking-[0.16em] text-[#344536]/80">
                    Price Range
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
                    Sweets Rooms · Family Comfort
                  </dd>
                </div>

                <div className="py-4 grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <dt className="text-xs uppercase tracking-[0.16em] text-[#344536]/80">
                    Occupancy
                  </dt>
                  <dd className="sm:col-span-2 font-medium text-[#101E19]">
                    {room.occupancy}
                    <span className="block text-xs font-normal text-[#344536] mt-0.5">
                      Additional guest arrangements or adjoining celebration rooms can be coordinated directly with our front desk.
                    </span>
                  </dd>
                </div>

                <div className="py-4 grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <dt className="text-xs uppercase tracking-[0.16em] text-[#344536]/80">
                    Room Size & Layout
                  </dt>
                  <dd className="sm:col-span-2 text-[#344536]">
                    {room.architectureNote} with generous sleeping & lounge proportions. Exact square-footage figures can be confirmed by the Dhanbad reservations desk.
                  </dd>
                </div>

                <div className="py-4 grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <dt className="text-xs uppercase tracking-[0.16em] text-[#344536]/80">
                    Bed Configuration
                  </dt>
                  <dd className="sm:col-span-2 text-[#344536]">
                    Spacious sleeping platform paired with cushioned lounge seating; preferred bedding setups are confirmed upon enquiry.
                  </dd>
                </div>

                <div className="py-4 grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <dt className="text-xs uppercase tracking-[0.16em] text-[#344536]/80">
                    Verified Amenities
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
                      Standard check-in, check-out, guest identification, and seasonal cancellation policies are issued clearly with your booking confirmation.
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
                    Booking Details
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
          SECTION G — BOOKING CTA
         ===================================================================== */}
      <section className="py-24 sm:py-32 bg-[#101E19] text-[#F5F1E8] border-t border-[#C6A66A]/20">
        <div className="max-w-4xl mx-auto px-4 sm:px-8 text-center space-y-6">
          <div className="inline-flex items-center gap-3 text-[11px] uppercase tracking-[0.26em] text-[#C6A66A]">
            <span className="h-[1px] w-8 bg-[#C6A66A]" />
            <span>Sweets Rooms · ₹3,500–₹5,000</span>
            <span className="h-[1px] w-8 bg-[#C6A66A]" />
          </div>

          <h2 className="font-editorial text-4xl sm:text-6xl lg:text-7xl text-[#F5F1E8] leading-[1.05]">
            <WordReveal text="MAKE ROOM FOR YOUR NEXT GETAWAY." />
          </h2>

          <EditorialReveal delay={0.1}>
            <p className="text-sm sm:text-base text-[#D9D0BD] max-w-xl mx-auto leading-relaxed">
              Find the accommodation that makes your stay comfortable.
            </p>
          </EditorialReveal>

          <EditorialReveal delay={0.18}>
            <div className="pt-3 flex flex-col sm:flex-row items-center justify-center gap-4">
              <MagneticCTA>
                <button
                  type="button"
                  onClick={() => onOpenBooking('Sweets Rooms')}
                  className="inline-flex items-center gap-3 px-8 py-4 bg-[#C6A66A] text-[#101E19] text-xs font-semibold uppercase tracking-[0.2em] hover:bg-[#d7ba84] transition-colors cursor-pointer"
                >
                  <span>CHECK ROOM AVAILABILITY</span>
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
