import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowDown,
  ArrowRight,
  Camera,
  ChevronLeft,
  ChevronRight,
  Compass,
  Expand,
  Footprints,
  MapPin,
  Phone,
  Sun,
  Trees,
  X,
} from 'lucide-react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'motion/react';
import { MEDIA_REGISTRY } from '../data/mediaRegistry';
import { VERIFIED_CONTACT } from '../data/resortData';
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

interface NatureOutdoorsPageProps {
  onOpenBooking: (preselectedRoom?: string) => void;
}

type GalleryFilter = 'all' | 'gardens-lawns' | 'pathways-surrounds';

interface NatureGalleryItem {
  id: string;
  category: 'gardens-lawns' | 'pathways-surrounds';
  eyebrow: string;
  title: string;
  caption: string;
  src: string;
  alt: string;
  aspectClass: string;
}

const NATURE_GALLERY_ITEMS: NatureGalleryItem[] = [
  {
    id: 'canopy-veranda-trail',
    category: 'pathways-surrounds',
    eyebrow: 'Canopy & Woodland Pathways',
    title: 'Elevated Verandah & Winding Garden Footpath',
    caption:
      'Timber verandah overlooking lush green canopy and a curving footpath through tropical foliage at Sambodhi Retreat.',
    src: '/src/assets/images/tree_cottage_veranda_1797176779440.jpg',
    alt: 'Elevated wooden cottage verandah with teak chairs looking over lush green woodland trees and a winding garden pathway below',
    aspectClass: 'lg:col-span-7 aspect-[16/10]',
  },
  {
    id: 'open-lawn-palms',
    category: 'gardens-lawns',
    eyebrow: 'Manicured Lawns & Walkways',
    title: 'Open Green Lawns & Palm-Lined Stone Paths',
    caption:
      'Expansive manicured turf bordered by straight stone walkways, flowering hedges, and tall palms illuminated at dusk.',
    src: MEDIA_REGISTRY.grandLawnEvents.src,
    alt: 'Manicured green resort lawns bordered by palm-lined stone pathways and lush foliage at twilight',
    aspectClass: 'lg:col-span-5 aspect-[4/3] lg:aspect-[10/9]',
  },
  {
    id: 'woodland-cottage-greens',
    category: 'pathways-surrounds',
    eyebrow: 'Cottage Surroundings',
    title: 'Timber Cottages Nestled in Dense Foliage',
    caption:
      'Elevated wood-crafted retreats tucked beneath mature tree canopy with stone footpath access through palms and ferns.',
    src: MEDIA_REGISTRY.treeCottage.src,
    alt: 'Elevated timber Tree Cottage surrounded by dense tropical palms, ferns, and a winding stone garden path',
    aspectClass: 'lg:col-span-6 aspect-[16/10]',
  },
  {
    id: 'garden-courtyard-palms',
    category: 'gardens-lawns',
    eyebrow: 'Property Landscape',
    title: 'Hillside Greenery, Palms & Golden Hour Light',
    caption:
      'Panoramic resort landscape framed by towering coconut palms, flowering bougainvillea borders, and stone garden decks.',
    src: MEDIA_REGISTRY.heroMain.src,
    alt: 'Wide outdoor resort landscape surrounded by tall coconut palms, flowering bougainvillea, and lush garden terraces at golden hour',
    aspectClass: 'lg:col-span-6 aspect-[16/10]',
  },
  {
    id: 'curving-garden-walk',
    category: 'pathways-surrounds',
    eyebrow: 'Pathways & Shaded Pergola',
    title: 'Stone Walkways Framed by Banana & Palm Foliage',
    caption:
      'Flagstone paths winding past potted greenery, flowering creepers, shaded pergola seating, and tropical garden borders.',
    src: '/src/assets/images/gol_building_dip_pool_1797176967627.jpg',
    alt: 'Flagstone garden walkway curving beside lush banana plants, palms, bougainvillea, and shaded timber seating',
    aspectClass: 'lg:col-span-5 aspect-[4/3] lg:aspect-[10/9]',
  },
  {
    id: 'stone-terrace-garden',
    category: 'gardens-lawns',
    eyebrow: 'Lawn Edges & Outdoor Seating',
    title: 'Garden Seating Beside Palm & Lawn Borders',
    caption:
      'Sunlit stone terrace seating overlooking manicured green lawn borders, ornamental shrubs, and palm canopy.',
    src: '/src/assets/images/gol_igloo_pool_cottage_1797081513105.jpg',
    alt: 'Outdoor teak chair and lounger on stone terrace bordered by manicured green lawn, tropical shrubs, and palm trees',
    aspectClass: 'lg:col-span-7 aspect-[16/10]',
  },
];

