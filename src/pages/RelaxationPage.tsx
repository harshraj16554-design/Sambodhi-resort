import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowDown,
  ArrowRight,
  Camera,
  Check,
  ChevronLeft,
  ChevronRight,
  Droplets,
  Expand,
  MapPin,
  Phone,
  Sparkles,
  Trees,
  X,
} from 'lucide-react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'motion/react';
import { VERIFIED_CONTACT } from '../data/resortData';
import { GOL_BUILDING_MEDIA, TREE_COTTAGE_MEDIA } from '../data/universalTourRegistry';
import { ResilientImage } from '../components/ResilientImage';
import { ExperienceBreadcrumb } from '../components/ExperienceBreadcrumb';
import {
  ClipRevealFrame,
  EditorialReveal,
  LineReveal,
  MagneticCTA,
  ParallaxFrame,
  WordReveal,
} from '../components/MotionPrimitives';

interface RelaxationPageProps {
  onOpenBooking: (preselectedRoom?: string) => void;
}

type GalleryFilter = 'all' | 'splash-pools' | 'quiet-decks';

interface RelaxationGalleryItem {
  id: string;
  category: 'splash-pools' | 'quiet-decks';
  eyebrow: string;
  title: string;
  caption: string;
  src: string;
  alt: string;
  aspectClass: string;
}

const RELAXATION_GALLERY_ITEMS: RelaxationGalleryItem[] = [
  {
    id: 'gol-private-dip-pool',
    category: 'splash-pools',
    eyebrow: 'Selected Gol Building Cottage',
    title: 'Private Splash Pool & Shaded Pergola Lounge',
    caption:
      'Turquoise water reflections, curved stone steps, and cushioned timber pergola seating beside an igloo-style Gol Building residence.',
    src: GOL_BUILDING_MEDIA.dipPool.src,
    alt: GOL_BUILDING_MEDIA.dipPool.alt,
    aspectClass: 'lg:col-span-7 aspect-[16/10]',
  },
  {
    id: 'gol-igloo-terrace',
    category: 'splash-pools',
    eyebrow: 'Igloo-Style Cottage Architecture',
    title: 'Gol Building Stone Terrace & Splash Pool',
    caption:
      'Curved shell-inspired exterior opening directly onto a private splash pool, stone patio, sun lounger, and lush palm surroundings.',
    src: GOL_BUILDING_MEDIA.exterior.src,
    alt: GOL_BUILDING_MEDIA.exterior.alt,
    aspectClass: 'lg:col-span-5 aspect-[4/3] lg:aspect-[10/9]',
  },
  {
    id: 'tree-veranda-deck',
    category: 'quiet-decks',
    eyebrow: 'Tree Cottage · Quiet Deck',
    title: 'Elevated Woodland Verandah & Morning Tea',
    caption:
      'Sheltered wooden verandah with cushioned teak armchairs overlooking peaceful green tree canopy and garden pathways.',
    src: TREE_COTTAGE_MEDIA.veranda.src,
    alt: TREE_COTTAGE_MEDIA.veranda.alt,
    aspectClass: 'lg:col-span-6 aspect-[16/10]',
  },
  {
    id: 'gol-interior-terrace',
    category: 'splash-pools',
    eyebrow: 'Selected Gol Building Suite',
    title: 'Vaulted Sanctuary Opening to Poolside Calm',
    caption:
      'Arched timber doors frame natural daylight and direct terrace access out toward the private splash pool and palms.',
    src: GOL_BUILDING_MEDIA.interior.src,
    alt: GOL_BUILDING_MEDIA.interior.alt,
    aspectClass: 'lg:col-span-6 aspect-[16/10]',
  },
  {
    id: 'tree-canopy-loungers',
    category: 'quiet-decks',
    eyebrow: 'Tree Cottage · Outdoor Seating',
    title: 'Timber Sun Loungers Amidst Tropical Canopy',
    caption:
      'Elevated private timber deck surrounded by mature palms and calm woodland shade.',
    src: TREE_COTTAGE_MEDIA.exterior.src,
    alt: TREE_COTTAGE_MEDIA.exterior.alt,
    aspectClass: 'lg:col-span-7 aspect-[16/10]',
  },
];

const UPLOAD_READY_RELAXATION_SLOT = {
  id: 'slot-splash-closeup',
  eyebrow: 'Upload-Ready Slot · Property Detail',
  title: 'Additional Private Deck & Morning Light Photography',
  note: 'Reserved strictly for genuine Sambodhi Retreat Dhanbad relaxation photography upon asset upload—never substituted with stock spa imagery or unrelated rooms.',
};

