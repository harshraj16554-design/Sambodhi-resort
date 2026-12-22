import {
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  ArrowRight,
  Camera,
  Check,
  ChevronLeft,
  ChevronRight,
  Compass,
  Expand,
  Orbit,
  SlidersHorizontal,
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
import {
  STAY_COLLECTION_SPECS,
  type StayCategorySpec,
} from '../data/stayExplorerData';
import { ResilientImage } from '../components/ResilientImage';
import {
  ClipRevealFrame,
  EditorialReveal,
  LineReveal,
  MagneticCTA,
  ParallaxFrame,
  SubtleTiltCard,
  WordReveal,
} from '../components/MotionPrimitives';

const LazyStayPanoramaViewer = lazy(() =>
  import('../components/StayPanoramaViewer').then((m) => ({
    default: m.StayPanoramaViewer,
  }))
);

export { AccommodationDetailPage as StayDetailPage } from './AccommodationPages';

interface StayPageProps {
  onOpenBooking: (preselectedRoom?: string) => void;
}

type GalleryFilter =
  | 'All'
  | 'Honeymoon Cottage'
  | 'Tree Cottages'
  | 'Gol Building'
  | 'Sweets Rooms'
  | 'Buddha Heights'
  | 'Resort & Gardens';

interface StayGalleryItem {
  id: string;
  title: string;
  category: Exclude<GalleryFilter, 'All'>;
  subtitle: string;
  media?: MediaAsset;
  placeholderNote?: string;
}

const GALLERY_FILTERS: GalleryFilter[] = [
  'All',
  'Honeymoon Cottage',
  'Tree Cottages',
  'Gol Building',
  'Sweets Rooms',
  'Buddha Heights',
  'Resort & Gardens',
];

const STAY_GALLERY_ITEMS: StayGalleryItem[] = [
  {
    id: 'gal-honeymoon',
    title: 'Pinewood Suite & Pitched Roof',
    category: 'Honeymoon Cottage',
    subtitle: 'Natural pine panelling, vaulted timber ceiling, and garden veranda',
    media: MEDIA_REGISTRY.honeymoonCottage,
  },
  {
    id: 'gal-tree',
    title: 'Elevated Woodland Canopy Deck',
    category: 'Tree Cottages',
    subtitle: 'Timber cottage elevated among mature trees overlooking resort trails',
    media: MEDIA_REGISTRY.treeCottage,
  },
  {
    id: 'gal-gol',
    title: 'Domed Thermal Shell & Dip Pool',
    category: 'Gol Building',
    subtitle: 'Igloo-inspired curved residence with sunlit stone terrace and splash pool',
    media: MEDIA_REGISTRY.golBuilding,
  },
  {
    id: 'gal-sweets-placeholder',
    title: 'Sweets Rooms · Upload-Ready Frame',
    category: 'Sweets Rooms',
    subtitle: 'Dedicated family room photography slot awaiting verified property photos',
    placeholderNote:
      'Sweets Rooms (₹3,500–₹5,000) · Verified room photos are ready to be slotted here without substituting another category image.',
  },
  {
    id: 'gal-buddha-placeholder',
    title: 'Buddha Heights · Upload-Ready Frame',
    category: 'Buddha Heights',
    subtitle: 'Contemporary architectural wing slot awaiting verified interior photos',
    placeholderNote:
      'Buddha Heights (Price on request) · Dedicated wing interiors will appear here once uploaded, with zero stock image substitution.',
  },
  {
    id: 'gal-pool-courtyard',
    title: 'Palm-Bordered Pool Courtyard',
    category: 'Resort & Gardens',
    subtitle: 'Shared outdoor swimming pool steps from cottages and suites',
    media: MEDIA_REGISTRY.heroMain,
  },
  {
    id: 'gal-cafe',
    title: 'Bit & Bits Café Pavilion',
    category: 'Resort & Gardens',
    subtitle: 'Teakwood dining pavilion serving breakfast, brews, and multi-cuisine meals',
    media: MEDIA_REGISTRY.bitBitsCafe,
  },
  {
    id: 'gal-lawn',
    title: 'Manicured Celebration Lawns',
    category: 'Resort & Gardens',
    subtitle: 'Expansive four-acre resort greens surrounding private stays',
    media: MEDIA_REGISTRY.grandLawnEvents,
  },
];

function UploadReadyVisualSlot({
  order,
  title,
  note,
  dark = false,
  className = '',
}: {
  order: string;
  title: string;
  note: string;
  dark?: boolean;
  className?: string;
}) {
  return (
    <div
      className={`relative overflow-hidden border flex flex-col justify-between p-6 sm:p-8 ${
        dark
          ? 'bg-[#101E19] border-[#C6A66A]/35 text-[#F5F1E8]'
          : 'bg-[#172B22] border-[#C6A66A]/40 text-[#F5F1E8]'
      } ${className}`}
    >
      {/* Subtle architectural grid lines */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(198,166,106,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(198,166,106,0.22) 1px, transparent 1px)',
          backgroundSize: '44px 44px',
        }}
      />
      <div className="relative flex items-center justify-between gap-3">
        <span className="text-[10px] uppercase tracking-[0.24em] text-[#C6A66A]">
          {order} · Upload-Ready Media Slot
        </span>
        <Camera className="w-4 h-4 text-[#C6A66A]/80 shrink-0" />
      </div>

      <div className="relative my-auto py-8 space-y-3 max-w-md">
        <p className="font-editorial text-2xl sm:text-3xl text-[#F5F1E8] leading-snug">
          {title}
        </p>
        <p className="text-xs sm:text-sm text-[#D9D0BD]/85 leading-relaxed">{note}</p>
      </div>

      <div className="relative pt-4 border-t border-[#C6A66A]/20 flex items-center justify-between text-[10px] uppercase tracking-[0.2em] text-[#D9D0BD]/75">
        <span>2:1 360° Panorama Slot Below</span>
        <span className="text-[#C6A66A]">Dhanbad Property</span>
      </div>
    </div>
  );
}