const UPLOAD_READY_NATURE_SLOTS = [
  {
    id: 'slot-jealgora-trail',
    eyebrow: 'Upload-Ready Slot · Surroundings',
    title: 'Jealgora Countryside Village Trail',
    note: 'Reserved for authentic village trail photography extending beyond the retreat grounds into surrounding Jealgora countryside.',
  },
  {
    id: 'slot-seasonal-lawns',
    eyebrow: 'Upload-Ready Slot · Seasonal Archive',
    title: 'Seasonal Daylight Lawns & Morning Mist',
    note: 'Reserved for dedicated seasonal outdoor and morning lawn photography across Sambodhi Retreat, Dhanbad.',
  },
];

export function NatureOutdoorsPage({ onOpenBooking }: NatureOutdoorsPageProps) {
  const reduceMotion = useReducedMotion();

  // Gentle scroll parallax for hero landscape
  const { scrollY } = useScroll();
  const heroBgY = useTransform(scrollY, [0, 800], reduceMotion ? ['0%', '0%'] : ['0%', '14%']);
  const heroScale = useTransform(scrollY, [0, 800], reduceMotion ? [1, 1] : [1.02, 1.09]);

  // Gallery filter & Lightbox state
  const [activeFilter, setActiveFilter] = useState<GalleryFilter>('all');
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const touchStartXRef = useRef<number | null>(null);

  const filteredGallery =
    activeFilter === 'all'
      ? NATURE_GALLERY_ITEMS
      : NATURE_GALLERY_ITEMS.filter((item) => item.category === activeFilter);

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

  const scrollToGardens = () => {
    document.getElementById('gardens-lawns')?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  };

  return (
    <div className="bg-[#F5F1E8] text-[#292A25] overflow-x-clip">
      {/* =====================================================================
          SECTION A — CINEMATIC HERO
         ===================================================================== */}
      <section className="relative min-h-[94svh] flex flex-col justify-end pt-28 pb-12 sm:pb-16 overflow-hidden bg-[#101E19] text-[#F5F1E8]">
        <motion.div
          style={reduceMotion ? undefined : { y: heroBgY, scale: heroScale }}
          className="absolute inset-[-3%] w-[106%] h-[108%] pointer-events-none"
        >
          <ResilientImage
            src={MEDIA_REGISTRY.treeCottage.src}
            alt="Lush green garden canopy, palm trees, stone pathway, and timber surroundings at Sambodhi Retreat, Dhanbad"
            priority
            className="w-full h-full object-cover"
          />
        </motion.div>

        {/* Measured Contrast Scrims */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#101E19] via-[#101E19]/64 to-[#101E19]/48" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#101E19]/92 via-[#101E19]/46 to-transparent" />

        <div className="relative z-10 max-w-[1440px] w-full mx-auto px-4 sm:px-8 space-y-8">
          <ExperienceBreadcrumb currentTitle="Nature & Outdoors" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-end">
            <div className="lg:col-span-8 space-y-5">
              <div className="flex items-center gap-3">
                <span className="h-[1px] w-10 bg-[#C6A66A]" />
                <p className="text-[11px] uppercase tracking-[0.28em] text-[#C6A66A] font-medium">
                  NATURE &amp; OUTDOORS
                </p>
              </div>

              <h1 className="font-editorial text-4xl sm:text-6xl lg:text-[4.5rem] text-[#F5F1E8] leading-[1.03] uppercase">
                <LineReveal
                  lines={['A QUIETER CONNECTION', 'WITH NATURE.']}
                />
              </h1>

              <EditorialReveal delay={0.14}>
                <p className="text-base sm:text-lg text-[#D9D0BD] max-w-2xl leading-relaxed">
                  Discover open green spaces, peaceful surroundings and the simple pleasure of slowing down outdoors.
                </p>
              </EditorialReveal>

              <EditorialReveal delay={0.22}>
                <div className="pt-2 flex flex-wrap items-center gap-4">
                  <MagneticCTA>
                    <button
                      type="button"
                      onClick={scrollToGardens}
                      className="inline-flex items-center gap-3 px-7 py-4 bg-[#C6A66A] text-[#101E19] text-xs font-semibold uppercase tracking-[0.2em] hover:bg-[#d7ba84] transition-colors cursor-pointer"
                    >
                      <span>Explore the Grounds</span>
                      <ArrowDown className="w-4 h-4" />
                    </button>
                  </MagneticCTA>

                  <button
                    type="button"
                    onClick={() =>
                      onOpenBooking('Nature & Outdoors · Planned Excursions')
                    }
                    className="inline-flex items-center gap-2.5 px-6 py-4 border border-[#C6A66A]/55 text-[#F5F1E8] text-xs uppercase tracking-[0.18em] hover:border-[#C6A66A] hover:bg-[#172B22] transition-colors cursor-pointer"
                  >
                    <span>Plan Your Stay</span>
                    <ArrowRight className="w-4 h-4 text-[#C6A66A]" />
                  </button>
                </div>
              </EditorialReveal>
            </div>

            {/* Subtle Landscape Summary & Scroll Cue */}
            <div className="lg:col-span-4">
              <EditorialReveal delay={0.26}>
                <div className="bg-[#101E19]/84 backdrop-blur-md border border-[#C6A66A]/35 p-6 sm:p-7 space-y-4">
                  <div className="flex items-center justify-between gap-4 border-b border-[#C6A66A]/20 pb-3">
                    <span className="text-[11px] uppercase tracking-[0.22em] text-[#C6A66A]">
                      Outdoor Sanctuary
                    </span>
                    <Trees className="w-4 h-4 text-[#C6A66A]" />
                  </div>
                  <p className="font-editorial text-2xl sm:text-3xl text-[#F5F1E8] leading-snug">
                    Manicured Gardens &amp; Lawns
                  </p>
                  <p className="text-xs text-[#D9D0BD]/85 leading-relaxed">
                    Palm-lined pathways, shaded garden corners, and open green spaces off NH-2 in Jealgora, Govindpur, Dhanbad.
                  </p>
                  <button
                    type="button"
                    onClick={scrollToGardens}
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
          SECTION B — GARDENS & LAWNS (WHERE GREENERY BECOMES AN EXPERIENCE)
         ===================================================================== */}
      <section
        id="gardens-lawns"
        className="py-20 sm:py-28 bg-[#F5F1E8] text-[#292A25] scroll-mt-20"
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-end border-b border-[#292A25]/15 pb-10">
            <div className="lg:col-span-7 space-y-4">
              <div className="flex items-center gap-3">
                <span className="h-[1px] w-8 bg-[#C6A66A]" />
                <p className="text-[11px] uppercase tracking-[0.26em] text-[#8E6F36] font-medium">
                  01 · Gardens &amp; Lawns
                </p>
              </div>
              <h2 className="font-editorial text-4xl sm:text-5xl text-[#101E19] leading-[1.06] uppercase">
                <WordReveal text="WHERE GREENERY BECOMES AN EXPERIENCE" />
              </h2>
            </div>

            <div className="lg:col-span-5">
              <EditorialReveal delay={0.1}>
                <p className="text-sm sm:text-base text-[#344536] leading-relaxed">
                  Across Sambodhi Retreat in Dhanbad, open lawns and palm-framed gardens create breathing room between every cottage and pavilion—inviting morning strolls, quiet afternoon reading, and calm evenings under open skies.
                </p>
              </EditorialReveal>
            </div>
          </div>

          {/* Asymmetrical Landscape Composition */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            <div className="lg:col-span-8">
              <ClipRevealFrame className="border border-[#292A25]/12 bg-white p-3 sm:p-4">
                <ParallaxFrame className="aspect-[16/10]">
                  <ResilientImage
                    src={MEDIA_REGISTRY.grandLawnEvents.src}
                    alt="Manicured open green lawns framed by palm-lined walkways at Sambodhi Retreat"
                    className="w-full h-full object-cover"
                  />
                </ParallaxFrame>
                <div className="pt-4 pb-1 px-1 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#344536]">
                  <span className="font-medium text-[#101E19]">
                    Manicured Open Lawns &amp; Palm-Lined Walkways
                  </span>
                  <span className="text-[11px] uppercase tracking-[0.16em] text-[#8E6F36]">
                    Sambodhi Retreat · Dhanbad
                  </span>
                </div>
              </ClipRevealFrame>
            </div>

            <div className="lg:col-span-4 lg:mt-12 space-y-8">
              <ClipRevealFrame delay={0.12} className="border border-[#292A25]/12 bg-white p-3">
                <div className="aspect-[4/3] overflow-hidden">
                  <ResilientImage
                    src="/src/assets/images/gol_igloo_pool_cottage_1797081513105.jpg"
                    alt="Stone garden terrace seating surrounded by green lawn borders, flowering shrubs, and palms"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="pt-4 px-1 pb-1 space-y-1.5">
                  <p className="text-[11px] uppercase tracking-[0.18em] text-[#8E6F36]">
                    Garden Terraces &amp; Turf Edges
                  </p>
                  <p className="font-editorial text-2xl text-[#101E19]">
                    Calm Outdoor Seating Amidst Greenery
                  </p>
                  <p className="text-xs text-[#344536] leading-relaxed">
                    Natural stone terraces meet trimmed grass borders, tropical palms, and sunlit cottage verandas.
                  </p>
                </div>
              </ClipRevealFrame>

              <EditorialReveal delay={0.18}>
                <div className="border-t border-[#292A25]/15 pt-5 space-y-2">
                  <div className="flex items-center gap-2 text-[#8E6F36]">
                    <Sun className="w-4 h-4" />
                    <span className="text-[11px] uppercase tracking-[0.2em]">
                      Open-Air Calm
                    </span>
                  </div>
                  <p className="text-sm text-[#344536] leading-relaxed">
                    Whether enjoying golden hour across the hillside palms or pausing along quiet lawn borders, the grounds are arranged for unhurried outdoor living.
                  </p>
                </div>
              </EditorialReveal>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION C — WALKWAYS & OUTDOOR SURROUNDINGS (MIDNIGHT FOREST)
         ===================================================================== */}
      <section className="py-20 sm:py-28 bg-[#101E19] text-[#F5F1E8]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end border-b border-[#C6A66A]/20 pb-10">
            <div className="lg:col-span-7 space-y-4">
              <div className="flex items-center gap-3">
                <span className="h-[1px] w-8 bg-[#C6A66A]" />
                <p className="text-[11px] uppercase tracking-[0.26em] text-[#C6A66A] font-medium">
                  02 · Walkways &amp; Outdoor Surroundings
                </p>
              </div>
              <h2 className="font-editorial text-4xl sm:text-5xl text-[#F5F1E8] leading-[1.06] uppercase">
                <WordReveal text="PALM-LINED PATHWAYS & SECLUDED CORNERS." />
              </h2>
            </div>
            <div className="lg:col-span-5">
              <EditorialReveal>
                <p className="text-sm sm:text-base text-[#D9D0BD]/85 leading-relaxed">
                  Curving stone footpaths weave naturally beneath tropical trees, flowering bougainvillea, and elevated cottage decks—connecting quiet outdoor seating corners across the sanctuary.
                </p>
              </EditorialReveal>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Large Pathway Frame */}
            <div className="lg:col-span-6 space-y-6">
              <ClipRevealFrame className="border border-[#C6A66A]/25 bg-[#172B22] p-3">
                <div className="aspect-[4/3] overflow-hidden">
                  <ResilientImage
                    src="/src/assets/images/gol_building_dip_pool_1797176967627.jpg"
                    alt="Stone garden pathway curving between tropical banana plants, palms, flowering shrubs, and shaded wooden pergola seating"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="pt-4 px-2 pb-2 space-y-1">
                  <p className="text-[11px] uppercase tracking-[0.2em] text-[#C6A66A]">
                    Garden Pathways &amp; Foliage
                  </p>
                  <h3 className="font-editorial text-2xl text-[#F5F1E8]">
                    Flagstone Walks &amp; Shaded Pergola Corners
                  </h3>
                  <p className="text-xs text-[#D9D0BD]/80 leading-relaxed pt-1">
                    Curved garden paths lined with palms, potted ferns, and cushioned timber seating invite slow afternoon pauses.
                  </p>
                </div>
              </ClipRevealFrame>
            </div>

            {/* Right Wide Panorama + Cottage Surroundings */}
            <div className="lg:col-span-6 space-y-8 lg:mt-10">
              <ClipRevealFrame delay={0.1} className="border border-[#C6A66A]/25 bg-[#172B22] p-3">
                <div className="aspect-[16/10] overflow-hidden">
                  <ResilientImage
                    src={MEDIA_REGISTRY.heroMain.src}
                    alt="Wide property view of palms, flowering bougainvillea borders, stone paths, and cottages nestled across green grounds"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="pt-4 px-2 pb-2 space-y-1">
                  <p className="text-[11px] uppercase tracking-[0.2em] text-[#C6A66A]">
                    Resort Surroundings
                  </p>
                  <h3 className="font-editorial text-2xl text-[#F5F1E8]">
                    Palm Horizons &amp; Landscaped Grounds
                  </h3>
                  <p className="text-xs text-[#D9D0BD]/80 leading-relaxed pt-1">
                    Golden-hour light filters across palm fronds, stone garden walkways, and tranquil hillside foliage surrounding the retreat.
                  </p>
                </div>
              </ClipRevealFrame>

              <EditorialReveal delay={0.16}>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 border border-[#C6A66A]/20 bg-[#172B22]/65 p-6">
                  <div className="space-y-2">
                    <Trees className="w-4 h-4 text-[#C6A66A]" />
                    <h4 className="font-editorial text-xl text-[#F5F1E8]">
                      Canopy-Integrated Cottages
                    </h4>
                    <p className="text-xs text-[#D9D0BD]/80 leading-relaxed">
                      Elevated timber Tree Cottages and quiet stone terraces preserve mature greenery right outside your veranda.
                    </p>
                  </div>
                  <div className="space-y-2">
                    <Compass className="w-4 h-4 text-[#C6A66A]" />
                    <h4 className="font-editorial text-xl text-[#F5F1E8]">
                      Unhurried Outdoor Pace
                    </h4>
                    <p className="text-xs text-[#D9D0BD]/80 leading-relaxed">
                      Quiet walkways and open-sky lawns give families, couples, and guests room to breathe away from highway traffic.
                    </p>
                  </div>
                </div>
              </EditorialReveal>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION D — NATURE TRAILS & EXPLORATION (STEP OUT. SLOW DOWN. EXPLORE.)
         ===================================================================== */}
      <section className="py-20 sm:py-28 bg-[#EFE9DC] text-[#292A25] border-b border-[#292A25]/10">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7">
              <ClipRevealFrame className="border border-[#292A25]/12 bg-white p-3 sm:p-4">
                <ParallaxFrame className="aspect-[16/11]">
                  <ResilientImage
                    src="/src/assets/images/tree_cottage_veranda_1797176779440.jpg"
                    alt="Sunlit green foliage and winding garden trail viewed from an elevated wooden cottage verandah"
                    className="w-full h-full object-cover"
                  />
                </ParallaxFrame>
                <div className="pt-4 pb-1 px-1 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#344536]">
                  <span className="font-medium text-[#101E19]">
                    Woodland Trail Overlook · Retreat Grounds
                  </span>
                  <span className="text-[11px] uppercase tracking-[0.16em] text-[#8E6F36]">
                    Jealgora Surroundings
                  </span>
                </div>
              </ClipRevealFrame>
            </div>

            <div className="lg:col-span-5 space-y-6">
              <EditorialReveal>
                <div className="flex items-center gap-3">
                  <span className="h-[1px] w-8 bg-[#C6A66A]" />
                  <p className="text-[11px] uppercase tracking-[0.26em] text-[#8E6F36] font-medium">
                    03 · Nature Trails &amp; Exploration
                  </p>
                </div>
              </EditorialReveal>

              <h2 className="font-editorial text-4xl sm:text-5xl text-[#101E19] leading-[1.06] uppercase">
                <WordReveal text="STEP OUT. SLOW DOWN. EXPLORE." />
              </h2>

              <EditorialReveal delay={0.1}>
                <div className="space-y-4 text-sm sm:text-base text-[#344536] leading-relaxed">
                  <p>
                    Beyond the landscaped gardens, village trails extend from the retreat into the surrounding Jealgora countryside—offering a calm, unhurried window into the open rural landscape surrounding Govindpur and Dhanbad.
                  </p>
                  <p>
                    Planned excursions can be coordinated in advance through our Dhanbad hospitality desk to match your group&apos;s pace and stay plans.
                  </p>
                </div>
              </EditorialReveal>

              <EditorialReveal delay={0.16}>
                <div className="border-t border-[#292A25]/15 pt-6 grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 text-[#8E6F36]">
                      <Footprints className="w-4 h-4" />
                      <span className="text-[11px] uppercase tracking-[0.18em]">
                        Countryside Setting
                      </span>
                    </div>
                    <p className="text-xs text-[#344536] leading-relaxed">
                      Village trails linking the retreat grounds with the peaceful Jealgora countryside.
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 text-[#8E6F36]">
                      <Compass className="w-4 h-4" />
                      <span className="text-[11px] uppercase tracking-[0.18em]">
                        Planned Excursions
                      </span>
                    </div>
                    <p className="text-xs text-[#344536] leading-relaxed">
                      Arranged on enquiry with our Dhanbad front desk team.
                    </p>
                  </div>
                </div>
              </EditorialReveal>

              <EditorialReveal delay={0.22}>
                <div className="pt-2 flex flex-wrap items-center gap-4">
                  <MagneticCTA>
                    <button
                      type="button"
                      onClick={() =>
                        onOpenBooking(
                          'Planned Excursions & Jealgora Village Trails'
                        )
                      }
                      className="inline-flex items-center gap-3 px-7 py-4 bg-[#101E19] text-[#F5F1E8] text-xs font-semibold uppercase tracking-[0.2em] hover:bg-[#172B22] transition-colors cursor-pointer"
                    >
                      <span>Enquire for Planned Excursions</span>
                      <ArrowRight className="w-4 h-4 text-[#C6A66A]" />
                    </button>
                  </MagneticCTA>
                </div>
              </EditorialReveal>
            </div>
          </div>

          {/* Supporting Genuine Surrounds + Dedicated Jealgora Village Trail Upload Slot */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8">
            <div className="lg:col-span-7 border border-[#292A25]/12 bg-white p-3">
              <div className="aspect-[16/9] overflow-hidden">
                <ResilientImage
                  src={MEDIA_REGISTRY.treeCottage.src}
                  alt="Elevated timber cottage nestled within green canopy and footpath at Sambodhi Retreat"
                  className="w-full h-full object-cover"
                />
              </div>
              <p className="pt-3 px-1 text-xs text-[#344536]">
                <span className="font-medium text-[#101E19]">
                  Shaded Canopy Footpath
                </span>{' '}
                · Natural foliage border leading toward elevated woodland cottages.
              </p>
            </div>

            <div className="lg:col-span-5 border border-dashed border-[#292A25]/25 bg-[#F5F1E8] p-6 sm:p-8 flex flex-col justify-between">
              <div className="flex items-center justify-between text-[#8E6F36]">
                <span className="text-[11px] uppercase tracking-[0.2em] font-medium">
                  Upload-Ready Slot · Jealgora Trails
                </span>
                <Camera className="w-4 h-4" />
              </div>
              <div className="space-y-2 my-6">
                <h3 className="font-editorial text-2xl text-[#101E19]">
                  Jealgora Countryside Trail Photography
                </h3>
                <p className="text-xs sm:text-sm text-[#344536] leading-relaxed">
                  Dedicated frame held for authentic Jealgora village-trail photography extending beyond the retreat boundary—no unrelated stock landscapes or invented viewpoints used.
                </p>
              </div>
              <div className="border-t border-[#292A25]/12 pt-3 text-[11px] text-[#344536]/80 space-y-1">
                <p className="flex items-center gap-2">
                  <MapPin className="w-3.5 h-3.5 text-[#8E6F36] shrink-0" />
                  <span>{VERIFIED_CONTACT.dhanbad.address}</span>
                </p>
                <p className="flex items-center gap-2 tabular-nums">
                  <Phone className="w-3.5 h-3.5 text-[#8E6F36] shrink-0" />
                  <span>{VERIFIED_CONTACT.dhanbad.phone}</span>
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION E — FULL-WIDTH PHOTOGRAPHY GALLERY & LIGHTBOX
         ===================================================================== */}
      <section className="py-20 sm:py-28 bg-[#F5F1E8] text-[#292A25]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-12">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-[#292A25]/15 pb-8">
            <div className="space-y-3 max-w-2xl">
              <div className="flex items-center gap-3">
                <span className="h-[1px] w-8 bg-[#C6A66A]" />
                <p className="text-[11px] uppercase tracking-[0.26em] text-[#8E6F36] font-medium">
                  04 · Outdoor Photography Gallery
                </p>
              </div>
              <h2 className="font-editorial text-4xl sm:text-5xl text-[#101E19] leading-[1.06] uppercase">
                <WordReveal text="LANDSCAPES, LAWNS & GREEN SURROUNDS." />
              </h2>
            </div>

            <div
              role="tablist"
              aria-label="Filter outdoor photography"
              className="flex flex-wrap items-center gap-2 border border-[#292A25]/15 bg-white p-1.5"
            >
              {(
                [
                  { id: 'all', label: 'All Landscapes' },
                  { id: 'gardens-lawns', label: 'Gardens & Lawns' },
                  { id: 'pathways-surrounds', label: 'Pathways & Surrounds' },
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

          {/* Editorial Masonry-Inspired Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8">
            {filteredGallery.map((item, idx) => (
              <div
                key={item.id}
                className={`${item.aspectClass} group relative overflow-hidden border border-[#292A25]/12 bg-[#101E19]`}
              >
                <button
                  type="button"
                  onClick={() => setLightboxIdx(idx)}
                  aria-label={`Expand outdoor photograph: ${item.title}`}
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

            {/* Upload-Ready Slots for Jealgora Countryside & Seasonal Photography */}
            {activeFilter === 'all' &&
              UPLOAD_READY_NATURE_SLOTS.map((slot) => (
                <div
                  key={slot.id}
                  className="lg:col-span-6 aspect-[16/10] border border-dashed border-[#292A25]/25 bg-[#EFE9DC] p-6 sm:p-8 flex flex-col justify-between"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-[11px] uppercase tracking-[0.2em] text-[#8E6F36] font-medium">
                      {slot.eyebrow}
                    </span>
                    <Camera className="w-4 h-4 text-[#8E6F36]" />
                  </div>
                  <div className="space-y-2 max-w-md">
                    <h3 className="font-editorial text-2xl sm:text-3xl text-[#101E19]">
                      {slot.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#344536] leading-relaxed">
                      {slot.note}
                    </p>
                  </div>
                  <p className="text-[11px] uppercase tracking-[0.18em] text-[#344536]/75 border-t border-[#292A25]/12 pt-3">
                    Verified Dhanbad Property Media Only
                  </p>
                </div>
              ))}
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
                aria-label="Previous outdoor photograph"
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
                aria-label="Next outdoor photograph"
                className="w-10 h-10 border border-[#C6A66A]/40 inline-flex items-center justify-center text-[#F5F1E8] hover:border-[#C6A66A] cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          SECTION F — CLOSING EDITORIAL CTA
         ===================================================================== */}
      <section className="py-24 sm:py-32 bg-[#101E19] text-[#F5F1E8] border-t border-[#C6A66A]/20">
        <div className="max-w-[1160px] mx-auto px-4 sm:px-8 text-center space-y-7">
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
            <WordReveal text="FIND YOUR OWN SPACE TO UNWIND." />
          </h2>

          <EditorialReveal delay={0.1}>
            <p className="text-base sm:text-lg text-[#D9D0BD] max-w-2xl mx-auto leading-relaxed">
              Step into the natural surroundings of Sambodhi Retreat and enjoy a stay shaped by greenery, space and quiet moments.
            </p>
          </EditorialReveal>

          <EditorialReveal delay={0.18}>
            <div className="pt-3 flex flex-wrap items-center justify-center gap-4">
              <MagneticCTA>
                <Link
                  to="/stay"
                  className="inline-flex items-center gap-3 px-7 py-4 bg-[#C6A66A] text-[#101E19] text-xs font-semibold uppercase tracking-[0.2em] hover:bg-[#d7ba84] transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Explore Accommodation</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </MagneticCTA>

              <Link
                to="/experiences"
                className="inline-flex items-center gap-2.5 px-7 py-4 border border-[#C6A66A]/45 text-[#F5F1E8] text-xs uppercase tracking-[0.18em] hover:border-[#C6A66A] hover:bg-[#172B22] transition-colors whitespace-nowrap shrink-0"
              >
                <span>Discover More Experiences</span>
              </Link>

              <button
                type="button"
                onClick={() =>
                  onOpenBooking('Nature & Outdoors · Sambodhi Retreat')
                }
                className="inline-flex items-center gap-2.5 px-7 py-4 border border-[#F5F1E8]/35 text-[#F5F1E8] text-xs uppercase tracking-[0.18em] hover:border-[#C6A66A] hover:text-[#C6A66A] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>Enquire Now</span>
                <ArrowRight className="w-4 h-4 text-[#C6A66A]" />
              </button>
            </div>
          </EditorialReveal>
        </div>
      </section>
    </div>
  );
}
