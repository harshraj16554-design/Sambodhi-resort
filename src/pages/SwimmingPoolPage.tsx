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

interface SwimmingPoolPageProps {
  onOpenBooking: (preselectedRoom?: string) => void;
}

type GalleryFilter = 'all' | 'freeform-pool' | 'plunge-decks';

interface PoolGalleryItem {
  id: string;
  category: 'freeform-pool' | 'plunge-decks';
  eyebrow: string;
  title: string;
  caption: string;
  src: string;
  alt: string;
  aspectClass: string;
}

const POOL_GALLERY_ITEMS: PoolGalleryItem[] = [
  {
    id: 'main-freeform-pool',
    category: 'freeform-pool',
    eyebrow: 'Main Resort Sanctuary',
    title: 'Freeform Swimming Pool & Calm Water Reflections',
    caption:
      'Expansive freeform outdoor pool bordered by palm fronds, stone paving, loungers, and a sheltered timber pavilion.',
    src: MEDIA_REGISTRY.heroMain.src,
    alt: 'Freeform outdoor swimming pool at Sambodhi Retreat framed by palm trees, shaded stone deck loungers, and calm twilight reflections',
    aspectClass: 'lg:col-span-7 aspect-[16/10]',
  },
  {
    id: 'gol-shaded-pergola',
    category: 'plunge-decks',
    eyebrow: 'Select Gol Building Terrace',
    title: 'Shaded Timber Pergola & Turquoise Plunge Water',
    caption:
      'Select Gol Building units open onto stone-paved plunge terraces with cushioned timber pergola seating framed by lush foliage.',
    src: '/src/assets/images/gol_building_dip_pool_1797176967627.jpg',
    alt: 'Turquoise splash dip pool and shaded timber pergola seating beside curved Gol Building suite architecture',
    aspectClass: 'lg:col-span-5 aspect-[4/3] lg:aspect-[10/9]',
  },
  {
    id: 'gol-sun-deck',
    category: 'plunge-decks',
    eyebrow: 'Select Gol Building Terrace',
    title: 'Stone Courtyard Lounger & Private Splash Pool',
    caption:
      'Sunlit stone paving, natural teak loungers, and tropical greenery bordering select private Gol Building dip pools.',
    src: '/src/assets/images/gol_igloo_pool_cottage_1797081513105.jpg',
    alt: 'Stone courtyard terrace with private splash dip pool, wooden sun lounger, and Gol Building cottage surrounded by palms',
    aspectClass: 'lg:col-span-6 aspect-[16/10]',
  },
];

const UPLOAD_READY_SLOTS = [
  {
    id: 'slot-daylight-deck',
    eyebrow: 'Upload-Ready Slot · 01',
    title: 'Main Poolside Deck · Daylight Wide Angle',
    note: 'Reserved for dedicated Sambodhi Retreat Dhanbad main freeform pool daylight photography.',
  },
  {
    id: 'slot-shaded-loungers',
    eyebrow: 'Upload-Ready Slot · 02',
    title: 'Shaded Garden Loungers & Lawn Edge',
    note: 'Reserved for dedicated poolside lounger and tropical lawn edge photography.',
  },
];