export function StayPage({ onOpenBooking }: StayPageProps) {
  const { pathname } = useLocation();
  const stayBasePath = pathname.startsWith('/accommodation') ? '/accommodation' : '/stay';
  const reduceMotion = useReducedMotion();

  // Parallax for Hero
  const heroRef = useRef<HTMLElement>(null);
  const { scrollY } = useScroll();
  const heroBgY = useTransform(scrollY, [0, 800], reduceMotion ? ['0%', '0%'] : ['0%', '14%']);
  const heroScale = useTransform(scrollY, [0, 800], reduceMotion ? [1, 1] : [1.02, 1.1]);

  // Lazy-loaded 360° Explorer State
  const [explorerOpen, setExplorerOpen] = useState(false);
  const [activeTourSlug, setActiveTourSlug] = useState<string>('honeymoon-cottage');

  // Interactive Comparison Matrix State (2 to 3 categories)
  const [comparedSlugs, setComparedSlugs] = useState<string[]>([
    'honeymoon-cottage',
    'tree-cottages',
    'gol-building',
  ]);
  const [compareNotice, setCompareNotice] = useState<string | null>(null);

  // Gallery Filter & Lightbox State
  const [galleryFilter, setGalleryFilter] = useState<GalleryFilter>('All');
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const touchStartXRef = useRef<number | null>(null);

  const specBySlug = useMemo(() => {
    const map = new Map<string, StayCategorySpec>();
    for (const item of STAY_COLLECTION_SPECS) {
      map.set(item.slug, item);
    }
    return map;
  }, []);

  const honeymoon = specBySlug.get('honeymoon-cottage')!;
  const sweets = specBySlug.get('sweets-rooms')!;
  const tree = specBySlug.get('tree-cottages')!;
  const gol = specBySlug.get('gol-building')!;
  const buddha = specBySlug.get('buddha-heights')!;

  const openTourForCategory = useCallback((slug: string) => {
    setActiveTourSlug(slug);
    setExplorerOpen(true);
    window.setTimeout(() => {
      document.getElementById('stay-explorer-360')?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }, 60);
  }, []);

  const toggleComparedSlug = useCallback((slug: string) => {
    setCompareNotice(null);
    setComparedSlugs((prev) => {
      if (prev.includes(slug)) {
        if (prev.length <= 2) {
          setCompareNotice('Keep at least 2 categories selected to compare side by side.');
          return prev;
        }
        return prev.filter((s) => s !== slug);
      }
      if (prev.length >= 3) {
        setCompareNotice('Showing up to 3 stays simultaneously — replaced the earliest selection.');
        return [...prev.slice(1), slug];
      }
      return [...prev, slug];
    });
  }, []);

  const comparedCategories = useMemo(
    () =>
      comparedSlugs
        .map((slug) => specBySlug.get(slug))
        .filter((item): item is StayCategorySpec => Boolean(item)),
    [comparedSlugs, specBySlug]
  );

  const filteredGallery = useMemo(() => {
    if (galleryFilter === 'All') return STAY_GALLERY_ITEMS;
    return STAY_GALLERY_ITEMS.filter((item) => item.category === galleryFilter);
  }, [galleryFilter]);

  const lightboxMediaItems = useMemo(
    () => filteredGallery.filter((item) => Boolean(item.media)),
    [filteredGallery]
  );

  const activeLightboxItem =
    lightboxIdx !== null ? lightboxMediaItems[lightboxIdx] ?? null : null;

  // Lightbox keyboard navigation
  useEffect(() => {
    if (lightboxIdx === null || lightboxMediaItems.length === 0) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxIdx(null);
      } else if (e.key === 'ArrowRight') {
        setLightboxIdx((i) =>
          i === null ? null : (i + 1) % lightboxMediaItems.length
        );
      } else if (e.key === 'ArrowLeft') {
        setLightboxIdx((i) =>
          i === null ? null : (i - 1 + lightboxMediaItems.length) % lightboxMediaItems.length
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxIdx, lightboxMediaItems.length]);

  const scrollToCollection = () => {
    document.getElementById('stay-collection')?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  };

  return (
    <div className="bg-[#F5F1E8] text-[#292A25] overflow-x-clip">
      {/* =====================================================================
          SECTION A — ACCOMMODATION HERO (MIDNIGHT FOREST LUXURY)
         ===================================================================== */}
      <section
        ref={heroRef}
        className="relative min-h-[92svh] flex flex-col justify-end pt-32 pb-12 sm:pb-16 overflow-hidden bg-[#101E19] text-[#F5F1E8]"
      >
        <motion.div
          style={reduceMotion ? undefined : { y: heroBgY, scale: heroScale }}
          className="absolute inset-[-3%] w-[106%] h-[108%] pointer-events-none"
        >
          <ResilientImage
            src={MEDIA_REGISTRY.heroMain.src}
            alt="Sambodhi Retreat timber cottages and palm-fringed courtyard pool at dusk"
            priority
            className="w-full h-full object-cover"
          />
        </motion.div>

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#101E19] via-[#101E19]/62 to-[#101E19]/68" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#101E19]/88 via-[#101E19]/42 to-transparent" />

        <div className="relative z-10 max-w-[1440px] w-full mx-auto px-4 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-end">
            <div className="lg:col-span-8 space-y-6">
              <div className="flex items-center gap-3">
                <span className="h-[1px] w-10 bg-[#C6A66A]" />
                <p className="text-[11px] uppercase tracking-[0.28em] text-[#C6A66A] font-medium">
                  THE STAY COLLECTION
                </p>
              </div>

              <h1 className="font-editorial text-4xl sm:text-6xl lg:text-7xl text-[#F5F1E8] leading-[1.03] tracking-[0.01em] uppercase">
                <LineReveal lines={['FIND YOUR PLACE', 'TO UNWIND.']} />
              </h1>

              <EditorialReveal delay={0.14}>
                <p className="text-base sm:text-lg text-[#D9D0BD] max-w-2xl leading-relaxed">
                  Discover distinctive stays, thoughtfully designed for comfort, relaxation and connection with nature.
                </p>
              </EditorialReveal>

              <EditorialReveal delay={0.22}>
                <div className="pt-2 flex flex-wrap items-center gap-4">
                  <MagneticCTA>
                    <button
                      type="button"
                      onClick={scrollToCollection}
                      className="inline-flex items-center gap-3 px-7 py-4 bg-[#C6A66A] text-[#101E19] text-xs font-semibold uppercase tracking-[0.2em] hover:bg-[#d7ba84] transition-colors cursor-pointer"
                    >
                      <span>EXPLORE ACCOMMODATION</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </MagneticCTA>

                  <button
                    type="button"
                    onClick={() => openTourForCategory('honeymoon-cottage')}
                    className="inline-flex items-center gap-2.5 px-6 py-4 border border-[#C6A66A]/45 text-[#F5F1E8] text-xs uppercase tracking-[0.18em] hover:border-[#C6A66A] hover:bg-[#172B22] transition-colors cursor-pointer"
                  >
                    <Orbit className="w-4 h-4 text-[#C6A66A]" />
                    <span>Launch 360° Tour</span>
                  </button>
                </div>
              </EditorialReveal>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION B — ACCOMMODATION COLLECTION (ARCHITECTURAL EDITORIAL FLOW)
         ===================================================================== */}
      <section id="stay-collection" className="py-20 sm:py-28 bg-[#F5F1E8]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-20 sm:space-y-28">
          {/* Collection Section Intro */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end border-b border-[#292A25]/15 pb-10">
            <div className="lg:col-span-7 space-y-3">
              <p className="text-[11px] uppercase tracking-[0.26em] text-[#C6A66A] font-medium">
                01 · The Five Categories
              </p>
              <h2 className="font-editorial text-4xl sm:text-5xl lg:text-6xl text-[#101E19] leading-[1.06]">
                <WordReveal text="Crafted Around Calm Materials & Resort Greenery." />
              </h2>
            </div>
            <div className="lg:col-span-5">
              <EditorialReveal>
                <p className="text-sm sm:text-base text-[#344536] leading-relaxed">
                  From pyramid pinewood interiors and woodland elevations to domed splash-pool residences, each category offers its own architectural character across our manicured Dhanbad grounds.
                </p>
              </EditorialReveal>
            </div>
          </div>

          {/* -----------------------------------------------------------------
              01. HONEYMOON COTTAGE — Full-Bleed Asymmetric Editorial Showcase
             ----------------------------------------------------------------- */}
          <article
            id={`stay-${honeymoon.slug}`}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center"
          >
            <div className="lg:col-span-7">
              <ClipRevealFrame className="border border-[#292A25]/15 bg-[#D9D0BD]">
                <ParallaxFrame className="aspect-[16/10]">
                  <ResilientImage
                    src={honeymoon.primaryMedia!.src}
                    alt={honeymoon.primaryMedia!.alt}
                    caption={honeymoon.primaryMedia!.caption}
                    showCaption
                    className="w-full h-full object-cover"
                  />
                </ParallaxFrame>
              </ClipRevealFrame>
            </div>

            <div className="lg:col-span-5 space-y-6">
              <EditorialReveal className="space-y-4">
                <div className="flex items-center justify-between border-b border-[#292A25]/12 pb-3">
                  <span className="text-[11px] uppercase tracking-[0.24em] text-[#C6A66A] font-medium">
                    {honeymoon.order} · {honeymoon.descriptor}
                  </span>
                  <span className="font-editorial text-2xl text-[#101E19] tabular-nums">
                    {honeymoon.startingRate}
                  </span>
                </div>

                <h3 className="font-editorial text-4xl sm:text-5xl text-[#101E19] leading-[1.06]">
                  {honeymoon.name}
                </h3>

                <p className="text-sm sm:text-base text-[#344536] leading-relaxed">
                  {honeymoon.shortDescription}
                </p>

                <dl className="grid grid-cols-2 gap-4 pt-2 border-t border-[#292A25]/10 text-xs">
                  <div>
                    <dt className="uppercase tracking-[0.16em] text-[#344536]/80">Occupancy</dt>
                    <dd className="mt-1 font-medium text-[#101E19]">{honeymoon.occupancy}</dd>
                  </div>
                  <div>
                    <dt className="uppercase tracking-[0.16em] text-[#344536]/80">Architecture</dt>
                    <dd className="mt-1 font-medium text-[#101E19]">
                      Pyramid pinewood & brick-corbelled walls
                    </dd>
                  </div>
                </dl>

                <ul className="grid grid-cols-2 gap-x-4 gap-y-2 pt-2 text-xs text-[#344536]">
                  {honeymoon.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2">
                      <Check className="w-3.5 h-3.5 text-[#C6A66A] shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>

                <div className="pt-4 flex flex-wrap items-center gap-3">
                  <Link
                    to={`${stayBasePath}/${honeymoon.slug}`}
                    className="inline-flex items-center gap-2 px-6 py-3.5 bg-[#101E19] text-[#F5F1E8] text-[11px] font-semibold uppercase tracking-[0.18em] hover:bg-[#172B22] transition-colors"
                  >
                    <span>Explore Room</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => openTourForCategory(honeymoon.slug)}
                    className="inline-flex items-center gap-2 px-5 py-3.5 border border-[#101E19]/30 text-[#101E19] text-[11px] font-medium uppercase tracking-[0.18em] hover:border-[#101E19] transition-colors cursor-pointer"
                  >
                    <Orbit className="w-3.5 h-3.5 text-[#C6A66A]" />
                    <span>View 360° Tour</span>
                  </button>
                </div>
              </EditorialReveal>
            </div>
          </article>

          {/* -----------------------------------------------------------------
              02. SWEETS ROOMS & 03. TREE COTTAGES — Staggered Asymmetric Pair
             ----------------------------------------------------------------- */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            {/* 02. Sweets Rooms (Honest Upload-Ready Slot + Family Room Specs) */}
            <article id={`stay-${sweets.slug}`} className="lg:col-span-5 lg:mt-14">
              <SubtleTiltCard className="bg-white border border-[#292A25]/12 flex flex-col">
                <UploadReadyVisualSlot
                  order={sweets.order}
                  title={sweets.placeholderTitle ?? 'Sweets Rooms Photography'}
                  note={sweets.placeholderNote ?? sweets.shortDescription}
                  className="aspect-[4/3]"
                />

                <div className="p-6 sm:p-8 space-y-5">
                  <div className="flex items-baseline justify-between gap-3 border-b border-[#292A25]/10 pb-3">
                    <span className="text-[11px] uppercase tracking-[0.22em] text-[#C6A66A] font-medium">
                      {sweets.order} · {sweets.descriptor}
                    </span>
                    <span className="font-editorial text-2xl text-[#101E19] tabular-nums">
                      {sweets.startingRate}
                    </span>
                  </div>

                  <h3 className="font-editorial text-3xl sm:text-4xl text-[#101E19]">
                    {sweets.name}
                  </h3>

                  <p className="text-sm text-[#344536] leading-relaxed">
                    {sweets.shortDescription}
                  </p>

                  <div className="flex items-center gap-2 text-xs text-[#344536] pt-1">
                    <Users className="w-3.5 h-3.5 text-[#C6A66A]" />
                    <span>{sweets.occupancy} · {sweets.rateNote}</span>
                  </div>

                  <div className="pt-2 flex flex-wrap gap-3">
                    <Link
                      to={`${stayBasePath}/${sweets.slug}`}
                      className="flex-1 min-w-[140px] py-3 px-4 text-center bg-[#101E19] text-[#F5F1E8] text-[11px] font-semibold uppercase tracking-[0.16em] hover:bg-[#172B22] transition-colors"
                    >
                      Explore Room
                    </Link>
                    <button
                      type="button"
                      onClick={() => openTourForCategory(sweets.slug)}
                      className="flex-1 min-w-[140px] py-3 px-4 inline-flex items-center justify-center gap-2 border border-[#101E19]/30 text-[#101E19] text-[11px] font-medium uppercase tracking-[0.16em] hover:border-[#101E19] transition-colors cursor-pointer"
                    >
                      <Orbit className="w-3.5 h-3.5 text-[#C6A66A]" />
                      <span>View 360° Tour</span>
                    </button>
                  </div>
                </div>
              </SubtleTiltCard>
            </article>

            {/* 03. Tree Cottages (Elevated Woodland Feature) */}
            <article id={`stay-${tree.slug}`} className="lg:col-span-7">
              <SubtleTiltCard className="bg-[#172B22] text-[#F5F1E8] border border-[#C6A66A]/25">
                <ClipRevealFrame className="aspect-[16/10] overflow-hidden bg-[#101E19]">
                  <ResilientImage
                    src={tree.primaryMedia!.src}
                    alt={tree.primaryMedia!.alt}
                    caption={tree.primaryMedia!.caption}
                    showCaption
                    className="w-full h-full object-cover"
                  />
                </ClipRevealFrame>

                <div className="p-6 sm:p-10 space-y-6">
                  <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-[#C6A66A]/20 pb-4">
                    <span className="text-[11px] uppercase tracking-[0.24em] text-[#C6A66A]">
                      {tree.order} · {tree.descriptor}
                    </span>
                    <span className="font-editorial text-3xl text-[#F5F1E8] tabular-nums">
                      {tree.startingRate}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
                    <div className="md:col-span-7 space-y-3">
                      <h3 className="font-editorial text-4xl sm:text-5xl text-[#F5F1E8]">
                        {tree.name}
                      </h3>
                      <p className="text-sm sm:text-base text-[#D9D0BD] leading-relaxed">
                        {tree.shortDescription}
                      </p>
                      <p className="text-xs text-[#C6A66A]/90 pt-1">
                        {tree.occupancy} · {tree.architectureNote}
                      </p>
                    </div>

                    <ul className="md:col-span-5 space-y-2 text-xs text-[#D9D0BD] border-t md:border-t-0 md:border-l border-[#C6A66A]/20 pt-4 md:pt-0 md:pl-6">
                      {tree.features.map((feat) => (
                        <li key={feat} className="flex items-start gap-2">
                          <Check className="w-3.5 h-3.5 text-[#C6A66A] shrink-0 mt-0.5" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-2 flex flex-wrap items-center gap-3">
                    <Link
                      to={`${stayBasePath}/${tree.slug}`}
                      className="inline-flex items-center gap-2 px-6 py-3.5 bg-[#C6A66A] text-[#101E19] text-[11px] font-semibold uppercase tracking-[0.18em] hover:bg-[#d7ba84] transition-colors"
                    >
                      <span>Explore Room</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => openTourForCategory(tree.slug)}
                      className="inline-flex items-center gap-2 px-5 py-3.5 border border-[#C6A66A]/45 text-[#F5F1E8] text-[11px] font-medium uppercase tracking-[0.18em] hover:border-[#C6A66A] transition-colors cursor-pointer"
                    >
                      <Orbit className="w-3.5 h-3.5 text-[#C6A66A]" />
                      <span>View 360° Tour</span>
                    </button>
                  </div>
                </div>
              </SubtleTiltCard>
            </article>
          </div>

          {/* -----------------------------------------------------------------
              04. GOL BUILDING — Midnight Forest Reverse Architectural Showcase
             ----------------------------------------------------------------- */}
          <article
            id={`stay-${gol.slug}`}
            className="bg-[#101E19] text-[#F5F1E8] border border-[#C6A66A]/30 grid grid-cols-1 lg:grid-cols-12 items-stretch"
          >
            <div className="lg:col-span-5 p-7 sm:p-11 flex flex-col justify-between gap-6 order-2 lg:order-1">
              <div className="space-y-5">
                <div className="flex items-baseline justify-between gap-3 border-b border-[#C6A66A]/20 pb-3">
                  <span className="text-[11px] uppercase tracking-[0.24em] text-[#C6A66A]">
                    {gol.order} · {gol.descriptor}
                  </span>
                  <span className="font-editorial text-2xl sm:text-3xl text-[#F5F1E8] tabular-nums">
                    {gol.startingRate}
                  </span>
                </div>

                <h3 className="font-editorial text-4xl sm:text-5xl text-[#F5F1E8] leading-[1.06]">
                  {gol.name}
                </h3>

                <p className="text-sm sm:text-base text-[#D9D0BD] leading-relaxed">
                  {gol.shortDescription}
                </p>

                <div className="space-y-2.5 pt-2">
                  <p className="text-[10px] uppercase tracking-[0.2em] text-[#C6A66A]">
                    Available Configurations
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2.5">
                    {gol.variants.map((variant) => (
                      <div
                        key={variant.id}
                        className="p-3.5 bg-[#172B22] border border-[#C6A66A]/20 text-xs space-y-1"
                      >
                        <p className="text-[#F5F1E8] font-medium">{variant.name}</p>
                        <p className="text-[#D9D0BD]/80">{variant.note}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="pt-4 flex flex-wrap items-center gap-3">
                <Link
                  to={`${stayBasePath}/${gol.slug}`}
                  className="inline-flex items-center gap-2 px-6 py-3.5 bg-[#C6A66A] text-[#101E19] text-[11px] font-semibold uppercase tracking-[0.18em] hover:bg-[#d7ba84] transition-colors"
                >
                  <span>Explore Room</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <button
                  type="button"
                  onClick={() => openTourForCategory(gol.slug)}
                  className="inline-flex items-center gap-2 px-5 py-3.5 border border-[#C6A66A]/45 text-[#F5F1E8] text-[11px] font-medium uppercase tracking-[0.18em] hover:border-[#C6A66A] transition-colors cursor-pointer"
                >
                  <Orbit className="w-3.5 h-3.5 text-[#C6A66A]" />
                  <span>View 360° Tour</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-7 order-1 lg:order-2 min-h-[300px] sm:min-h-[420px]">
              <ClipRevealFrame className="w-full h-full">
                <ResilientImage
                  src={gol.primaryMedia!.src}
                  alt={gol.primaryMedia!.alt}
                  caption={gol.primaryMedia!.caption}
                  showCaption
                  className="w-full h-full object-cover"
                />
              </ClipRevealFrame>
            </div>
          </article>

          {/* -----------------------------------------------------------------
              05. BUDDHA HEIGHTS — Editorial Pavilion & Honest Upload-Ready Slot
             ----------------------------------------------------------------- */}
          <article
            id={`stay-${buddha.slug}`}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center bg-[#D9D0BD]/45 border border-[#292A25]/12 p-6 sm:p-10 lg:p-12"
          >
            <div className="lg:col-span-6">
              <UploadReadyVisualSlot
                order={buddha.order}
                title={buddha.placeholderTitle ?? 'Buddha Heights Wing Photography'}
                note={buddha.placeholderNote ?? buddha.shortDescription}
                dark
                className="aspect-[16/10]"
              />
            </div>

            <div className="lg:col-span-6 space-y-5">
              <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-[#292A25]/12 pb-3">
                <span className="text-[11px] uppercase tracking-[0.24em] text-[#C6A66A] font-semibold">
                  {buddha.order} · {buddha.descriptor}
                </span>
                <span className="font-editorial text-2xl sm:text-3xl text-[#101E19]">
                  {buddha.startingRate}
                </span>
              </div>

              <h3 className="font-editorial text-4xl sm:text-5xl text-[#101E19]">
                {buddha.name}
              </h3>

              <p className="text-sm sm:text-base text-[#344536] leading-relaxed">
                {buddha.shortDescription}
              </p>

              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs text-[#344536]">
                {buddha.features.map((feat) => (
                  <li key={feat} className="flex items-start gap-2">
                    <Check className="w-3.5 h-3.5 text-[#C6A66A] shrink-0 mt-0.5" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>

              <p className="text-xs text-[#344536]/85 italic">
                {buddha.occupancy} · {buddha.rateNote}
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-3">
                <Link
                  to={`${stayBasePath}/${buddha.slug}`}
                  className="inline-flex items-center gap-2 px-6 py-3.5 bg-[#101E19] text-[#F5F1E8] text-[11px] font-semibold uppercase tracking-[0.18em] hover:bg-[#172B22] transition-colors"
                >
                  <span>Explore Room</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <button
                  type="button"
                  onClick={() => openTourForCategory(buddha.slug)}
                  className="inline-flex items-center gap-2 px-5 py-3.5 border border-[#101E19]/35 text-[#101E19] text-[11px] font-medium uppercase tracking-[0.18em] hover:border-[#101E19] transition-colors cursor-pointer"
                >
                  <Orbit className="w-3.5 h-3.5 text-[#C6A66A]" />
                  <span>View 360° Tour</span>
                </button>
              </div>
            </div>
          </article>
        </div>
      </section>

      {/* =====================================================================
          SECTION C — IMMERSIVE 360° ACCOMMODATION EXPLORER (LAZY-LOADED)
         ===================================================================== */}
      <section
        id="stay-explorer-360"
        className="py-20 sm:py-28 bg-[#101E19] text-[#F5F1E8] border-y border-[#C6A66A]/20"
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-7 space-y-3">
              <p className="text-[11px] uppercase tracking-[0.26em] text-[#C6A66A]">
                02 · Photographic 360° Panorama & Gallery Stage
              </p>
              <h2 className="font-editorial text-4xl sm:text-5xl lg:text-6xl text-[#F5F1E8] leading-[1.06]">
                Explore Every Space in 360°.
              </h2>
            </div>
            <div className="lg:col-span-5">
              <p className="text-sm sm:text-base text-[#D9D0BD] leading-relaxed">
                Browse verified room photographs by category and inspect genuine 2:1 equirectangular panoramas with smooth mouse or touch drag, ceiling-to-floor tilt, zoom controls, and fullscreen mode.
              </p>
            </div>
          </div>

          {!explorerOpen ? (
            <div className="bg-[#172B22] border border-[#C6A66A]/35 p-6 sm:p-10 lg:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-7 space-y-6">
                <div className="inline-flex items-center gap-2.5 text-[11px] uppercase tracking-[0.22em] text-[#C6A66A]">
                  <Compass className="w-4 h-4" />
                  <span>2D Photographic 360° Viewer · Ready to Launch</span>
                </div>
                <h3 className="font-editorial text-3xl sm:text-4xl text-[#F5F1E8]">
                  Select a Category to Enter the Room Viewer
                </h3>
                <p className="text-sm text-[#D9D0BD]/90 leading-relaxed max-w-xl">
                  Explore genuine category photography cleanly without artificial distortion, or preview any 2:1 equirectangular room panorama in ultra-smooth 360° horizontal and 180° vertical view.
                </p>

                <div className="flex flex-wrap gap-2.5">
                  {STAY_COLLECTION_SPECS.map((cat) => {
                    const selected = activeTourSlug === cat.slug;
                    return (
                      <button
                        key={cat.slug}
                        type="button"
                        onClick={() => setActiveTourSlug(cat.slug)}
                        className={`px-4 py-2.5 text-[11px] uppercase tracking-[0.15em] border transition-colors cursor-pointer ${
                          selected
                            ? 'bg-[#C6A66A] text-[#101E19] border-[#C6A66A] font-semibold'
                            : 'bg-[#101E19] text-[#D9D0BD] border-[#C6A66A]/25 hover:border-[#C6A66A]/70'
                        }`}
                      >
                        {cat.name}
                      </button>
                    );
                  })}
                </div>

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => setExplorerOpen(true)}
                    className="inline-flex items-center gap-3 px-7 py-4 bg-[#C6A66A] text-[#101E19] text-xs font-semibold uppercase tracking-[0.2em] hover:bg-[#d7ba84] transition-colors cursor-pointer"
                  >
                    <Orbit className="w-4 h-4" />
                    <span>Launch 360° Explorer</span>
                  </button>
                </div>
              </div>

              <div className="lg:col-span-5">
                {(() => {
                  const previewCat = specBySlug.get(activeTourSlug) ?? honeymoon;
                  return previewCat.hasVerifiedPhoto && previewCat.primaryMedia ? (
                    <div className="relative aspect-[4/3] overflow-hidden border border-[#C6A66A]/35 bg-[#101E19]">
                      <ResilientImage
                        src={previewCat.primaryMedia.src}
                        alt={previewCat.primaryMedia.alt}
                        className="w-full h-full object-cover opacity-85"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#101E19] via-transparent to-transparent" />
                      <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between gap-2">
                        <div>
                          <p className="text-[10px] uppercase tracking-[0.2em] text-[#C6A66A]">
                            {previewCat.tourStatusLabel}
                          </p>
                          <p className="font-editorial text-2xl text-[#F5F1E8]">
                            {previewCat.name}
                          </p>
                        </div>
                        <span className="text-xs text-[#D9D0BD] tabular-nums">
                          {previewCat.startingRate}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <UploadReadyVisualSlot
                      order={previewCat.order}
                      title={previewCat.name}
                      note={`${previewCat.tourStatusLabel} — Launch to browse verified category views and test 2:1 panorama captures.`}
                      dark
                      className="aspect-[4/3]"
                    />
                  );
                })()}
              </div>
            </div>
          ) : (
            <Suspense
              fallback={
                <div className="h-[520px] bg-[#172B22] border border-[#C6A66A]/30 flex flex-col items-center justify-center gap-3 text-center px-6">
                  <Orbit className="w-7 h-7 text-[#C6A66A] animate-spin" />
                  <p className="text-xs uppercase tracking-[0.22em] text-[#D9D0BD]">
                    Opening 360° Photographic Room Viewer...
                  </p>
                </div>
              }
            >
              <LazyStayPanoramaViewer
                categories={STAY_COLLECTION_SPECS}
                selectedSlug={activeTourSlug}
                onSelectCategory={(slug) => setActiveTourSlug(slug)}
                onCheckAvailability={(roomName) => onOpenBooking(roomName)}
                onClose={() => setExplorerOpen(false)}
              />
            </Suspense>
          )}
        </div>
      </section>

      {/* =====================================================================
          SECTION D — COMPARE YOUR STAY (SIDE-BY-SIDE SELECTOR)
         ===================================================================== */}
      <section id="compare-stay" className="py-20 sm:py-28 bg-[#F5F1E8] text-[#292A25]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-[#292A25]/12 pb-8">
            <div className="space-y-3 max-w-2xl">
              <div className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.24em] text-[#C6A66A] font-medium">
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>03 · Compare Your Stay</span>
              </div>
              <h2 className="font-editorial text-4xl sm:text-5xl text-[#101E19] leading-[1.06]">
                Compare Categories Side by Side.
              </h2>
              <p className="text-sm text-[#344536] leading-relaxed">
                Toggle between 2 or 3 categories below to compare starting tariffs, architectural setting, occupancy, and confirmed resort amenities.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {STAY_COLLECTION_SPECS.map((cat) => {
                const isSelected = comparedSlugs.includes(cat.slug);
                return (
                  <button
                    key={cat.slug}
                    type="button"
                    onClick={() => toggleComparedSlug(cat.slug)}
                    aria-pressed={isSelected}
                    className={`px-4 py-2.5 text-[11px] uppercase tracking-[0.15em] border transition-colors cursor-pointer inline-flex items-center gap-2 ${
                      isSelected
                        ? 'bg-[#101E19] text-[#F5F1E8] border-[#101E19]'
                        : 'bg-white text-[#344536] border-[#292A25]/20 hover:border-[#101E19]'
                    }`}
                  >
                    {isSelected && <Check className="w-3.5 h-3.5 text-[#C6A66A]" />}
                    <span>{cat.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {compareNotice && (
            <p className="text-xs uppercase tracking-[0.16em] text-[#344536] bg-[#D9D0BD]/50 border border-[#C6A66A]/40 px-4 py-2.5">
              {compareNotice}
            </p>
          )}

          {/* Responsive Comparison Columns */}
          <div
            className={`grid grid-cols-1 gap-6 ${
              comparedCategories.length === 2 ? 'md:grid-cols-2' : 'md:grid-cols-3'
            }`}
          >
            {comparedCategories.map((cat) => (
              <div
                key={cat.slug}
                className="bg-white border border-[#292A25]/12 flex flex-col justify-between"
              >
                <div>
                  {/* Photo or Upload-Ready Slot */}
                  {cat.hasVerifiedPhoto && cat.primaryMedia ? (
                    <div className="aspect-[16/10] overflow-hidden bg-[#D9D0BD]">
                      <ResilientImage
                        src={cat.primaryMedia.src}
                        alt={cat.primaryMedia.alt}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ) : (
                    <UploadReadyVisualSlot
                      order={cat.order}
                      title={`${cat.name} Photo Pending`}
                      note="Dedicated category photography slot — intentionally un-substituted."
                      className="aspect-[16/10]"
                    />
                  )}

                  <div className="p-6 space-y-5">
                    <div className="border-b border-[#292A25]/10 pb-4 space-y-1">
                      <p className="text-[10px] uppercase tracking-[0.22em] text-[#C6A66A]">
                        {cat.order} · {cat.descriptor}
                      </p>
                      <h3 className="font-editorial text-3xl text-[#101E19]">{cat.name}</h3>
                      <p className="font-editorial text-2xl text-[#172B22] tabular-nums pt-1">
                        {cat.startingRate}
                      </p>
                      <p className="text-xs text-[#344536]">{cat.rateNote}</p>
                    </div>

                    <dl className="divide-y divide-[#292A25]/10 text-xs">
                      <div className="py-3 space-y-1">
                        <dt className="uppercase tracking-[0.16em] text-[#344536]/75">
                          Guest Occupancy
                        </dt>
                        <dd className="font-medium text-[#101E19]">{cat.occupancy}</dd>
                      </div>
                      <div className="py-3 space-y-1">
                        <dt className="uppercase tracking-[0.16em] text-[#344536]/75">
                          Architectural Setting
                        </dt>
                        <dd className="font-medium text-[#101E19]">{cat.architectureNote}</dd>
                      </div>
                      <div className="py-3 space-y-1">
                        <dt className="uppercase tracking-[0.16em] text-[#344536]/75">
                          360° Visual Status
                        </dt>
                        <dd className="font-medium text-[#101E19]">{cat.tourStatusLabel}</dd>
                      </div>
                      <div className="py-3 space-y-2">
                        <dt className="uppercase tracking-[0.16em] text-[#344536]/75">
                          Confirmed Amenities
                        </dt>
                        <dd>
                          <ul className="space-y-1.5 text-[#344536]">
                            {cat.amenities.map((amenity) => (
                              <li key={amenity} className="flex items-start gap-2">
                                <Check className="w-3.5 h-3.5 text-[#C6A66A] shrink-0 mt-0.5" />
                                <span>{amenity}</span>
                              </li>
                            ))}
                          </ul>
                        </dd>
                      </div>
                    </dl>
                  </div>
                </div>

                <div className="p-6 pt-0 space-y-2.5">
                  <div className="grid grid-cols-2 gap-2.5">
                    <Link
                      to={`${stayBasePath}/${cat.slug}`}
                      className="py-2.5 px-3 text-center border border-[#101E19]/30 text-[#101E19] text-[10px] font-medium uppercase tracking-[0.16em] hover:border-[#101E19] transition-colors"
                    >
                      Explore Room
                    </Link>
                    <button
                      type="button"
                      onClick={() => openTourForCategory(cat.slug)}
                      className="py-2.5 px-3 text-center border border-[#C6A66A]/60 text-[#101E19] text-[10px] font-medium uppercase tracking-[0.16em] hover:bg-[#D9D0BD]/40 transition-colors cursor-pointer"
                    >
                      View 360°
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenBooking(cat.name)}
                    className="w-full py-3 px-4 bg-[#101E19] text-[#F5F1E8] text-[11px] font-semibold uppercase tracking-[0.18em] hover:bg-[#172B22] transition-colors cursor-pointer"
                  >
                    Enquire {cat.name}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION E — ACCOMMODATION GALLERY & LIGHTBOX
         ===================================================================== */}
      <section
        id="stay-gallery"
        className="py-20 sm:py-28 bg-[#172B22] text-[#F5F1E8] border-t border-[#C6A66A]/20"
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-3">
              <p className="text-[11px] uppercase tracking-[0.26em] text-[#C6A66A]">
                04 · Accommodation Gallery
              </p>
              <h2 className="font-editorial text-4xl sm:text-5xl text-[#F5F1E8] leading-[1.06]">
                Spaces, Textures & Resort Grounds.
              </h2>
            </div>

            <div className="flex flex-wrap gap-2">
              {GALLERY_FILTERS.map((filter) => {
                const active = galleryFilter === filter;
                return (
                  <button
                    key={filter}
                    type="button"
                    onClick={() => {
                      setGalleryFilter(filter);
                      setLightboxIdx(null);
                    }}
                    className={`px-3.5 py-2 text-[10px] uppercase tracking-[0.16em] border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#C6A66A] text-[#101E19] border-[#C6A66A] font-semibold'
                        : 'bg-[#101E19] text-[#D9D0BD] border-[#C6A66A]/25 hover:border-[#C6A66A]/65'
                    }`}
                  >
                    {filter}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredGallery.map((item) => {
              const mediaIdx = item.media
                ? lightboxMediaItems.findIndex((m) => m.id === item.id)
                : -1;
              return (
                <div
                  key={item.id}
                  className="group bg-[#101E19] border border-[#C6A66A]/20 flex flex-col justify-between overflow-hidden"
                >
                  {item.media ? (
                    <button
                      type="button"
                      onClick={() => {
                        if (mediaIdx >= 0) setLightboxIdx(mediaIdx);
                      }}
                      className="relative aspect-[4/3] w-full overflow-hidden text-left cursor-pointer"
                    >
                      <ResilientImage
                        src={item.media.src}
                        alt={item.media.alt}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                      <span className="absolute top-3 right-3 w-9 h-9 bg-[#101E19]/85 border border-[#C6A66A]/45 inline-flex items-center justify-center text-[#F5F1E8] opacity-90 group-hover:bg-[#C6A66A] group-hover:text-[#101E19] transition-colors">
                        <Expand className="w-4 h-4" />
                      </span>
                    </button>
                  ) : (
                    <UploadReadyVisualSlot
                      order={item.category}
                      title={item.title}
                      note={item.placeholderNote ?? item.subtitle}
                      dark
                      className="aspect-[4/3]"
                    />
                  )}

                  <div className="p-5 space-y-1.5 border-t border-[#C6A66A]/15">
                    <p className="text-[10px] uppercase tracking-[0.2em] text-[#C6A66A]">
                      {item.category}
                    </p>
                    <h3 className="font-editorial text-2xl text-[#F5F1E8]">{item.title}</h3>
                    <p className="text-xs text-[#D9D0BD]/80 leading-relaxed">{item.subtitle}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Lightbox Modal (keyboard & mobile touch-swipe enabled) */}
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
            if (Math.abs(deltaX) > 45 && lightboxMediaItems.length > 0) {
              setLightboxIdx((i) => {
                if (i === null) return null;
                return deltaX < 0
                  ? (i + 1) % lightboxMediaItems.length
                  : (i - 1 + lightboxMediaItems.length) % lightboxMediaItems.length;
              });
            }
            touchStartXRef.current = null;
          }}
        >
          <div
            className="relative max-w-5xl w-full bg-[#172B22] border border-[#C6A66A]/40 p-4 sm:p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-[10px] uppercase tracking-[0.22em] text-[#C6A66A]">
                  {activeLightboxItem.category}
                </p>
                <p className="font-editorial text-2xl sm:text-3xl text-[#F5F1E8]">
                  {activeLightboxItem.title}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setLightboxIdx(null)}
                aria-label="Close lightbox"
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
              <p>{activeLightboxItem.media.caption}</p>
              {lightboxMediaItems.length > 1 && (
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIdx((i) =>
                        i === null
                          ? null
                          : (i - 1 + lightboxMediaItems.length) % lightboxMediaItems.length
                      )
                    }
                    aria-label="Previous gallery item"
                    className="w-9 h-9 border border-[#C6A66A]/40 inline-flex items-center justify-center text-[#F5F1E8] hover:border-[#C6A66A] cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIdx((i) =>
                        i === null ? null : (i + 1) % lightboxMediaItems.length
                      )
                    }
                    aria-label="Next gallery item"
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
          SECTION F — CLOSING BOOKING CTA
         ===================================================================== */}
      <section className="py-24 sm:py-32 bg-[#101E19] text-[#F5F1E8] border-t border-[#C6A66A]/20">
        <div className="max-w-4xl mx-auto px-4 sm:px-8 text-center space-y-7">
          <div className="inline-flex items-center gap-3 text-[11px] uppercase tracking-[0.26em] text-[#C6A66A]">
            <span className="h-[1px] w-8 bg-[#C6A66A]" />
            <span>Sambodhi Retreat · Dhanbad</span>
            <span className="h-[1px] w-8 bg-[#C6A66A]" />
          </div>

          <h2 className="font-editorial text-4xl sm:text-6xl lg:text-7xl text-[#F5F1E8] leading-[1.05]">
            <WordReveal text="YOUR STAY BEGINS HERE." />
          </h2>

          <EditorialReveal delay={0.12}>
            <p className="text-base sm:text-lg text-[#D9D0BD] max-w-xl mx-auto leading-relaxed">
              Explore your options and discover the accommodation that feels right for you.
            </p>
          </EditorialReveal>

          <EditorialReveal delay={0.2}>
            <div className="pt-2 flex flex-col items-center gap-4">
              <MagneticCTA>
                <button
                  type="button"
                  onClick={() => onOpenBooking()}
                  className="inline-flex items-center gap-3 px-8 py-4 bg-[#C6A66A] text-[#101E19] text-xs font-semibold uppercase tracking-[0.22em] hover:bg-[#d7ba84] transition-colors cursor-pointer"
                >
                  <span>CHECK AVAILABILITY</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </MagneticCTA>

              <p className="text-[11px] text-[#D9D0BD]/70 max-w-lg leading-relaxed">
                Published tariffs serve as starting reference rates. Direct enquiries are confirmed by our reservations desk based on your preferred dates, occupancy, and room availability.
              </p>
            </div>
          </EditorialReveal>
        </div>
      </section>
    </div>
  );
}