export function RelaxationPage({ onOpenBooking }: RelaxationPageProps) {
  const reduceMotion = useReducedMotion();

  // Gentle Hero Parallax
  const { scrollY } = useScroll();
  const heroBgY = useTransform(scrollY, [0, 800], reduceMotion ? ['0%', '0%'] : ['0%', '14%']);
  const heroScale = useTransform(scrollY, [0, 800], reduceMotion ? [1, 1] : [1.02, 1.09]);

  // Gallery Filter & Lightbox
  const [activeFilter, setActiveFilter] = useState<GalleryFilter>('all');
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const touchStartXRef = useRef<number | null>(null);

  const filteredGallery =
    activeFilter === 'all'
      ? RELAXATION_GALLERY_ITEMS
      : RELAXATION_GALLERY_ITEMS.filter((item) => item.category === activeFilter);

  const activeLightboxItem =
    lightboxIdx !== null ? filteredGallery[lightboxIdx] ?? null : null;

  useEffect(() => {
    if (lightboxIdx === null || filteredGallery.length === 0) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxIdx(null);
      } else if (e.key === 'ArrowRight') {
        setLightboxIdx((i) => (i === null ? null : (i + 1) % filteredGallery.length));
      } else if (e.key === 'ArrowLeft') {
        setLightboxIdx((i) =>
          i === null ? null : (i - 1 + filteredGallery.length) % filteredGallery.length
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxIdx, filteredGallery.length]);

  const scrollToSplashPools = () => {
    document.getElementById('private-splash-pools')?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  };

  return (
    <div className="bg-[#F5F1E8] text-[#292A25] overflow-x-clip">
      {/* =====================================================================
          SECTION A — FULL-SCREEN CINEMATIC HERO
         ===================================================================== */}
      <section className="relative min-h-[94svh] flex flex-col justify-end pt-28 pb-12 sm:pb-16 overflow-hidden bg-[#101E19] text-[#F5F1E8]">
        <motion.div
          style={reduceMotion ? undefined : { y: heroBgY, scale: heroScale }}
          className="absolute inset-[-3%] w-[106%] h-[108%] pointer-events-none"
        >
          <ResilientImage
            src={GOL_BUILDING_MEDIA.dipPool.src}
            alt="Private splash pool with stone steps, shaded pergola seating, and curved igloo-style cottage architecture at Sambodhi Retreat"
            priority
            className="w-full h-full object-cover"
          />
        </motion.div>

        {/* Measured Contrast Scrims */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#101E19] via-[#101E19]/64 to-[#101E19]/50" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#101E19]/92 via-[#101E19]/46 to-transparent" />

        <div className="relative z-10 max-w-[1440px] w-full mx-auto px-4 sm:px-8 space-y-8">
          <ExperienceBreadcrumb currentTitle="Relaxation" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-end">
            <div className="lg:col-span-8 space-y-5">
              <div className="flex items-center gap-3">
                <span className="h-[1px] w-10 bg-[#C6A66A]" />
                <p className="text-[11px] uppercase tracking-[0.28em] text-[#C6A66A] font-medium">
                  RELAXATION
                </p>
              </div>

              <h1 className="font-editorial text-4xl sm:text-6xl lg:text-[4.4rem] text-[#F5F1E8] leading-[1.03] uppercase">
                <LineReveal
                  lines={['A MOMENT OF STILLNESS.', 'A SPACE OF YOUR OWN.']}
                />
              </h1>

              <EditorialReveal delay={0.14}>
                <p className="text-base sm:text-lg text-[#D9D0BD] max-w-2xl leading-relaxed">
                  Step away from the everyday and enjoy moments of calm, comfort and privacy at Sambodhi Retreat.
                </p>
              </EditorialReveal>

              <EditorialReveal delay={0.22}>
                <div className="pt-2 flex flex-wrap items-center gap-4">
                  <MagneticCTA>
                    <button
                      type="button"
                      onClick={scrollToSplashPools}
                      className="inline-flex items-center gap-3 px-7 py-4 bg-[#C6A66A] text-[#101E19] text-xs font-semibold uppercase tracking-[0.2em] hover:bg-[#d7ba84] transition-colors cursor-pointer"
                    >
                      <span>Explore Quiet Spaces</span>
                      <ArrowDown className="w-4 h-4" />
                    </button>
                  </MagneticCTA>

                  <button
                    type="button"
                    onClick={() =>
                      onOpenBooking('Relaxation · Private Splash Pool & Quiet Decks')
                    }
                    className="inline-flex items-center gap-2.5 px-6 py-4 border border-[#C6A66A]/55 text-[#F5F1E8] text-xs uppercase tracking-[0.18em] hover:border-[#C6A66A] hover:bg-[#172B22] transition-colors cursor-pointer"
                  >
                    <span>Enquire Now</span>
                    <ArrowRight className="w-4 h-4 text-[#C6A66A]" />
                  </button>
                </div>
              </EditorialReveal>
            </div>

            {/* Subtle Summary Card & Scroll Cue */}
            <div className="lg:col-span-4">
              <EditorialReveal delay={0.26}>
                <div className="bg-[#101E19]/84 backdrop-blur-md border border-[#C6A66A]/35 p-6 sm:p-7 space-y-4">
                  <div className="flex items-center justify-between gap-4 border-b border-[#C6A66A]/20 pb-3">
                    <span className="text-[11px] uppercase tracking-[0.22em] text-[#C6A66A]">
                      Private Sanctuary
                    </span>
                    <Droplets className="w-4 h-4 text-[#C6A66A]" />
                  </div>
                  <p className="font-editorial text-2xl sm:text-3xl text-[#F5F1E8] leading-snug">
                    Quiet Decks &amp; Private Splash Pools
                  </p>
                  <p className="text-xs text-[#D9D0BD]/85 leading-relaxed">
                    Private splash dip pools offered exclusively with selected Gol Building igloo-style cottages alongside quiet woodland verandahs at Sambodhi Retreat.
                  </p>
                  <button
                    type="button"
                    onClick={scrollToSplashPools}
                    className="w-full pt-2 border-t border-[#C6A66A]/20 flex items-center justify-between text-[11px] uppercase tracking-[0.16em] text-[#C6A66A] hover:text-[#F5F1E8] transition-colors cursor-pointer"
                  >
                    <span>Scroll to explore</span>
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                </div>
              </EditorialReveal>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION B — PRIVATE SPLASH POOL EXPERIENCE
         ===================================================================== */}
      <section
        id="private-splash-pools"
        className="py-20 sm:py-28 bg-[#F5F1E8] text-[#292A25] scroll-mt-20"
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-end border-b border-[#292A25]/15 pb-10">
            <div className="lg:col-span-7 space-y-4">
              <div className="flex items-center gap-3">
                <span className="h-[1px] w-8 bg-[#C6A66A]" />
                <p className="text-[11px] uppercase tracking-[0.26em] text-[#8E6F36] font-medium">
                  01 · Private Splash Pools
                </p>
              </div>
              <h2 className="font-editorial text-4xl sm:text-5xl text-[#101E19] leading-[1.06] uppercase">
                <WordReveal text="YOUR OWN LITTLE CORNER OF TRANQUILLITY." />
              </h2>
            </div>

            <div className="lg:col-span-5 space-y-3">
              <EditorialReveal delay={0.1}>
                <p className="text-sm sm:text-base text-[#344536] leading-relaxed">
                  Enjoy a quieter kind of retreat with the private splash pool experience available with selected igloo-style cottages.
                </p>
                <p className="text-xs text-[#344536]/85 leading-relaxed pt-2 border-t border-[#292A25]/10">
                  Distinct from the main outdoor resort swimming pool, private splash pools belong exclusively to selected Gol Building units and are subject to suite assignment.
                </p>
              </EditorialReveal>
            </div>
          </div>

          {/* Editorial Igloo-Style Cottage + Private Splash Pool Composition */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            <div className="lg:col-span-7">
              <ClipRevealFrame className="border border-[#292A25]/12 bg-white p-3 sm:p-4">
                <ParallaxFrame className="aspect-[16/11]">
                  <ResilientImage
                    src={GOL_BUILDING_MEDIA.exterior.src}
                    alt={GOL_BUILDING_MEDIA.exterior.alt}
                    className="w-full h-full object-cover"
                  />
                </ParallaxFrame>
                <div className="pt-4 pb-1 px-1 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#344536]">
                  <span className="font-medium text-[#101E19]">
                    Selected Gol Building Igloo-Style Cottage &amp; Stone Patio
                  </span>
                  <span className="text-[11px] uppercase tracking-[0.16em] text-[#8E6F36]">
                    Private Splash Pool Unit
                  </span>
                </div>
              </ClipRevealFrame>
            </div>

            <div className="lg:col-span-5 lg:mt-12 space-y-8">
              <ClipRevealFrame delay={0.12} className="border border-[#292A25]/12 bg-white p-3">
                <div className="aspect-[4/3] overflow-hidden">
                  <ResilientImage
                    src={GOL_BUILDING_MEDIA.dipPool.src}
                    alt="Close-up turquoise water reflections, stone steps, and shaded pergola lounge beside a selected Gol Building private splash pool"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="pt-4 px-1 pb-1 space-y-1.5">
                  <p className="text-[11px] uppercase tracking-[0.18em] text-[#8E6F36]">
                    Water &amp; Shaded Courtyard
                  </p>
                  <p className="font-editorial text-2xl text-[#101E19]">
                    Step-In Water &amp; Pergola Privacy
                  </p>
                  <p className="text-xs text-[#344536] leading-relaxed">
                    Stone-edged splash pools framed by palms, natural greenery, and shaded outdoor lounge cushions right outside your curved cottage doorway.
                  </p>
                </div>
              </ClipRevealFrame>

              <EditorialReveal delay={0.18}>
                <div className="border border-[#292A25]/12 bg-[#EFE9DC] p-6 space-y-2.5">
                  <p className="text-[11px] uppercase tracking-[0.2em] text-[#8E6F36]">
                    Selected Units Only
                  </p>
                  <p className="text-sm text-[#344536] leading-relaxed">
                    Private splash pools are included only in select Gol Building igloo-style cottages—not all accommodation categories on the property. Guests seeking the shared resort pool can visit our dedicated{' '}
                    <Link
                      to="/experiences/swimming-pool"
                      className="text-[#101E19] font-medium underline underline-offset-4 hover:text-[#8E6F36]"
                    >
                      Swimming Pool
                    </Link>{' '}
                    page.
                  </p>
                </div>
              </EditorialReveal>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION C — QUIET DECKS & PEACEFUL SPACES
         ===================================================================== */}
      <section className="py-20 sm:py-28 bg-[#101E19] text-[#F5F1E8]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end border-b border-[#C6A66A]/20 pb-10">
            <div className="lg:col-span-7 space-y-4">
              <div className="flex items-center gap-3">
                <span className="h-[1px] w-8 bg-[#C6A66A]" />
                <p className="text-[11px] uppercase tracking-[0.26em] text-[#C6A66A] font-medium">
                  02 · Quiet Decks &amp; Peaceful Spaces
                </p>
              </div>
              <h2 className="font-editorial text-4xl sm:text-5xl text-[#F5F1E8] leading-[1.06] uppercase">
                <WordReveal text="SPACE TO PAUSE. TIME TO YOURSELF." />
              </h2>
            </div>

            <div className="lg:col-span-5">
              <EditorialReveal>
                <p className="text-sm sm:text-base text-[#D9D0BD]/85 leading-relaxed">
                  Across our elevated Tree Cottage verandahs and shaded stone courtyard decks, outdoor seating is thoughtfully positioned beneath greenery so quiet afternoons unfold naturally.
                </p>
              </EditorialReveal>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* Left Dominant Verandah Deck Frame */}
            <div className="lg:col-span-7 space-y-6">
              <ClipRevealFrame className="border border-[#C6A66A]/25 bg-[#172B22] p-3">
                <div className="aspect-[16/11] overflow-hidden">
                  <ResilientImage
                    src={TREE_COTTAGE_MEDIA.veranda.src}
                    alt={TREE_COTTAGE_MEDIA.veranda.alt}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="pt-4 px-2 pb-2 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.2em] text-[#C6A66A]">
                      Tree Cottages · Private Elevated Deck
                    </p>
                    <h3 className="font-editorial text-2xl text-[#F5F1E8] mt-1">
                      Wooden Verandah Armchairs &amp; Leafy Views
                    </h3>
                  </div>
                  <Link
                    to="/stay/tree-cottages"
                    className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.16em] text-[#D9D0BD] hover:text-[#C6A66A] whitespace-nowrap shrink-0"
                  >
                    <span>View Tree Cottages</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </ClipRevealFrame>

              <EditorialReveal delay={0.1}>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 border border-[#C6A66A]/20 bg-[#172B22]/70 p-6">
                  <div className="space-y-2">
                    <Trees className="w-4 h-4 text-[#C6A66A]" />
                    <h4 className="font-editorial text-xl text-[#F5F1E8]">
                      Natural Canopy Shade
                    </h4>
                    <p className="text-xs text-[#D9D0BD]/80 leading-relaxed">
                      Mature foliage and thatched eaves keep cottage decks comfortably shaded across sunlit mornings and afternoons.
                    </p>
                  </div>
                  <div className="space-y-2">
                    <Sparkles className="w-4 h-4 text-[#C6A66A]" />
                    <h4 className="font-editorial text-xl text-[#F5F1E8]">
                      Peaceful Outdoor Seating
                    </h4>
                    <p className="text-xs text-[#D9D0BD]/80 leading-relaxed">
                      Teak chairs, sun loungers, and cushioned pergola alcoves invite quiet reading, tea, and conversation outdoors.
                    </p>
                  </div>
                </div>
              </EditorialReveal>
            </div>

            {/* Right Offset Canopy Deck Frame */}
            <div className="lg:col-span-5 lg:mt-16 space-y-8">
              <ClipRevealFrame delay={0.12} className="border border-[#C6A66A]/25 bg-[#172B22] p-3">
                <div className="aspect-[4/3] overflow-hidden">
                  <ResilientImage
                    src={TREE_COTTAGE_MEDIA.exterior.src}
                    alt="Elevated Tree Cottage timber deck with twin sun loungers surrounded by tropical trees"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="pt-4 px-2 pb-2 space-y-1">
                  <p className="text-[11px] uppercase tracking-[0.2em] text-[#C6A66A]">
                    Tree Cottages · Sunlit Deck
                  </p>
                  <h3 className="font-editorial text-2xl text-[#F5F1E8]">
                    Shaded Timber Loungers &amp; Garden Calm
                  </h3>
                  <p className="text-xs text-[#D9D0BD]/75 leading-relaxed pt-1">
                    Quiet elevated deck seating tucked comfortably beneath palms and woodland canopy (no private pool at Tree Cottages).
                  </p>
                </div>
              </ClipRevealFrame>

              <EditorialReveal delay={0.18}>
                <div className="border border-dashed border-[#C6A66A]/40 bg-[#172B22]/50 p-6 space-y-2.5">
                  <div className="flex items-center justify-between text-[#C6A66A]">
                    <span className="text-[11px] uppercase tracking-[0.2em]">
                      Authentic Property Viewpoints
                    </span>
                    <Camera className="w-4 h-4 opacity-80" />
                  </div>
                  <p className="text-xs text-[#D9D0BD]/75 leading-relaxed">
                    Every outdoor deck and pergola shown on this page reflects verified Sambodhi Retreat architecture and seating areas.
                  </p>
                </div>
              </EditorialReveal>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION D — THE ART OF SLOWING DOWN (SPLIT-SCREEN STORYTELLING)
         ===================================================================== */}
      <section className="py-20 sm:py-28 bg-[#EFE9DC] text-[#292A25] border-b border-[#292A25]/10">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            <div className="lg:col-span-6">
              <ClipRevealFrame className="border border-[#292A25]/12 bg-white p-3 sm:p-4">
                <ParallaxFrame className="aspect-[16/11]">
                  <ResilientImage
                    src={GOL_BUILDING_MEDIA.interior.src}
                    alt="Arched glass doors of a curved Gol Building suite looking onto sunlit stone terrace and private splash pool"
                    className="w-full h-full object-cover"
                  />
                </ParallaxFrame>
              </ClipRevealFrame>
            </div>

            <div className="lg:col-span-6 space-y-6">
              <EditorialReveal>
                <div className="flex items-center gap-3">
                  <span className="h-[1px] w-8 bg-[#C6A66A]" />
                  <p className="text-[11px] uppercase tracking-[0.26em] text-[#8E6F36] font-medium">
                    03 · The Art of Slowing Down
                  </p>
                </div>
              </EditorialReveal>

              <h2 className="font-editorial text-4xl sm:text-5xl text-[#101E19] leading-[1.06] uppercase">
                <WordReveal text="QUIET MORNINGS. UNHURRIED WATER. CALM SURROUNDINGS." />
              </h2>

              <EditorialReveal delay={0.1}>
                <div className="space-y-4 text-sm sm:text-base text-[#344536] leading-relaxed">
                  <p>
                    Begin the morning slowly on a shaded wooden verandah with warm tea as sunlight filters through palm leaves and stillness settles over the grounds.
                  </p>
                  <p>
                    Step outside in the afternoon to pause beside cool splash-pool water or stretch out across stone terrace loungers—leaving strict timetables behind in favour of quiet personal space.
                  </p>
                </div>
              </EditorialReveal>

              <EditorialReveal delay={0.18}>
                <div className="border-t border-[#292A25]/15 pt-6 grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.2em] text-[#8E6F36]">
                      Private Pace
                    </p>
                    <p className="mt-1.5 font-editorial text-xl text-[#101E19]">
                      Indoor-Outdoor Flow
                    </p>
                    <p className="mt-1 text-xs text-[#344536] leading-relaxed">
                      Curved thermal shell cottages and elevated decks let fresh air and daylight set the mood.
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.2em] text-[#8E6F36]">
                      Restorative Privacy
                    </p>
                    <p className="mt-1.5 font-editorial text-xl text-[#101E19]">
                      Personal Terrace Corners
                    </p>
                    <p className="mt-1 text-xs text-[#344536] leading-relaxed">
                      Framed by natural plants and courtyard stone for quiet relaxation throughout your stay.
                    </p>
                  </div>
                </div>
              </EditorialReveal>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION E — RELAXATION GALLERY & LIGHTBOX
         ===================================================================== */}
      <section className="py-20 sm:py-28 bg-[#F5F1E8] text-[#292A25]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-12">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-[#292A25]/15 pb-8">
            <div className="space-y-3 max-w-2xl">
              <div className="flex items-center gap-3">
                <span className="h-[1px] w-8 bg-[#C6A66A]" />
                <p className="text-[11px] uppercase tracking-[0.26em] text-[#8E6F36] font-medium">
                  04 · Relaxation Gallery
                </p>
              </div>
              <h2 className="font-editorial text-4xl sm:text-5xl text-[#101E19] leading-[1.06] uppercase">
                <WordReveal text="SPLASH POOLS, DECKS & QUIET CORNERS." />
              </h2>
            </div>

            <div
              role="tablist"
              aria-label="Filter relaxation gallery"
              className="flex flex-wrap items-center gap-2 border border-[#292A25]/15 bg-white p-1.5"
            >
              {(
                [
                  { id: 'all', label: 'All Relaxation Views' },
                  { id: 'splash-pools', label: 'Private Splash Pools' },
                  { id: 'quiet-decks', label: 'Decks & Verandahs' },
                ] as const
              ).map((tab) => {
                const active = activeFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => {
                      setActiveFilter(tab.id);
                      setLightboxIdx(null);
                    }}
                    className={`px-4 py-2 text-[11px] uppercase tracking-[0.16em] transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[#101E19] text-[#F5F1E8]'
                        : 'text-[#344536] hover:text-[#101E19]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8">
            {filteredGallery.map((item, idx) => (
              <div
                key={item.id}
                className={`${item.aspectClass} group relative overflow-hidden border border-[#292A25]/12 bg-[#101E19]`}
              >
                <button
                  type="button"
                  onClick={() => setLightboxIdx(idx)}
                  aria-label={`Expand relaxation photograph: ${item.title}`}
                  className="w-full h-full block text-left relative cursor-pointer focus-visible:outline-2 focus-visible:outline-[#C6A66A]"
                >
                  <ResilientImage
                    src={item.src}
                    alt={item.alt}
                    className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#101E19]/90 via-[#101E19]/20 to-transparent" />

                  <div className="absolute top-4 right-4 w-10 h-10 bg-[#101E19]/80 border border-[#C6A66A]/45 text-[#F5F1E8] inline-flex items-center justify-center opacity-90 group-hover:opacity-100 group-hover:border-[#C6A66A] transition-all">
                    <Expand className="w-4 h-4" />
                  </div>

                  <div className="absolute inset-x-0 bottom-0 p-5 sm:p-7 space-y-1">
                    <p className="text-[11px] uppercase tracking-[0.2em] text-[#C6A66A]">
                      {item.eyebrow}
                    </p>
                    <h3 className="font-editorial text-2xl sm:text-3xl text-[#F5F1E8]">
                      {item.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#D9D0BD]/85 leading-relaxed max-w-xl">
                      {item.caption}
                    </p>
                  </div>
                </button>
              </div>
            ))}

            {activeFilter === 'all' && (
              <div className="lg:col-span-5 aspect-[4/3] lg:aspect-[10/9] border border-dashed border-[#292A25]/25 bg-[#EFE9DC] p-6 sm:p-8 flex flex-col justify-between">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[11px] uppercase tracking-[0.2em] text-[#8E6F36] font-medium">
                    {UPLOAD_READY_RELAXATION_SLOT.eyebrow}
                  </span>
                  <Camera className="w-4 h-4 text-[#8E6F36]" />
                </div>
                <div className="space-y-2">
                  <h3 className="font-editorial text-2xl sm:text-3xl text-[#101E19]">
                    {UPLOAD_READY_RELAXATION_SLOT.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#344536] leading-relaxed">
                    {UPLOAD_READY_RELAXATION_SLOT.note}
                  </p>
                </div>
                <p className="text-[11px] uppercase tracking-[0.18em] text-[#344536]/75 border-t border-[#292A25]/12 pt-3">
                  Verified Dhanbad Property Photography Only
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* =====================================================================
          FULLSCREEN LIGHTBOX MODAL (ESC / ARROWS / TOUCH SWIPE)
         ===================================================================== */}
      {activeLightboxItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeLightboxItem.title}
          onTouchStart={(e) => {
            touchStartXRef.current = e.touches[0]?.clientX ?? null;
          }}
          onTouchEnd={(e) => {
            if (touchStartXRef.current === null) return;
            const endX = e.changedTouches[0]?.clientX ?? touchStartXRef.current;
            const delta = endX - touchStartXRef.current;
            if (delta > 50) {
              setLightboxIdx((i) =>
                i === null
                  ? null
                  : (i - 1 + filteredGallery.length) % filteredGallery.length
              );
            } else if (delta < -50) {
              setLightboxIdx((i) =>
                i === null ? null : (i + 1) % filteredGallery.length
              );
            }
            touchStartXRef.current = null;
          }}
          className="fixed inset-0 z-50 bg-[#0B1410]/96 backdrop-blur-md flex flex-col justify-between p-4 sm:p-8 text-[#F5F1E8]"
        >
          <div className="max-w-[1440px] w-full mx-auto flex items-center justify-between gap-4">
            <div className="space-y-0.5">
              <p className="text-[11px] uppercase tracking-[0.22em] text-[#C6A66A]">
                {activeLightboxItem.eyebrow} ·{' '}
                <span className="tabular-nums">
                  {(lightboxIdx ?? 0) + 1} / {filteredGallery.length}
                </span>
              </p>
              <h3 className="font-editorial text-xl sm:text-2xl text-[#F5F1E8]">
                {activeLightboxItem.title}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setLightboxIdx(null)}
              aria-label="Close fullscreen gallery"
              className="w-11 h-11 border border-[#C6A66A]/45 inline-flex items-center justify-center text-[#F5F1E8] hover:border-[#C6A66A] hover:bg-[#172B22] transition-colors cursor-pointer shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="max-w-[1280px] w-full mx-auto my-auto py-4 flex items-center justify-center">
            <div className="relative w-full max-h-[72vh] aspect-[16/10] overflow-hidden border border-[#C6A66A]/25 bg-[#101E19]">
              <ResilientImage
                src={activeLightboxItem.src}
                alt={activeLightboxItem.alt}
                priority
                className="w-full h-full object-contain bg-[#0B1410]"
              />
            </div>
          </div>

          <div className="max-w-[1440px] w-full mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-[#C6A66A]/20 pt-4">
            <p className="text-xs sm:text-sm text-[#D9D0BD] max-w-2xl">
              {activeLightboxItem.caption}
            </p>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() =>
                  setLightboxIdx((i) =>
                    i === null
                      ? null
                      : (i - 1 + filteredGallery.length) % filteredGallery.length
                  )
                }
                aria-label="Previous relaxation photograph"
                className="w-10 h-10 border border-[#C6A66A]/40 inline-flex items-center justify-center text-[#F5F1E8] hover:border-[#C6A66A] cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() =>
                  setLightboxIdx((i) =>
                    i === null ? null : (i + 1) % filteredGallery.length
                  )
                }
                aria-label="Next relaxation photograph"
                className="w-10 h-10 border border-[#C6A66A]/40 inline-flex items-center justify-center text-[#F5F1E8] hover:border-[#C6A66A] cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          SECTION F — ACCOMMODATION CONNECTION (DISCOVER YOUR PRIVATE RETREAT.)
         ===================================================================== */}
      <section className="py-20 sm:py-28 bg-[#D9D0BD]/45 text-[#292A25] border-t border-[#292A25]/10">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6 space-y-6">
              <div className="flex items-center gap-3">
                <span className="h-[1px] w-8 bg-[#C6A66A]" />
                <p className="text-[11px] uppercase tracking-[0.26em] text-[#8E6F36] font-medium">
                  05 · Verified Cottage Category
                </p>
              </div>
              <h2 className="font-editorial text-4xl sm:text-5xl text-[#101E19] leading-[1.06] uppercase">
                <WordReveal text="DISCOVER YOUR PRIVATE RETREAT." />
              </h2>
              <p className="text-sm sm:text-base text-[#344536] leading-relaxed">
                Private splash pools at Sambodhi Retreat are exclusively associated with selected units in the <strong className="font-semibold text-[#101E19]">Gol Building</strong>—our curved igloo-style cottage collection engineered for quiet thermal coolness and tranquil outdoor terraces.
              </p>

              <ul className="space-y-2.5 text-sm text-[#101E19]">
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-[#8E6F36] shrink-0 mt-0.5" />
                  <span>Select Gol Building units include a private stone-rimmed splash dip pool</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-[#8E6F36] shrink-0 mt-0.5" />
                  <span>Direct reservations desk verification for splash-pool unit assignment</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-[#8E6F36] shrink-0 mt-0.5" />
                  <span>Quiet acoustic setting surrounded by palms and stone pathways</span>
                </li>
              </ul>

              <div className="pt-2 flex flex-wrap items-center gap-4">
                <MagneticCTA>
                  <Link
                    to="/stay/gol-building"
                    className="inline-flex items-center gap-3 px-7 py-4 bg-[#101E19] text-[#F5F1E8] text-xs font-semibold uppercase tracking-[0.2em] hover:bg-[#172B22] transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>Explore Gol Building</span>
                    <ArrowRight className="w-4 h-4 text-[#C6A66A]" />
                  </Link>
                </MagneticCTA>

                <button
                  type="button"
                  onClick={() =>
                    onOpenBooking('Gol Building — Private Splash Pool Suite')
                  }
                  className="inline-flex items-center gap-2.5 px-6 py-4 border border-[#101E19]/30 text-[#101E19] text-xs uppercase tracking-[0.18em] hover:border-[#101E19] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <span>Request Splash-Pool Suite</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="border border-[#292A25]/12 bg-white p-3 sm:p-4">
                <div className="aspect-[16/10] overflow-hidden">
                  <ResilientImage
                    src={GOL_BUILDING_MEDIA.exterior.src}
                    alt="Gol Building curved igloo-style cottage with private splash pool terrace"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="pt-4 pb-1 px-1 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#344536]">
                  <span className="font-medium text-[#101E19]">
                    Gol Building · Igloo-Style Cottages (Select Splash-Pool Units)
                  </span>
                  <span className="text-[11px] uppercase tracking-[0.16em] text-[#8E6F36]">
                    Dhanbad Reservations Desk
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION G — CLOSING SECTION
         ===================================================================== */}
      <section className="py-24 sm:py-32 bg-[#101E19] text-[#F5F1E8] border-t border-[#C6A66A]/20">
        <div className="max-w-[1160px] mx-auto px-4 sm:px-8 text-center space-y-8">
          <EditorialReveal>
            <div className="inline-flex items-center gap-3">
              <span className="h-[1px] w-8 bg-[#C6A66A]" />
              <span className="text-[11px] uppercase tracking-[0.28em] text-[#C6A66A]">
                Sambodhi Retreat · Dhanbad
              </span>
              <span className="h-[1px] w-8 bg-[#C6A66A]" />
            </div>
          </EditorialReveal>

          <h2 className="font-editorial text-4xl sm:text-6xl text-[#F5F1E8] leading-[1.05] uppercase">
            <WordReveal text="LET YOUR NEXT STAY BE A LITTLE MORE PEACEFUL." />
          </h2>

          <EditorialReveal delay={0.1}>
            <p className="text-base sm:text-lg text-[#D9D0BD] max-w-2xl mx-auto leading-relaxed">
              Discover the quieter experiences of Sambodhi Retreat and create space for the moments that matter.
            </p>
          </EditorialReveal>

          <EditorialReveal delay={0.16}>
            <div className="pt-2 flex flex-wrap items-center justify-center gap-4">
              <MagneticCTA>
                <Link
                  to="/stay"
                  className="inline-flex items-center gap-3 px-7 py-4 bg-[#C6A66A] text-[#101E19] text-xs font-semibold uppercase tracking-[0.2em] hover:bg-[#d7ba84] transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Explore Accommodation</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </MagneticCTA>

              <button
                type="button"
                onClick={() =>
                  onOpenBooking('Relaxation Experience · Sambodhi Retreat')
                }
                className="inline-flex items-center gap-2.5 px-7 py-4 border border-[#C6A66A]/55 text-[#F5F1E8] text-xs uppercase tracking-[0.18em] hover:border-[#C6A66A] hover:bg-[#172B22] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>Enquire Now</span>
                <ArrowRight className="w-4 h-4 text-[#C6A66A]" />
              </button>
            </div>
          </EditorialReveal>

          <EditorialReveal delay={0.22}>
            <div className="pt-8 border-t border-[#C6A66A]/20 max-w-2xl mx-auto flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-8 text-xs text-[#D9D0BD]/75">
              <span className="inline-flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-[#C6A66A] shrink-0" />
                <span>Uttrayan NH-2, Jealgora, Govindpur, Dhanbad</span>
              </span>
              <span className="inline-flex items-center gap-2 tabular-nums">
                <Phone className="w-3.5 h-3.5 text-[#C6A66A] shrink-0" />
                <span>
                  {VERIFIED_CONTACT.dhanbad.phone} ·{' '}
                  {VERIFIED_CONTACT.dhanbad.email}
                </span>
              </span>
            </div>
          </EditorialReveal>
        </div>
      </section>
    </div>
  );
}