export function SwimmingPoolPage({ onOpenBooking }: SwimmingPoolPageProps) {
  const reduceMotion = useReducedMotion();

  // Hero scroll parallax (compositor-friendly transform only)
  const { scrollY } = useScroll();
  const heroBgY = useTransform(scrollY, [0, 800], reduceMotion ? ['0%', '0%'] : ['0%', '14%']);
  const heroScale = useTransform(scrollY, [0, 800], reduceMotion ? [1, 1] : [1.02, 1.09]);

  // Gallery filter & Lightbox state
  const [activeFilter, setActiveFilter] = useState<GalleryFilter>('all');
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const touchStartXRef = useRef<number | null>(null);

  const filteredGallery =
    activeFilter === 'all'
      ? POOL_GALLERY_ITEMS
      : POOL_GALLERY_ITEMS.filter((item) => item.category === activeFilter);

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

  const scrollToExperience = () => {
    document.getElementById('pool-experience')?.scrollIntoView({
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
            src={MEDIA_REGISTRY.heroMain.src}
            alt="Sambodhi Retreat outdoor freeform swimming pool framed by palm trees, stone decking, and calm water reflections"
            priority
            className="w-full h-full object-cover"
          />
        </motion.div>

        {/* Measured Contrast Scrims */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#101E19] via-[#101E19]/62 to-[#101E19]/52" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#101E19]/90 via-[#101E19]/45 to-transparent" />

        <div className="relative z-10 max-w-[1440px] w-full mx-auto px-4 sm:px-8 space-y-8">
          <ExperienceBreadcrumb currentTitle="Swimming Pool" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-end">
            <div className="lg:col-span-8 space-y-5">
              <div className="flex items-center gap-3">
                <span className="h-[1px] w-10 bg-[#C6A66A]" />
                <p className="text-[11px] uppercase tracking-[0.28em] text-[#C6A66A] font-medium">
                  SWIMMING POOL
                </p>
              </div>

              <h1 className="font-editorial text-4xl sm:text-6xl lg:text-[4.5rem] text-[#F5F1E8] leading-[1.03] uppercase">
                <LineReveal
                  lines={['A REFRESHING ESCAPE,', 'SURROUNDED BY NATURE.']}
                />
              </h1>

              <EditorialReveal delay={0.14}>
                <p className="text-base sm:text-lg text-[#D9D0BD] max-w-2xl leading-relaxed">
                  Slow down, step into the water and enjoy a refreshing moment at Sambodhi Retreat.
                </p>
              </EditorialReveal>

              <EditorialReveal delay={0.22}>
                <div className="pt-2 flex flex-wrap items-center gap-4">
                  <MagneticCTA>
                    <button
                      type="button"
                      onClick={scrollToExperience}
                      className="inline-flex items-center gap-3 px-7 py-4 bg-[#C6A66A] text-[#101E19] text-xs font-semibold uppercase tracking-[0.2em] hover:bg-[#d7ba84] transition-colors cursor-pointer"
                    >
                      <span>Explore the Pool</span>
                      <ArrowDown className="w-4 h-4" />
                    </button>
                  </MagneticCTA>

                  <button
                    type="button"
                    onClick={() =>
                      onOpenBooking('Swimming Pool Experience · Dhanbad')
                    }
                    className="inline-flex items-center gap-2.5 px-6 py-4 border border-[#C6A66A]/55 text-[#F5F1E8] text-xs uppercase tracking-[0.18em] hover:border-[#C6A66A] hover:bg-[#172B22] transition-colors cursor-pointer"
                  >
                    <span>Enquire Now</span>
                    <ArrowRight className="w-4 h-4 text-[#C6A66A]" />
                  </button>
                </div>
              </EditorialReveal>
            </div>

            {/* Verified Experience Summary Box */}
            <div className="lg:col-span-4">
              <EditorialReveal delay={0.26}>
                <div className="bg-[#101E19]/84 backdrop-blur-md border border-[#C6A66A]/35 p-6 sm:p-7 space-y-4">
                  <div className="flex items-center justify-between gap-4 border-b border-[#C6A66A]/20 pb-3">
                    <span className="text-[11px] uppercase tracking-[0.22em] text-[#C6A66A]">
                      Poolside Sanctuary
                    </span>
                    <Droplets className="w-4 h-4 text-[#C6A66A]" />
                  </div>
                  <p className="font-editorial text-2xl sm:text-3xl text-[#F5F1E8] leading-snug">
                    Freeform Pool &amp; Shaded Decks
                  </p>
                  <p className="text-xs text-[#D9D0BD]/85 leading-relaxed">
                    Palm-fringed outdoor swimming pool and shaded garden loungers reserved for calm, unhurried afternoons at Sambodhi Retreat, Dhanbad.
                  </p>
                  <p className="pt-1 border-t border-[#C6A66A]/20 text-[11px] uppercase tracking-[0.16em] text-[#D9D0BD]/75">
                    Complimentary Access · Overnight Resort Guests
                  </p>
                </div>
              </EditorialReveal>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION B — POOL EXPERIENCE SECTION (WHERE EVERY MOMENT FEELS REFRESHING)
         ===================================================================== */}
      <section
        id="pool-experience"
        className="py-20 sm:py-28 bg-[#F5F1E8] text-[#292A25] scroll-mt-20"
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            <div className="lg:col-span-5 space-y-7">
              <EditorialReveal>
                <div className="flex items-center gap-3">
                  <span className="h-[1px] w-8 bg-[#C6A66A]" />
                  <p className="text-[11px] uppercase tracking-[0.26em] text-[#C6A66A] font-medium">
                    01 · The Pool Experience
                  </p>
                </div>
              </EditorialReveal>

              <h2 className="font-editorial text-4xl sm:text-5xl text-[#101E19] leading-[1.06] uppercase">
                <WordReveal text="WHERE EVERY MOMENT FEELS REFRESHING" />
              </h2>

              <EditorialReveal delay={0.1}>
                <div className="space-y-4 text-sm sm:text-base text-[#344536] leading-relaxed">
                  <p>
                    Framed by swaying palms and tranquil garden lawns off NH-2 in Dhanbad, the freeform swimming pool anchors the quiet rhythm of Sambodhi Retreat. Whether beginning your morning beside still water reflections or stepping away from the pace of city routines for an unhurried afternoon swim, the atmosphere invites complete ease.
                  </p>
                  <p>
                    Shaded poolside loungers and natural stone decks offer comfortable spaces to pause between swims—surrounded by fresh greenery, natural light, and calm resort architecture.
                  </p>
                </div>
              </EditorialReveal>

              <EditorialReveal delay={0.18}>
                <div className="border-t border-[#292A25]/15 pt-6 grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.2em] text-[#C6A66A]">
                      Pool Character
                    </p>
                    <p className="mt-1.5 font-editorial text-xl text-[#101E19]">
                      Outdoor Freeform Courtyard Pool
                    </p>
                    <p className="mt-1 text-xs text-[#344536] leading-relaxed">
                      Curved open-sky water sanctuary nestled beside tropical foliage and cottages.
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.2em] text-[#C6A66A]">
                      Suite Plunge Option
                    </p>
                    <p className="mt-1.5 font-editorial text-xl text-[#101E19]">
                      Select Gol Building Dip Pools
                    </p>
                    <p className="mt-1 text-xs text-[#344536] leading-relaxed">
                      Private stone-deck splash pools are also available in select{' '}
                      <Link
                        to="/stay/gol-building"
                        className="underline underline-offset-4 text-[#101E19] hover:text-[#C6A66A]"
                      >
                        Gol Building
                      </Link>{' '}
                      suites.
                    </p>
                  </div>
                </div>
              </EditorialReveal>
            </div>

            <div className="lg:col-span-7">
              <ClipRevealFrame className="border border-[#292A25]/12 bg-white p-3 sm:p-4">
                <ParallaxFrame className="aspect-[16/10]">
                  <ResilientImage
                    src={MEDIA_REGISTRY.heroMain.src}
                    alt="Wide view of Sambodhi Retreat outdoor freeform swimming pool surrounded by green lawns, palms, and poolside loungers"
                    className="w-full h-full object-cover"
                  />
                </ParallaxFrame>
                <div className="pt-4 pb-1 px-1 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#344536]">
                  <span className="font-medium text-[#101E19]">
                    Main Freeform Swimming Pool &amp; Courtyard
                  </span>
                  <span className="text-[11px] uppercase tracking-[0.16em] text-[#C6A66A]">
                    Sambodhi Retreat · Dhanbad
                  </span>
                </div>
              </ClipRevealFrame>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION C — POOLSIDE SURROUNDINGS & SHADED DECKS (STAGGERED EDITORIAL)
         ===================================================================== */}
      <section className="py-20 sm:py-28 bg-[#101E19] text-[#F5F1E8]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end border-b border-[#C6A66A]/20 pb-10">
            <div className="lg:col-span-7 space-y-4">
              <div className="flex items-center gap-3">
                <span className="h-[1px] w-8 bg-[#C6A66A]" />
                <p className="text-[11px] uppercase tracking-[0.26em] text-[#C6A66A] font-medium">
                  02 · Surroundings &amp; Shaded Decks
                </p>
              </div>
              <h2 className="font-editorial text-4xl sm:text-5xl text-[#F5F1E8] leading-[1.06] uppercase">
                <WordReveal text="PALM SHADE, STILL WATER & STONE TERRACES." />
              </h2>
            </div>
            <div className="lg:col-span-5">
              <EditorialReveal>
                <p className="text-sm sm:text-base text-[#D9D0BD]/85 leading-relaxed">
                  Every step around the water balances natural light, palm canopy shade, and quiet resort architecture—from the main freeform swimming pool deck to the private splash-pool terraces of select Gol Building residences.
                </p>
              </EditorialReveal>
            </div>
          </div>

          {/* Staggered Asymmetric Editorial Composition (No repetitive card grids) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* Left Dominant Frame — Shaded Pergola & Turquoise Plunge */}
            <div className="lg:col-span-7 space-y-6">
              <ClipRevealFrame className="border border-[#C6A66A]/25 bg-[#172B22] p-3">
                <div className="aspect-[16/11] overflow-hidden">
                  <ResilientImage
                    src="/src/assets/images/gol_building_dip_pool_1797176967627.jpg"
                    alt="Shaded wooden pergola deck with cushioned seating beside turquoise splash dip pool and palm foliage"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="pt-4 px-2 pb-2 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.2em] text-[#C6A66A]">
                      Select Gol Building Plunge Terrace
                    </p>
                    <h3 className="font-editorial text-2xl text-[#F5F1E8] mt-1">
                      Shaded Pergola Lounge &amp; Water Reflections
                    </h3>
                  </div>
                  <Link
                    to="/stay/gol-building"
                    className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.16em] text-[#D9D0BD] hover:text-[#C6A66A] whitespace-nowrap shrink-0"
                  >
                    <span>Explore Gol Suites</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </ClipRevealFrame>

              {/* Horizontal Architectural Callout Row */}
              <EditorialReveal delay={0.1}>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 border border-[#C6A66A]/20 bg-[#172B22]/70 p-6">
                  <div className="space-y-2">
                    <Trees className="w-4 h-4 text-[#C6A66A]" />
                    <h4 className="font-editorial text-xl text-[#F5F1E8]">
                      Natural Garden Framing
                    </h4>
                    <p className="text-xs text-[#D9D0BD]/80 leading-relaxed">
                      Manicured tropical greenery, palm shadows, and warm natural stone surrounds keep poolside afternoons cool and serene.
                    </p>
                  </div>
                  <div className="space-y-2">
                    <Sparkles className="w-4 h-4 text-[#C6A66A]" />
                    <h4 className="font-editorial text-xl text-[#F5F1E8]">
                      Golden Hour Reflections
                    </h4>
                    <p className="text-xs text-[#D9D0BD]/80 leading-relaxed">
                      Late afternoon light mirrors across calm water surfaces alongside warm pavilion lanterns as evening settles over the lawns.
                    </p>
                  </div>
                </div>
              </EditorialReveal>
            </div>

            {/* Right Offset Staggered Column */}
            <div className="lg:col-span-5 lg:mt-16 space-y-8">
              <ClipRevealFrame delay={0.12} className="border border-[#C6A66A]/25 bg-[#172B22] p-3">
                <div className="aspect-[4/3] overflow-hidden">
                  <ResilientImage
                    src="/src/assets/images/gol_igloo_pool_cottage_1797081513105.jpg"
                    alt="Stone terrace lounger and teak seating overlooking a private splash pool surrounded by garden palms"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="pt-4 px-2 pb-2 space-y-1">
                  <p className="text-[11px] uppercase tracking-[0.2em] text-[#C6A66A]">
                    Select Gol Building Plunge Terrace
                  </p>
                  <h3 className="font-editorial text-2xl text-[#F5F1E8]">
                    Stone Sun Deck &amp; Private Lounger Seating
                  </h3>
                  <p className="text-xs text-[#D9D0BD]/75 leading-relaxed pt-1">
                    Authentic stone paving and shaded garden views bordering select splash dip-pool residences.
                  </p>
                </div>
              </ClipRevealFrame>

              {/* Upload-Ready Architectural Slot for Dedicated Main Pool Close-Up */}
              <EditorialReveal delay={0.18}>
                <div className="border border-dashed border-[#C6A66A]/40 bg-[#172B22]/50 p-6 space-y-3">
                  <div className="flex items-center justify-between text-[#C6A66A]">
                    <span className="text-[11px] uppercase tracking-[0.2em]">
                      Main Pool Detail · Upload-Ready Slot
                    </span>
                    <Camera className="w-4 h-4 opacity-80" />
                  </div>
                  <p className="font-editorial text-xl text-[#F5F1E8]">
                    Additional Main Poolside Angle
                  </p>
                  <p className="text-xs text-[#D9D0BD]/75 leading-relaxed">
                    Dedicated frame prepared for authentic Sambodhi Retreat Dhanbad poolside deck or water-level photography upon asset upload—never substituted with unrelated resort imagery.
                  </p>
                </div>
              </EditorialReveal>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION D — VISUAL GALLERY & FULLSCREEN LIGHTBOX
         ===================================================================== */}
      <section className="py-20 sm:py-28 bg-[#F5F1E8] text-[#292A25]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-12">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-[#292A25]/15 pb-8">
            <div className="space-y-3 max-w-2xl">
              <div className="flex items-center gap-3">
                <span className="h-[1px] w-8 bg-[#C6A66A]" />
                <p className="text-[11px] uppercase tracking-[0.26em] text-[#C6A66A] font-medium">
                  03 · Visual Pool Gallery
                </p>
              </div>
              <h2 className="font-editorial text-4xl sm:text-5xl text-[#101E19] leading-[1.06] uppercase">
                <WordReveal text="WATER, LIGHT & GREEN SURROUNDS." />
              </h2>
            </div>

            {/* Clean Architectural Filter Tabs (Zero Pill Clutter) */}
            <div
              role="tablist"
              aria-label="Filter pool photography"
              className="flex flex-wrap items-center gap-2 border border-[#292A25]/15 bg-white p-1.5"
            >
              {(
                [
                  { id: 'all', label: 'All Pool Views' },
                  { id: 'freeform-pool', label: 'Main Freeform Pool' },
                  { id: 'plunge-decks', label: 'Select Suite Plunge Decks' },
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

          {/* Large Editorial Photography Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8">
            {filteredGallery.map((item, idx) => (
              <div
                key={item.id}
                className={`${
                  filteredGallery.length === 1
                    ? 'lg:col-span-12 aspect-[16/9] max-h-[620px]'
                    : item.aspectClass
                } group relative overflow-hidden border border-[#292A25]/12 bg-[#101E19]`}
              >
                <button
                  type="button"
                  onClick={() => setLightboxIdx(idx)}
                  aria-label={`Open fullscreen gallery view: ${item.title}`}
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

                  <div className="absolute inset-x-0 bottom-0 p-5 sm:p-7 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                    <div className="space-y-1 max-w-xl">
                      <p className="text-[11px] uppercase tracking-[0.2em] text-[#C6A66A]">
                        {item.eyebrow}
                      </p>
                      <h3 className="font-editorial text-2xl sm:text-3xl text-[#F5F1E8]">
                        {item.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-[#D9D0BD]/85 leading-relaxed">
                        {item.caption}
                      </p>
                    </div>
                  </div>
                </button>
              </div>
            ))}

            {/* Upload-Ready Photography Slots when viewing All or Main Freeform Pool */}
            {activeFilter !== 'plunge-decks' &&
              UPLOAD_READY_SLOTS.map((slot) => (
                <div
                  key={slot.id}
                  className="lg:col-span-6 aspect-[16/10] border border-dashed border-[#292A25]/25 bg-[#EFE9DC] p-6 sm:p-8 flex flex-col justify-between"
                >
                  <div className="flex items-center justify-between gap-3 text-[#344536]">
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
                  <p className="text-[11px] uppercase tracking-[0.18em] text-[#344536]/70 border-t border-[#292A25]/12 pt-3">
                    Authentic Pool Photography Only · No Substituted Resort Assets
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
                aria-label="Previous pool photograph"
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
                aria-label="Next pool photograph"
                className="w-10 h-10 border border-[#C6A66A]/40 inline-flex items-center justify-center text-[#F5F1E8] hover:border-[#C6A66A] cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          SECTION E — EXPERIENCE DETAILS (VERIFIED FACTS ONLY)
         ===================================================================== */}
      <section className="py-20 sm:py-28 bg-[#D9D0BD]/45 text-[#292A25] border-t border-[#292A25]/10">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-5 space-y-5">
              <div className="flex items-center gap-3">
                <span className="h-[1px] w-8 bg-[#C6A66A]" />
                <p className="text-[11px] uppercase tracking-[0.26em] text-[#8E6F36] font-medium">
                  04 · Experience Details
                </p>
              </div>
              <h2 className="font-editorial text-4xl sm:text-5xl text-[#101E19] leading-[1.06] uppercase">
                Verified Pool &amp; Guest Access Notes.
              </h2>
              <p className="text-sm sm:text-base text-[#344536] leading-relaxed">
                Key facts confirmed for guests visiting Sambodhi Retreat, Dhanbad. For daily access guidance or stay-and-pool enquiries, our front desk team assists directly.
              </p>

              <div className="pt-2 space-y-2 text-xs text-[#344536] border-t border-[#292A25]/12">
                <p className="flex items-start gap-2.5 pt-3">
                  <MapPin className="w-4 h-4 text-[#8E6F36] shrink-0 mt-0.5" />
                  <span>{VERIFIED_CONTACT.dhanbad.address}</span>
                </p>
                <p className="flex items-center gap-2.5 tabular-nums">
                  <Phone className="w-4 h-4 text-[#8E6F36] shrink-0" />
                  <span>
                    {VERIFIED_CONTACT.dhanbad.phone} ·{' '}
                    {VERIFIED_CONTACT.dhanbad.email}
                  </span>
                </p>
              </div>
            </div>

            <div className="lg:col-span-7 bg-[#F5F1E8] border border-[#292A25]/12 p-6 sm:p-10">
              <dl className="divide-y divide-[#292A25]/12 text-sm">
                <div className="py-4 grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <dt className="text-xs uppercase tracking-[0.16em] text-[#344536]/80">
                    Pool Setting
                  </dt>
                  <dd className="sm:col-span-2 font-medium text-[#101E19]">
                    Expansive outdoor freeform swimming pool bordered by palms and manicured gardens
                  </dd>
                </div>

                <div className="py-4 grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <dt className="text-xs uppercase tracking-[0.16em] text-[#344536]/80">
                    Deck &amp; Seating
                  </dt>
                  <dd className="sm:col-span-2 text-[#101E19]">
                    Shaded poolside loungers and natural stone decks with garden views
                  </dd>
                </div>

                <div className="py-4 grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <dt className="text-xs uppercase tracking-[0.16em] text-[#344536]/80">
                    Guest Access
                  </dt>
                  <dd className="sm:col-span-2 text-[#101E19]">
                    <span className="inline-flex items-center gap-2 font-medium">
                      <Check className="w-4 h-4 text-[#8E6F36] shrink-0" />
                      Complimentary for overnight resort accommodation guests
                    </span>
                    <span className="block text-xs text-[#344536] mt-1">
                      Includes guests staying across Tree Cottages, Honeymoon Cottage, Gol Building, Sweets Rooms, and Buddha Heights.
                    </span>
                  </dd>
                </div>

                <div className="py-4 grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <dt className="text-xs uppercase tracking-[0.16em] text-[#344536]/80">
                    Private Plunge Suites
                  </dt>
                  <dd className="sm:col-span-2 text-[#344536]">
                    Select{' '}
                    <Link
                      to="/stay/gol-building"
                      className="text-[#101E19] font-medium underline underline-offset-4 hover:text-[#8E6F36]"
                    >
                      Gol Building
                    </Link>{' '}
                    units feature private splash dip pools in addition to shared main pool access (subject to suite availability).
                  </dd>
                </div>

                <div className="py-4 grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <dt className="text-xs uppercase tracking-[0.16em] text-[#344536]/80">
                    On-Site Assistance
                  </dt>
                  <dd className="sm:col-span-2 text-[#344536]">
                    Current pool access guidelines and seasonal guest notes are confirmed directly by our Dhanbad reception desk upon arrival or reservation enquiry.
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION F — CLOSING EDITORIAL CTA
         ===================================================================== */}
      <section className="py-24 sm:py-32 bg-[#101E19] text-[#F5F1E8] border-t border-[#C6A66A]/20">
        <div className="max-w-[1100px] mx-auto px-4 sm:px-8 text-center space-y-7">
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
            <WordReveal text="MAKE ROOM FOR A LITTLE MORE RELAXATION." />
          </h2>

          <EditorialReveal delay={0.1}>
            <p className="text-base sm:text-lg text-[#D9D0BD] max-w-2xl mx-auto leading-relaxed">
              Discover the refreshing side of Sambodhi Retreat and make your stay a memorable experience.
            </p>
          </EditorialReveal>

          <EditorialReveal delay={0.18}>
            <div className="pt-3 flex flex-wrap items-center justify-center gap-4">
              <MagneticCTA>
                <Link
                  to="/stay"
                  className="inline-flex items-center gap-3 px-7 py-4 bg-[#C6A66A] text-[#101E19] text-xs font-semibold uppercase tracking-[0.2em] hover:bg-[#d7ba84] transition-colors"
                >
                  <span>Explore Accommodation</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </MagneticCTA>

              <button
                type="button"
                onClick={() =>
                  onOpenBooking('Swimming Pool Experience · Sambodhi Retreat')
                }
                className="inline-flex items-center gap-2.5 px-7 py-4 border border-[#C6A66A]/55 text-[#F5F1E8] text-xs uppercase tracking-[0.18em] hover:border-[#C6A66A] hover:bg-[#172B22] transition-colors cursor-pointer"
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
