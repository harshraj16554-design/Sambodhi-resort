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
  Camera,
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
import { MEDIA_REGISTRY, type MediaAsset } from '../data/mediaRegistry';
import { ACCOMMODATIONS, VERIFIED_CONTACT } from '../data/resortData';
import { ResilientImage } from '../components/ResilientImage';
import {
  SUITE_VARIANTS,
  SUITE_VIEWPOINTS,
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

interface HoneymoonCottagePageProps {
  onOpenBooking: (preselectedRoom?: string) => void;
}

interface CottageGalleryEntry {
  id: string;
  title: string;
  eyebrow: string;
  caption: string;
  media?: MediaAsset;
  uploadPrompt?: string;
}

const COTTAGE_GALLERY_ITEMS: CottageGalleryEntry[] = [
  {
    id: 'hc-suite-main',
    eyebrow: 'Pinewood Suite · Interior',
    title: 'Vaulted Pinewood Sanctuary & King Bed',
    caption:
      'Steeply pitched pyramid pine ceiling, natural timber panelling, and garden-facing glazing.',
    media: MEDIA_REGISTRY.honeymoonCottage,
  },
  {
    id: 'hc-grounds-pool',
    eyebrow: 'Resort Setting · Dhanbad',
    title: 'Palm-Bordered Pool Courtyard & Walkways',
    caption:
      'Quiet garden walkways leading from cluster cottages toward the outdoor swimming pool.',
    media: MEDIA_REGISTRY.heroMain,
  },
  {
    id: 'hc-patio-slot',
    eyebrow: 'Garden Patio · Upload-Ready Slot',
    title: 'Private Garden-Facing Patio',
    caption:
      'Dedicated patio photograph pending upload — slot reserved inside the Honeymoon Cottage room viewer.',
    uploadPrompt:
      'Authentic Honeymoon Cottage patio twilight photography can be slotted here without substituting another category.',
  },
  {
    id: 'hc-bath-slot',
    eyebrow: 'En-Suite Sanctuary · Upload-Ready Slot',
    title: 'Contemporary Bath Sanctuary',
    caption:
      'Dedicated bathroom photography pending upload — verified with hot & cold water and modern bath amenities.',
    uploadPrompt:
      'Authentic en-suite bath photography is intentionally reserved for verified property assets.',
  },
];

export function HoneymoonCottagePage({ onOpenBooking }: HoneymoonCottagePageProps) {
  const reduceMotion = useReducedMotion();
  const room = useMemo(
    () =>
      ACCOMMODATIONS.find((a) => a.slug === 'honeymoon-cottage') ?? ACCOMMODATIONS[1],
    []
  );

  // Subtle Hero Parallax
  const { scrollY } = useScroll();
  const heroBgY = useTransform(scrollY, [0, 800], reduceMotion ? ['0%', '0%'] : ['0%', '14%']);
  const heroScale = useTransform(scrollY, [0, 800], reduceMotion ? [1, 1] : [1.02, 1.1]);

  // Lazy-Loaded 3D Suite Tour State
  const [tourOpen, setTourOpen] = useState(false);
  const [activeVariantId, setActiveVariantId] = useState<string>(SUITE_VARIANTS[0].id);

  // Lightbox State
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const touchStartXRef = useRef<number | null>(null);

  const lightboxPhotoItems = useMemo(
    () => COTTAGE_GALLERY_ITEMS.filter((item) => Boolean(item.media)),
    []
  );

  const activeLightboxItem =
    lightboxIdx !== null ? lightboxPhotoItems[lightboxIdx] ?? null : null;

  useEffect(() => {
    if (lightboxIdx === null || lightboxPhotoItems.length === 0) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxIdx(null);
      } else if (e.key === 'ArrowRight') {
        setLightboxIdx((i) => (i === null ? null : (i + 1) % lightboxPhotoItems.length));
      } else if (e.key === 'ArrowLeft') {
        setLightboxIdx((i) =>
          i === null
            ? null
            : (i - 1 + lightboxPhotoItems.length) % lightboxPhotoItems.length
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxIdx, lightboxPhotoItems.length]);

  const handleLaunchTour = useCallback((variantId?: string) => {
    if (variantId) setActiveVariantId(variantId);
    setTourOpen(true);
    window.setTimeout(() => {
      document.getElementById('cottage-360-tour')?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }, 60);
  }, []);

  const scrollToIntro = () => {
    document.getElementById('cottage-introduction')?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  };

  return (
    <div className="bg-[#F5F1E8] text-[#292A25] overflow-x-clip">
      {/* =====================================================================
          SECTION A — CINEMATIC HERO (PRIVATE ROMANCE IN NATURE)
         ===================================================================== */}
      <section className="relative min-h-[94svh] flex flex-col justify-end pt-28 pb-12 sm:pb-16 overflow-hidden bg-[#101E19] text-[#F5F1E8]">
        <motion.div
          style={reduceMotion ? undefined : { y: heroBgY, scale: heroScale }}
          className="absolute inset-[-3%] w-[106%] h-[108%] pointer-events-none"
        >
          <ResilientImage
            src={MEDIA_REGISTRY.honeymoonCottage.src}
            alt={MEDIA_REGISTRY.honeymoonCottage.alt}
            priority
            className="w-full h-full object-cover"
          />
        </motion.div>

        {/* Measured Contrast Scrims */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#101E19] via-[#101E19]/64 to-[#101E19]/58" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#101E19]/90 via-[#101E19]/44 to-transparent" />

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
                  THE HONEYMOON COLLECTION
                </p>
              </div>

              <h1 className="font-editorial text-4xl sm:text-6xl lg:text-7xl text-[#F5F1E8] leading-[1.03] uppercase">
                <LineReveal lines={['YOUR PRIVATE', 'ESCAPE.']} />
              </h1>

              <EditorialReveal delay={0.14}>
                <p className="text-base sm:text-lg text-[#D9D0BD] max-w-2xl leading-relaxed">
                  Discover the Pinewood Suite, a distinctive retreat designed for moments worth remembering.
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
                      <span>EXPLORE THE COTTAGE</span>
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

            {/* Verified Tariff & Suite Readout */}
            <div className="lg:col-span-4">
              <EditorialReveal delay={0.26}>
                <div className="bg-[#172B22]/92 border border-[#C6A66A]/35 p-6 sm:p-7 space-y-4">
                  <div className="flex items-center justify-between border-b border-[#C6A66A]/20 pb-3 text-[11px] uppercase tracking-[0.2em] text-[#C6A66A]">
                    <span>Honeymoon Cottage</span>
                    <span>Pinewood Suite</span>
                  </div>

                  <div>
                    <p className="text-[11px] uppercase tracking-[0.18em] text-[#D9D0BD]/75">
                      Starting Tariff
                    </p>
                    <p className="font-editorial text-4xl sm:text-5xl text-[#F5F1E8] tabular-nums mt-1">
                      ₹6,500 onwards
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[#C6A66A]/20 flex flex-wrap items-center gap-2 text-xs text-[#D9D0BD]">
                    <span>2 Adults</span>
                    <span aria-hidden="true">·</span>
                    <span>Pyramid Cluster Cottage</span>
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
          SECTION B — ROOM INTRODUCTION (EDITORIAL SPLIT-SCREEN)
         ===================================================================== */}
      <section id="cottage-introduction" className="py-20 sm:py-28 bg-[#F5F1E8]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
            <div className="lg:col-span-6 space-y-7">
              <EditorialReveal className="space-y-4">
                <p className="text-[11px] uppercase tracking-[0.26em] text-[#C6A66A] font-medium">
                  01 · Pinewood Suite Architecture
                </p>
                <h2 className="font-editorial text-4xl sm:text-5xl lg:text-6xl text-[#101E19] leading-[1.05]">
                  <WordReveal text="AN INTIMATE RETREAT, SURROUNDED BY COMFORT." />
                </h2>
              </EditorialReveal>

              <EditorialReveal delay={0.1} className="space-y-4 max-w-xl">
                <p className="text-base text-[#344536] leading-relaxed">
                  {room.overview}
                </p>
                <p className="text-sm text-[#344536]/90 leading-relaxed">
                  Designed around quiet acoustic seclusion, each cluster cottage opens onto a private garden-facing patio where mornings begin slowly over freshly brewed tea amidst landscaped resort greenery.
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
                    src={MEDIA_REGISTRY.honeymoonCottage.src}
                    alt={MEDIA_REGISTRY.honeymoonCottage.alt}
                    caption={MEDIA_REGISTRY.honeymoonCottage.caption}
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
          SECTION C — IMMERSIVE HONEYMOON COTTAGE 360° TOUR (SIGNATURE)
         ===================================================================== */}
      <section
        id="cottage-360-tour"
        className="py-20 sm:py-28 bg-[#101E19] text-[#F5F1E8] border-y border-[#C6A66A]/20"
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-7 space-y-3">
              <p className="text-[11px] uppercase tracking-[0.26em] text-[#C6A66A]">
                02 · Photographic 360° Room Viewer
              </p>
              <h2 className="font-editorial text-4xl sm:text-5xl lg:text-6xl text-[#F5F1E8] leading-[1.06]">
                Step Inside the Pinewood Suite.
              </h2>
            </div>
            <div className="lg:col-span-5">
              <p className="text-sm sm:text-base text-[#D9D0BD] leading-relaxed">
                Explore verified Pinewood Suite photographs without artificial warping, and experience smooth 2D 360° × 180° panoramic viewing whenever 2:1 equirectangular cottage captures are loaded.
              </p>
            </div>
          </div>

          {!tourOpen ? (
            <div className="bg-[#172B22] border border-[#C6A66A]/35 p-6 sm:p-10 lg:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-7 space-y-6">
                <div className="inline-flex items-center gap-2.5 text-[11px] uppercase tracking-[0.22em] text-[#C6A66A]">
                  <Compass className="w-4 h-4" />
                  <span>2D Photographic Panorama & Gallery Viewer · Ready to Launch</span>
                </div>

                <h3 className="font-editorial text-3xl sm:text-4xl text-[#F5F1E8]">
                  Suite Interior & Upload-Ready 360° Panorama Slots
                </h3>

                <p className="text-sm text-[#D9D0BD]/90 leading-relaxed max-w-xl">
                  Rather than distorting standard photographs into fake 360° domes, this viewer displays genuine Honeymoon Cottage imagery cleanly and unlocks smooth ceiling-to-floor 2D panoramic navigation for real 2:1 equirectangular captures.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs text-[#D9D0BD]">
                  {SUITE_VIEWPOINTS.map((vp, idx) => (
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
                    Supports smooth mouse drag, touch swipe, zoom, auto-rotate & fullscreen
                  </span>
                </div>
              </div>

              <div className="lg:col-span-5">
                <div className="relative aspect-[4/3] overflow-hidden border border-[#C6A66A]/35 bg-[#101E19]">
                  <ResilientImage
                    src={MEDIA_REGISTRY.honeymoonCottage.src}
                    alt={MEDIA_REGISTRY.honeymoonCottage.alt}
                    className="w-full h-full object-cover opacity-85"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#101E19] via-transparent to-transparent" />
                  <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-3">
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.2em] text-[#C6A66A]">
                        Honeymoon Cottage · Pinewood Suite
                      </p>
                      <p className="font-editorial text-2xl text-[#F5F1E8]">
                        Photographic Gallery & 360° Slot
                      </p>
                    </div>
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
                    Opening Honeymoon Cottage Room Viewer...
                  </p>
                </div>
              }
            >
              <LazyUniversalRoomTour
                initialCategorySlug="honeymoon-cottage"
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
          SECTION D — EXPLORE AVAILABLE COTTAGE VARIANTS & ATMOSPHERE
         ===================================================================== */}
      <section id="cottage-variants" className="py-20 sm:py-28 bg-[#D9D0BD]/35 text-[#292A25]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end border-b border-[#292A25]/15 pb-8">
            <div className="lg:col-span-7 space-y-3">
              <p className="text-[11px] uppercase tracking-[0.26em] text-[#C6A66A] font-medium">
                03 · Pinewood Cluster Cottage Selection
              </p>
              <h2 className="font-editorial text-4xl sm:text-5xl text-[#101E19] leading-[1.06]">
                One Signature Tier, Tailored to Your Stay.
              </h2>
            </div>
            <div className="lg:col-span-5">
              <p className="text-sm text-[#344536] leading-relaxed">
                Sambodhi Retreat’s Honeymoon Cottages are built as intimate pyramid cluster suites sharing one architectural specification (₹6,500 onwards). Switch seamlessly below between our two lighting/stay settings in the interactive tour or request garden-patio placement upon enquiry.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {SUITE_VARIANTS.map((variant, idx) => {
              const isSelected = activeVariantId === variant.id;
              const previewMedia =
                idx === 0 ? MEDIA_REGISTRY.honeymoonCottage : MEDIA_REGISTRY.heroMain;
              const differenceNote =
                idx === 0
                  ? 'Showcases sunlit pinewood interior framing, pitched pyramid ceiling height, and garden-facing glazing overlooking resort lawns.'
                  : 'Highlights warm evening pendant and bedside lighting across the king bed sanctuary, paired with in-room dining enquiry on request.';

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
                          Honeymoon Cottage · Pinewood Suite
                        </span>
                        <span className="font-editorial text-2xl tabular-nums">
                          ₹6,500 onwards
                        </span>
                      </div>

                      <h3 className="font-editorial text-3xl sm:text-4xl">{variant.label}</h3>

                      <p
                        className={`text-sm leading-relaxed ${
                          isSelected ? 'text-[#D9D0BD]' : 'text-[#344536]'
                        }`}
                      >
                        {differenceNote}
                      </p>

                      <div
                        className={`text-xs flex items-center gap-2 pt-1 ${
                          isSelected ? 'text-[#D9D0BD]/85' : 'text-[#344536]/85'
                        }`}
                      >
                        <Users className="w-3.5 h-3.5 text-[#C6A66A]" />
                        <span>2 Adults · Private Garden-Facing Patio</span>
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
                      onClick={() =>
                        onOpenBooking(`Honeymoon Cottage (${variant.label})`)
                      }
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
          SECTION E — GALLERY & EXPANDABLE LIGHTBOX
         ===================================================================== */}
      <section id="cottage-gallery" className="py-20 sm:py-28 bg-[#172B22] text-[#F5F1E8]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#C6A66A]/20 pb-8">
            <div className="space-y-3">
              <p className="text-[11px] uppercase tracking-[0.26em] text-[#C6A66A]">
                04 · Visual Gallery
              </p>
              <h2 className="font-editorial text-4xl sm:text-5xl text-[#F5F1E8] leading-[1.06]">
                Inside the Cottage & Resort Grounds.
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-[#D9D0BD]/85 max-w-md leading-relaxed">
              Verified Pinewood Suite and courtyard imagery, paired with clearly identified media slots for dedicated patio and en-suite bathroom photography.
            </p>
          </div>

          {/* Cinematic Lead Frame */}
          <div className="bg-[#101E19] border border-[#C6A66A]/30 overflow-hidden">
            <button
              type="button"
              onClick={() => setLightboxIdx(0)}
              className="group relative w-full aspect-[16/9] sm:aspect-[21/9] overflow-hidden block text-left cursor-pointer"
            >
              <ResilientImage
                src={MEDIA_REGISTRY.honeymoonCottage.src}
                alt={MEDIA_REGISTRY.honeymoonCottage.alt}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#101E19]/85 via-transparent to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-4">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.22em] text-[#C6A66A]">
                    Honeymoon Cottage · Pinewood Suite
                  </p>
                  <p className="font-editorial text-2xl sm:text-4xl text-[#F5F1E8]">
                    Warm Pinewood Suite Interior
                  </p>
                </div>
                <span className="w-10 h-10 bg-[#101E19]/90 border border-[#C6A66A]/50 inline-flex items-center justify-center text-[#F5F1E8] group-hover:bg-[#C6A66A] group-hover:text-[#101E19] transition-colors shrink-0">
                  <Expand className="w-4 h-4" />
                </span>
              </div>
            </button>
          </div>

          {/* Editorial Secondary Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {COTTAGE_GALLERY_ITEMS.slice(1).map((item) => {
              const photoIdx = item.media
                ? lightboxPhotoItems.findIndex((p) => p.id === item.id)
                : -1;

              return (
                <div
                  key={item.id}
                  className="bg-[#101E19] border border-[#C6A66A]/25 flex flex-col justify-between overflow-hidden"
                >
                  {item.media ? (
                    <button
                      type="button"
                      onClick={() => {
                        if (photoIdx >= 0) setLightboxIdx(photoIdx);
                      }}
                      className="group relative aspect-[4/3] w-full overflow-hidden text-left cursor-pointer"
                    >
                      <ResilientImage
                        src={item.media.src}
                        alt={item.media.alt}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                      <span className="absolute top-3 right-3 w-9 h-9 bg-[#101E19]/85 border border-[#C6A66A]/45 inline-flex items-center justify-center text-[#F5F1E8] group-hover:bg-[#C6A66A] group-hover:text-[#101E19] transition-colors">
                        <Expand className="w-4 h-4" />
                      </span>
                    </button>
                  ) : (
                    <div className="aspect-[4/3] bg-[#101E19] border-b border-[#C6A66A]/20 p-6 flex flex-col justify-between">
                      <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.22em] text-[#C6A66A]">
                        <span>Upload-Ready Angle</span>
                        <Camera className="w-4 h-4" />
                      </div>
                      <p className="text-xs text-[#D9D0BD]/85 leading-relaxed">
                        {item.uploadPrompt}
                      </p>
                      <button
                        type="button"
                        onClick={() => handleLaunchTour()}
                        className="self-start text-[10px] uppercase tracking-[0.18em] text-[#C6A66A] underline underline-offset-4 cursor-pointer"
                      >
                        Open Room & 360° Viewer
                      </button>
                    </div>
                  )}

                  <div className="p-5 space-y-1.5">
                    <p className="text-[10px] uppercase tracking-[0.2em] text-[#C6A66A]">
                      {item.eyebrow}
                    </p>
                    <h3 className="font-editorial text-2xl text-[#F5F1E8]">{item.title}</h3>
                    <p className="text-xs text-[#D9D0BD]/80 leading-relaxed">{item.caption}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Lightbox Modal (Keyboard + Touch Swipe) */}
      {activeLightboxItem && activeLightboxItem.media && (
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
            if (Math.abs(deltaX) > 45 && lightboxPhotoItems.length > 0) {
              setLightboxIdx((i) => {
                if (i === null) return null;
                return deltaX < 0
                  ? (i + 1) % lightboxPhotoItems.length
                  : (i - 1 + lightboxPhotoItems.length) % lightboxPhotoItems.length;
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
                src={activeLightboxItem.media.src}
                alt={activeLightboxItem.media.alt}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="flex items-center justify-between gap-4 text-xs text-[#D9D0BD]">
              <p>{activeLightboxItem.caption}</p>
              {lightboxPhotoItems.length > 1 && (
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIdx((i) =>
                        i === null
                          ? null
                          : (i - 1 + lightboxPhotoItems.length) % lightboxPhotoItems.length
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
                        i === null ? null : (i + 1) % lightboxPhotoItems.length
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
          SECTION F — ROOM INFORMATION (VERIFIED FACTS ONLY)
         ===================================================================== */}
      <section id="cottage-information" className="py-20 sm:py-28 bg-[#F5F1E8] text-[#292A25]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-5 space-y-5">
              <p className="text-[11px] uppercase tracking-[0.26em] text-[#C6A66A] font-medium">
                05 · Verified Room Information
              </p>
              <h2 className="font-editorial text-4xl sm:text-5xl text-[#101E19] leading-[1.06]">
                Suite Specifications & Stay Details.
              </h2>
              <p className="text-sm sm:text-base text-[#344536] leading-relaxed">
                Every rate, capacity, and architectural detail listed here reflects Sambodhi Retreat’s verified Dhanbad records. Our reservations team confirms exact date tariffs, patio preferences, and stay policies directly upon enquiry.
              </p>
            </div>

            <div className="lg:col-span-7 bg-white border border-[#292A25]/12 p-6 sm:p-10">
              <dl className="divide-y divide-[#292A25]/12 text-sm">
                <div className="py-4 grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <dt className="text-xs uppercase tracking-[0.16em] text-[#344536]/80">
                    Starting Price
                  </dt>
                  <dd className="sm:col-span-2 font-medium text-[#101E19] tabular-nums">
                    ₹6,500 onwards{' '}
                    <span className="block text-xs font-normal text-[#344536] mt-0.5">
                      {room.rateNote}
                    </span>
                  </dd>
                </div>

                <div className="py-4 grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <dt className="text-xs uppercase tracking-[0.16em] text-[#344536]/80">
                    Room Category
                  </dt>
                  <dd className="sm:col-span-2 font-medium text-[#101E19]">
                    Honeymoon Cottage · Pinewood Suite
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
                    Room Size & Layout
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
                      Standard check-in, check-out, identification, and seasonal cancellation terms are confirmed with your booking quote.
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
                    Booking Information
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
          SECTION G — CLOSING CTA
         ===================================================================== */}
      <section className="py-24 sm:py-32 bg-[#101E19] text-[#F5F1E8] border-t border-[#C6A66A]/20">
        <div className="max-w-4xl mx-auto px-4 sm:px-8 text-center space-y-7">
          <div className="inline-flex items-center gap-3 text-[11px] uppercase tracking-[0.26em] text-[#C6A66A]">
            <span className="h-[1px] w-8 bg-[#C6A66A]" />
            <span>Pinewood Suite · ₹6,500 onwards</span>
            <span className="h-[1px] w-8 bg-[#C6A66A]" />
          </div>

          <h2 className="font-editorial text-4xl sm:text-6xl lg:text-7xl text-[#F5F1E8] leading-[1.05]">
            <WordReveal text="MAKE YOUR NEXT ESCAPE UNFORGETTABLE." />
          </h2>

          <EditorialReveal delay={0.14}>
            <div className="pt-3 flex flex-col sm:flex-row items-center justify-center gap-4">
              <MagneticCTA>
                <button
                  type="button"
                  onClick={() => onOpenBooking('Honeymoon Cottage — Pinewood Suite')}
                  className="inline-flex items-center gap-3 px-8 py-4 bg-[#C6A66A] text-[#101E19] text-xs font-semibold uppercase tracking-[0.2em] hover:bg-[#d7ba84] transition-colors cursor-pointer"
                >
                  <span>CHECK HONEYMOON COTTAGE AVAILABILITY</span>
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
