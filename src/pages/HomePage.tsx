import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Users,
} from 'lucide-react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import { MEDIA_REGISTRY, RESORT_VIDEO_CONFIG } from '../data/mediaRegistry';
import {
  ACCOMMODATIONS,
  DESTINATIONS,
  EVENT_VENUES_VERIFIED,
  VERIFIED_CONTACT,
} from '../data/resortData';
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
import { VideoExperienceSection } from '../components/VideoExperienceSection';
import { GallerySection } from '../components/GallerySection';
import { GuestReviewsSection } from '../components/GuestReviewsSection';
import { BookingEnquiryForm } from '../components/BookingEnquiryForm';
import { EventEnquiryForm } from '../components/EventEnquiryForm';
import { ContactEnquiryForm } from '../components/ContactEnquiryForm';
const LazyGoogleMapsResortPanel = lazy(() =>
  import('../components/GoogleMapsResortPanel').then((m) => ({
    default: m.GoogleMapsResortPanel,
  }))
);

interface HomePageProps {
  onOpenBooking: (preselectedRoom?: string) => void;
}

const HERO_REEL_FRAMES = [
  {
    id: 'courtyard',
    label: 'Poolside Courtyard',
    detail: 'Dhanbad Flagship Sanctuary',
    media: MEDIA_REGISTRY.heroMain,
  },
  {
    id: 'tree-cottages',
    label: 'Woodland Tree Cottages',
    detail: 'Elevated Canopy Residences',
    media: MEDIA_REGISTRY.treeCottage,
  },
  {
    id: 'gol-building',
    label: 'Gol Shell Villas',
    detail: 'Private Splash Plunge Pools',
    media: MEDIA_REGISTRY.golBuilding,
  },
  {
    id: 'bit-bits',
    label: 'Bit & Bits Café',
    detail: 'Teakwood Lounge & Dining',
    media: MEDIA_REGISTRY.bitBitsCafe,
  },
];

const EXPERIENCE_STORY_PANELS = [
  {
    id: 'swimming-pool',
    index: '01',
    title: 'Swimming Pool',
    subtitle: 'Freeform Water & Palm Courtyards',
    description:
      'Sunlit afternoons unfold beside our palm-framed outdoor swimming pool and tranquil poolside decks.',
    media: MEDIA_REGISTRY.heroMain,
    to: '/experiences/swimming-pool',
  },
  {
    id: 'nature-outdoors',
    index: '02',
    title: 'Nature & Outdoors',
    subtitle: 'Lush Lawns & Quiet Pathways',
    description:
      'Manicured tropical greenery and quiet garden walkways invite restorative morning and twilight strolls.',
    media: MEDIA_REGISTRY.treeCottage,
    to: '/experiences#nature-trails',
  },
  {
    id: 'dining',
    index: '03',
    title: 'Dining & Lounge',
    subtitle: 'Bit & Bits Café & Restaurant',
    description:
      'Warm teak interiors, multi-cuisine dining, and unhurried café moments framed by indoor greenery.',
    media: MEDIA_REGISTRY.bitBitsCafe,
    to: '/dining',
  },
  {
    id: 'relaxation',
    index: '04',
    title: 'Thermal Stillness',
    subtitle: 'Shell Villas & Private Decks',
    description:
      'Passive-cooling Gol Building domes and secluded verandas engineered to bring effortless calm indoors.',
    media: MEDIA_REGISTRY.golBuilding,
    to: '/accommodation/gol-building',
  },
  {
    id: 'celebrations',
    index: '05',
    title: 'Grand Gatherings',
    subtitle: 'Lantern Lawns & Banquet Halls',
    description:
      'Dedicated celebration grounds and soundproof event halls crafted for milestone weddings and summits.',
    media: MEDIA_REGISTRY.grandLawnEvents,
    to: '/events',
  },
];

export function HomePage({ onOpenBooking }: HomePageProps) {
  const [heroFrameIdx, setHeroFrameIdx] = useState(0);
  const [activeExpIdx, setActiveExpIdx] = useState(0);
  const expTrackRef = useRef<HTMLDivElement>(null);
  const expRailScrollRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();

  // Layer 1 & Layer 3 scroll-driven depth transformations
  const { scrollY } = useScroll();
  const heroBgY = useTransform(scrollY, [0, 900], reduceMotion ? ['0%', '0%'] : ['0%', '18%']);
  const heroBgScale = useTransform(scrollY, [0, 900], reduceMotion ? [1, 1] : [1.03, 1.14]);
  const heroFgY = useTransform(scrollY, [0, 700], reduceMotion ? ['0px', '0px'] : ['0px', '-36px']);

  // Section 07 horizontal scroll-linked parallax track
  const { scrollYProgress: expScrollProgress } = useScroll({
    target: expTrackRef,
    offset: ['start end', 'end start'],
  });
  const horizontalTrackX = useTransform(
    expScrollProgress,
    [0, 1],
    reduceMotion ? ['0%', '0%'] : ['2%', '-10%']
  );

  // Desktop cursor-driven 3D depth (disabled cleanly on coarse/touch pointers)
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const smoothX = useSpring(rawX, { stiffness: 70, damping: 24 });
  const smoothY = useSpring(rawY, { stiffness: 70, damping: 24 });
  const layer1X = useTransform(smoothX, [-0.5, 0.5], [14, -14]);
  const layer1Y = useTransform(smoothY, [-0.5, 0.5], [10, -10]);
  const layer3X = useTransform(smoothX, [-0.5, 0.5], [-16, 16]);
  const layer3Y = useTransform(smoothY, [-0.5, 0.5], [-10, 10]);
  const layer3RotX = useTransform(smoothY, [-0.5, 0.5], [4, -4]);
  const layer3RotY = useTransform(smoothX, [-0.5, 0.5], [-4, 4]);

  useEffect(() => {
    if (RESORT_VIDEO_CONFIG.videoUrl || reduceMotion) return;
    const timer = window.setInterval(() => {
      setHeroFrameIdx((prev) => (prev + 1) % HERO_REEL_FRAMES.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [reduceMotion]);

  const handleHeroPointerMove = (e: React.MouseEvent<HTMLElement>) => {
    if (reduceMotion) return;
    if (window.matchMedia('(pointer: coarse)').matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    rawX.set((e.clientX - rect.left) / rect.width - 0.5);
    rawY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleHeroPointerLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  const scrollToExpIndex = (idx: number) => {
    setActiveExpIdx(idx);
    if (!expRailScrollRef.current) return;
    const child = expRailScrollRef.current.children[idx] as HTMLElement | undefined;
    if (child) {
      child.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    }
  };

  const activeScene = HERO_REEL_FRAMES[heroFrameIdx];
  const treeCottage = ACCOMMODATIONS.find((a) => a.slug === 'tree-cottages')!;
  const honeymoonCottage = ACCOMMODATIONS.find((a) => a.slug === 'honeymoon-cottage')!;
  const golBuilding = ACCOMMODATIONS.find((a) => a.slug === 'gol-building')!;
  const sweetsRooms = ACCOMMODATIONS.find((a) => a.slug === 'sweets-rooms')!;
  const buddhaHeights = ACCOMMODATIONS.find((a) => a.slug === 'buddha-heights')!;

  return (
    <div className="bg-[#F5F1E8] text-[#292A25] overflow-x-clip">
      {/* =====================================================================
          02 & 03. CINEMATIC HERO — 5-LAYER MIDNIGHT FOREST 3D EXPERIENCE
         ===================================================================== */}
      <section
        onMouseMove={handleHeroPointerMove}
        onMouseLeave={handleHeroPointerLeave}
        className="relative min-h-[100svh] flex flex-col justify-end pt-28 pb-10 sm:pb-14 overflow-hidden bg-[#101E19] perspective-stage"
      >
        {/* LAYER 1: Full-Screen Background Slow-Motion Video / Architectural Reel */}
        <motion.div
          style={
            reduceMotion
              ? undefined
              : { y: heroBgY, scale: heroBgScale, x: layer1X }
          }
          className="absolute inset-[-4%] w-[108%] h-[112%] pointer-events-none"
        >
          <motion.div style={reduceMotion ? undefined : { y: layer1Y }} className="w-full h-full relative">
            {RESORT_VIDEO_CONFIG.videoUrl ? (
              <video
                src={RESORT_VIDEO_CONFIG.videoUrl}
                poster={RESORT_VIDEO_CONFIG.poster}
                autoPlay
                loop
                muted
                playsInline
                className="w-full h-full object-cover"
              />
            ) : (
              <AnimatePresence mode="sync">
                <motion.div
                  key={activeScene.id}
                  initial={reduceMotion ? { opacity: 1 } : { opacity: 0, scale: 1.07 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{
                    opacity: { duration: 1.4, ease: [0.16, 1, 0.3, 1] },
                    scale: { duration: 7.5, ease: 'easeOut' },
                  }}
                  className="absolute inset-0"
                >
                  <ResilientImage
                    src={activeScene.media.src}
                    alt={activeScene.media.alt}
                    priority={heroFrameIdx === 0}
                    sizes="100vw"
                    className="w-full h-full object-cover"
                  />
                </motion.div>
              </AnimatePresence>
            )}
          </motion.div>
        </motion.div>

        {/* LAYER 2: Midnight Forest Atmospheric Grading & Contrast Scrims */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#101E19] via-[#101E19]/48 to-[#101E19]/60" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#101E19]/85 via-[#172B22]/35 to-transparent" />

        {/* LAYERS 3 & 4: Foreground Architectural 3D Vignette + Main Editorial Headline */}
        <div className="relative z-10 w-full max-w-[1440px] mx-auto px-4 sm:px-8">
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-10 items-end">
            {/* LAYER 4: Primary Oversized Editorial Statement & Dual CTAs */}
            <motion.div
              style={reduceMotion ? undefined : { y: heroFgY }}
              className="xl:col-span-8 space-y-6"
            >
              <motion.p
                initial={reduceMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                className="text-[11px] sm:text-xs font-medium tracking-[0.3em] uppercase text-[#C6A66A]"
              >
                An Escape Into Something Extraordinary
              </motion.p>

              <h1 className="font-editorial text-5xl sm:text-6xl lg:text-[4.85rem] xl:text-[5.5rem] text-[#F5F1E8] leading-[1.02] tracking-[-0.01em] uppercase">
                <LineReveal lines={['Beyond', 'The Ordinary.', 'Into Sambodhi.']} delay={0.1} />
              </h1>

              <motion.p
                initial={reduceMotion ? false : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.75, delay: 0.42, ease: [0.16, 1, 0.3, 1] }}
                className="text-sm sm:text-base lg:text-lg text-[#D9D0BD]/95 max-w-xl leading-relaxed font-light"
              >
                Discover a place where nature, thoughtful hospitality and extraordinary moments come together.
              </motion.p>

              <motion.div
                initial={reduceMotion ? false : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.75, delay: 0.52, ease: [0.16, 1, 0.3, 1] }}
                className="pt-2 flex flex-wrap items-center gap-4"
              >
                <MagneticCTA>
                  <a
                    href="#art-of-slow-living"
                    className="group inline-flex items-center gap-3 px-7 py-4 text-xs font-semibold tracking-[0.18em] uppercase bg-[#C6A66A] text-[#101E19] hover:bg-[#d6ba84] transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>Discover the Retreat</span>
                    <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
                  </a>
                </MagneticCTA>

                <button
                  type="button"
                  onClick={() => onOpenBooking()}
                  className="inline-flex items-center gap-2.5 px-7 py-4 text-xs font-medium tracking-[0.18em] uppercase border border-[#F5F1E8]/45 text-[#F5F1E8] hover:border-[#C6A66A] hover:text-[#C6A66A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Reserve Your Stay</span>
                </button>
              </motion.div>
            </motion.div>

            {/* LAYER 3: Floating Foreground Architectural Inset Moving at Differential 3D Depth (Desktop xl) */}
            {!RESORT_VIDEO_CONFIG.videoUrl && (
              <motion.div
                style={
                  reduceMotion
                    ? undefined
                    : {
                        x: layer3X,
                        y: layer3Y,
                        rotateX: layer3RotX,
                        rotateY: layer3RotY,
                        transformStyle: 'preserve-3d',
                      }
                }
                initial={reduceMotion ? false : { opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.9, delay: 0.45, ease: [0.16, 1, 0.3, 1] }}
                className="hidden"
              >
                <div className="bg-[#101E19]/82 backdrop-blur-md border border-[#C6A66A]/35 p-3.5 space-y-3 shadow-[0_28px_56px_-12px_rgba(0,0,0,0.65)]">
                  <div className="aspect-[16/10] overflow-hidden bg-[#172B22]">
                    <ResilientImage
                      src={activeScene.media.src}
                      alt={activeScene.label}
                      className="w-full h-full object-cover transition-transform duration-700"
                    />
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[10px] uppercase tracking-[0.22em] text-[#C6A66A]">
                        0{heroFrameIdx + 1} / 0{HERO_REEL_FRAMES.length} · {activeScene.detail}
                      </p>
                      <p className="font-editorial text-xl text-[#F5F1E8] truncate">
                        {activeScene.label}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {HERO_REEL_FRAMES.map((scene, idx) => (
                        <button
                          key={scene.id}
                          type="button"
                          onClick={() => setHeroFrameIdx(idx)}
                          aria-label={`Select scene ${scene.label}`}
                          className={`h-1.5 transition-all cursor-pointer ${
                            idx === heroFrameIdx
                              ? 'w-5 bg-[#C6A66A]'
                              : 'w-2 bg-[#F5F1E8]/35 hover:bg-[#F5F1E8]/75'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </div>

          {/* LAYER 5: Location Anchor & Hairline Vertical Scroll Indicator */}
          <div className="mt-10 sm:mt-14 pt-6 border-t border-[#C6A66A]/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-[#D9D0BD]/90">
            <div className="flex items-center gap-2.5">
              <MapPin className="w-3.5 h-3.5 text-[#C6A66A] shrink-0" />
              <span className="tracking-wide">
                Uttrayan NH-2, Jealgora, Govindpur, Dhanbad · Sister Sanctuary in Bodhgaya
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          05. INTRODUCTION — EDITORIAL LUXURY (WARM IVORY)
         ===================================================================== */}
      <section id="art-of-slow-living" className="py-24 lg:py-36 bg-[#F5F1E8]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            {/* LEFT: Oversized Editorial Heading & Resort Philosophy */}
            <div className="lg:col-span-5 space-y-8">
              <EditorialReveal className="space-y-4">
                <div className="flex items-center gap-3 text-[11px] uppercase tracking-[0.28em] text-[#C6A66A]">
                  <span>01</span>
                  <span className="w-8 h-px bg-[#C6A66A]/65" aria-hidden="true" />
                  <span>The Art of Slow Living</span>
                </div>
                <h2 className="font-editorial text-4xl sm:text-5xl lg:text-[3.75rem] text-[#101E19] leading-[1.03]">
                  <WordReveal text="A World Away From the Everyday." />
                </h2>
              </EditorialReveal>

              <EditorialReveal
                delay={0.12}
                className="space-y-4 text-sm sm:text-base text-[#243A2E] leading-relaxed max-w-prose"
              >
                <p className="first-letter:font-editorial first-letter:text-5xl first-letter:font-medium first-letter:text-[#101E19] first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:leading-none">
                  Set amidst palm-fringed lawns off NH-2 in Jealgora, Govindpur, Sambodhi Retreat welcomes travelers seeking quiet architectural warmth away from urban clamor—complemented by our sister sanctuary near the spiritual heritage of Bodhgaya.
                </p>
                <p>
                  Every space balances organic form with serene comfort: elevated timber Tree Cottages, warm pinewood Honeymoon residences, passive-cooling Gol shell villas with private splash pools, and thoughtful table hospitality inside Bit &amp; Bits Café.
                </p>
              </EditorialReveal>

              <EditorialReveal
                delay={0.18}
                className="pt-5 border-t border-[#292A25]/12 grid grid-cols-1 sm:grid-cols-2 gap-6"
              >
                {(['dhanbad', 'bodhgaya'] as const).map((key) => {
                  const dest = DESTINATIONS[key];
                  return (
                    <Link key={dest.id} to={`/destinations/${dest.id}`} className="group space-y-1">
                      <p className="text-[10px] uppercase tracking-[0.22em] text-[#C6A66A]">
                        {dest.eyebrow}
                      </p>
                      <p className="font-editorial text-2xl text-[#101E19] flex items-center gap-2 group-hover:text-[#243A2E] transition-colors">
                        <span>{key === 'dhanbad' ? 'Dhanbad Sanctuary' : 'Bodhgaya Retreat'}</span>
                        <ArrowRight className="w-3.5 h-3.5 text-[#C6A66A] transition-transform duration-200 group-hover:translate-x-1" />
                      </p>
                      <p className="text-xs text-[#243A2E]/80">{dest.locationLabel}</p>
                    </Link>
                  );
                })}
              </EditorialReveal>

              <EditorialReveal delay={0.22}>
                <MagneticCTA>
                  <Link
                    to="/about"
                    className="group inline-flex items-center gap-3 px-7 py-3.5 text-xs font-medium tracking-[0.18em] uppercase bg-[#101E19] text-[#F5F1E8] hover:bg-[#172B22] transition-colors"
                  >
                    <span>Explore Our Story</span>
                    <ArrowRight className="w-4 h-4 text-[#C6A66A] transition-transform duration-200 group-hover:translate-x-1" />
                  </Link>
                </MagneticCTA>
              </EditorialReveal>
            </div>

            {/* RIGHT: Overlapping Dual Architectural Photography with 3D Depth */}
            <div className="lg:col-span-7">
              <div className="relative pb-12 sm:pb-16 lg:pl-10">
                <ClipRevealFrame>
                  <div className="aspect-[4/3] sm:aspect-[16/11] bg-[#D9D0BD] border border-[#292A25]/10">
                    <ParallaxFrame className="w-full h-full">
                      <ResilientImage
                        src={MEDIA_REGISTRY.treeCottage.src}
                        alt={MEDIA_REGISTRY.treeCottage.alt}
                        className="w-full h-full object-cover"
                      />
                    </ParallaxFrame>
                  </div>
                </ClipRevealFrame>

                <SubtleTiltCard
                  intensity={2.8}
                  className="relative sm:absolute sm:bottom-0 sm:left-0 mt-6 sm:mt-0 w-full sm:w-[46%] bg-white p-2.5 border border-[#C6A66A]/40 shadow-[0_28px_56px_-12px_rgba(16,30,25,0.2)]"
                >
                  <div className="aspect-[4/3] overflow-hidden bg-[#D9D0BD]">
                    <ResilientImage
                      src={MEDIA_REGISTRY.golBuilding.src}
                      alt={MEDIA_REGISTRY.golBuilding.alt}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="pt-2.5 pb-1 px-1 flex items-center justify-between gap-2 text-[11px] text-[#243A2E]">
                    <span className="uppercase tracking-[0.14em] text-[#101E19] font-medium">
                      Organic Timber &amp; Shell Architecture
                    </span>
                    <span className="text-[#C6A66A]">Dhanbad</span>
                  </div>
                </SubtleTiltCard>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          06. SIGNATURE ACCOMMODATION SHOWCASE (MIDNIGHT FOREST)
         ===================================================================== */}
      <section
        id="stay-sanctuaries"
        className="py-24 lg:py-36 bg-[#101E19] text-[#F5F1E8] border-y border-[#C6A66A]/20"
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-14 lg:mb-20">
            <EditorialReveal className="max-w-3xl space-y-4">
              <div className="flex items-center gap-3 text-[11px] uppercase tracking-[0.28em] text-[#C6A66A]">
                <span>02</span>
                <span className="w-8 h-px bg-[#C6A66A]/65" aria-hidden="true" />
                <span>Private Sanctuaries · Dhanbad</span>
              </div>
              <h2 className="font-editorial text-4xl sm:text-5xl lg:text-6xl text-[#F5F1E8] leading-[1.04]">
                <WordReveal text="A Place to Call Your Own." />
              </h2>
              <p className="text-sm sm:text-base text-[#D9D0BD]/85 max-w-xl leading-relaxed">
                Five distinct cottage and guest-wing expressions grounded in natural materials. Published tariffs vary by dates, occupancy, and live availability.
              </p>
            </EditorialReveal>

            <Link
              to="/accommodation"
              className="group inline-flex items-center gap-2 text-xs font-medium tracking-[0.18em] uppercase text-[#C6A66A] border-b border-[#C6A66A]/50 pb-1.5 whitespace-nowrap shrink-0 hover:text-[#F5F1E8]"
            >
              <span>View Complete Collection</span>
              <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
          </div>

          <div className="space-y-8 lg:space-y-10">
            {/* Row 1: Asymmetric 7 / 5 (Tree Cottages + Honeymoon Cottage) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
              <MidnightAccommodationCard
                room={treeCottage}
                colSpanClass="lg:col-span-7"
                aspectClass="aspect-[16/10]"
                onOpenBooking={onOpenBooking}
              />
              <MidnightAccommodationCard
                room={honeymoonCottage}
                colSpanClass="lg:col-span-5"
                aspectClass="aspect-[4/3] lg:aspect-[5/4]"
                onOpenBooking={onOpenBooking}
              />
            </div>

            {/* Row 2: Reversed 5 / 7 (Sweets Rooms + Gol Building) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
              <MidnightAccommodationCard
                room={sweetsRooms}
                colSpanClass="lg:col-span-5"
                aspectClass="aspect-[4/3] lg:aspect-[5/4]"
                onOpenBooking={onOpenBooking}
              />
              <MidnightAccommodationCard
                room={golBuilding}
                colSpanClass="lg:col-span-7"
                aspectClass="aspect-[16/10]"
                onOpenBooking={onOpenBooking}
              />
            </div>

            {/* Row 3: Full-Width Architectural Suite Band (Buddha Heights) */}
            <ClipRevealFrame>
              <SubtleTiltCard
                intensity={2}
                className="bg-[#172B22] border border-[#C6A66A]/25 overflow-hidden"
              >
                <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
                  <Link
                    to={`/accommodation/${buddhaHeights.slug}`}
                    className="group lg:col-span-7 block aspect-[16/10] lg:aspect-auto lg:min-h-[390px] overflow-hidden bg-[#09120f]"
                  >
                    <ResilientImage
                      src={buddhaHeights.media.src}
                      alt={buddhaHeights.name}
                      className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                  </Link>
                  <div className="lg:col-span-5 p-7 sm:p-10 lg:p-12 flex flex-col justify-between gap-6">
                    <div className="space-y-4">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#D9D0BD]/80">
                        <Users className="w-3.5 h-3.5 text-[#C6A66A]" />
                        <span>{buddhaHeights.occupancy}</span>
                        <span aria-hidden="true">·</span>
                        <span>{buddhaHeights.architectureNote}</span>
                      </div>

                      <h3 className="font-editorial text-3xl sm:text-4xl text-[#F5F1E8]">
                        {buddhaHeights.name}
                      </h3>

                      <p className="text-sm text-[#D9D0BD]/90 leading-relaxed">
                        {buddhaHeights.shortDescription}
                      </p>

                      <p className="text-xs text-[#C6A66A]/90 tracking-wide">
                        {buddhaHeights.amenities.slice(0, 3).join(' · ')}
                      </p>
                    </div>

                    <div className="space-y-5 pt-5 border-t border-[#C6A66A]/20">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-[11px] uppercase tracking-[0.18em] text-[#D9D0BD]/70">
                          Reference Tariff
                        </span>
                        <span className="font-editorial text-2xl text-[#C6A66A] tabular-nums">
                          {buddhaHeights.startingRate}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <Link
                          to={`/accommodation/${buddhaHeights.slug}`}
                          className="group py-3 px-4 text-center text-[11px] font-medium tracking-[0.15em] uppercase border border-[#C6A66A]/45 text-[#F5F1E8] hover:border-[#C6A66A] hover:text-[#C6A66A] transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
                        >
                          <span>Explore Details</span>
                          <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => onOpenBooking(buddhaHeights.name)}
                          className="py-3 px-4 text-center text-[11px] font-semibold tracking-[0.15em] uppercase bg-[#C6A66A] text-[#101E19] hover:bg-[#d5b982] transition-colors whitespace-nowrap cursor-pointer"
                        >
                          Booking Enquiry
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </SubtleTiltCard>
            </ClipRevealFrame>
          </div>
        </div>
      </section>

      {/* =====================================================================
          07. IMMERSIVE EXPERIENCE GALLERY — SCROLL-LINKED HORIZONTAL RAIL
         ===================================================================== */}
      <section
        ref={expTrackRef}
        id="immersive-experiences"
        className="py-24 lg:py-36 bg-[#F5F1E8] overflow-hidden"
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12 lg:mb-16">
            <EditorialReveal className="max-w-3xl space-y-4">
              <div className="flex items-center gap-3 text-[11px] uppercase tracking-[0.28em] text-[#C6A66A]">
                <span>03</span>
                <span className="w-8 h-px bg-[#C6A66A]/65" aria-hidden="true" />
                <span>Curated Life at Sambodhi</span>
              </div>
              <h2 className="font-editorial text-4xl sm:text-5xl lg:text-6xl text-[#101E19] leading-[1.04]">
                <WordReveal text="Experience the Unexpected." />
              </h2>
            </EditorialReveal>

            {/* Section Index Indicator & Step Controls */}
            <div className="flex items-center gap-4">
              <span className="text-xs uppercase tracking-[0.2em] text-[#243A2E] tabular-nums">
                {EXPERIENCE_STORY_PANELS[activeExpIdx].index} / 0{EXPERIENCE_STORY_PANELS.length}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    scrollToExpIndex(
                      (activeExpIdx - 1 + EXPERIENCE_STORY_PANELS.length) %
                        EXPERIENCE_STORY_PANELS.length
                    )
                  }
                  aria-label="Previous experience panel"
                  className="min-w-[44px] min-h-[44px] border border-[#292A25]/25 flex items-center justify-center text-[#101E19] hover:border-[#101E19] transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    scrollToExpIndex((activeExpIdx + 1) % EXPERIENCE_STORY_PANELS.length)
                  }
                  aria-label="Next experience panel"
                  className="min-w-[44px] min-h-[44px] border border-[#292A25]/25 flex items-center justify-center text-[#101E19] hover:border-[#101E19] transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Scroll-linked Horizontal Rail on Desktop + Touch Swipe Rail on Mobile */}
        <motion.div
          style={reduceMotion ? undefined : { x: horizontalTrackX }}
          className="max-w-[1600px] mx-auto px-4 sm:px-8"
        >
          <div
            ref={expRailScrollRef}
            className="flex gap-6 lg:gap-8 overflow-x-auto pb-6 snap-x snap-mandatory scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {EXPERIENCE_STORY_PANELS.map((panel, idx) => {
              const isSelected = idx === activeExpIdx;
              return (
                <div
                  key={panel.id}
                  onMouseEnter={() => setActiveExpIdx(idx)}
                  className="w-[84vw] sm:w-[62vw] lg:w-[420px] xl:w-[460px] shrink-0 snap-center"
                >
                  <SubtleTiltCard
                    intensity={2.8}
                    className={`h-full flex flex-col justify-between bg-white border transition-colors duration-300 ${
                      isSelected ? 'border-[#C6A66A]' : 'border-[#292A25]/12'
                    }`}
                  >
                    <Link
                      to={panel.to}
                      className="group block aspect-[4/3] overflow-hidden bg-[#172B22] relative"
                    >
                      <ResilientImage
                        src={panel.media.src}
                        alt={panel.title}
                        className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                      />
                      <span className="pointer-events-none absolute top-4 left-4 text-[11px] uppercase tracking-[0.22em] bg-[#101E19]/85 text-[#C6A66A] px-3 py-1">
                        {panel.index}
                      </span>
                    </Link>

                    <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between space-y-5">
                      <div className="space-y-2.5">
                        <p className="text-[11px] uppercase tracking-[0.2em] text-[#C6A66A]">
                          {panel.subtitle}
                        </p>
                        <h3 className="font-editorial text-3xl text-[#101E19]">{panel.title}</h3>
                        <p className="text-sm text-[#243A2E] leading-relaxed">
                          {panel.description}
                        </p>
                      </div>

                      <Link
                        to={panel.to}
                        className="group inline-flex items-center gap-2 text-xs font-medium tracking-[0.18em] uppercase text-[#101E19] hover:text-[#243A2E] pt-3 border-t border-[#292A25]/10"
                      >
                        <span>Explore {panel.title}</span>
                        <ArrowRight className="w-3.5 h-3.5 text-[#C6A66A] transition-transform duration-200 group-hover:translate-x-1" />
                      </Link>
                    </div>
                  </SubtleTiltCard>
                </div>
              );
            })}
          </div>
        </motion.div>

        {/* Subtle Progress Track Indicator */}
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 pt-4">
          <div className="grid grid-cols-5 gap-2 max-w-md">
            {EXPERIENCE_STORY_PANELS.map((panel, idx) => (
              <button
                key={panel.id}
                type="button"
                onClick={() => scrollToExpIndex(idx)}
                aria-label={`Jump to ${panel.title}`}
                className={`h-[3px] transition-colors cursor-pointer ${
                  idx === activeExpIdx ? 'bg-[#C6A66A]' : 'bg-[#292A25]/15 hover:bg-[#292A25]/35'
                }`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          08. DINING — EDITORIAL CINEMATIC DESIGN (SECONDARY FOREST #172B22)
         ===================================================================== */}
      <section className="py-24 lg:py-36 bg-[#172B22] text-[#F5F1E8] border-y border-[#C6A66A]/20">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            {/* Dual Overlapping Warm Dining Photographs */}
            <div className="lg:col-span-7 relative pb-10 sm:pb-14">
              <ClipRevealFrame>
                <div className="aspect-[16/11] bg-[#101E19] border border-[#C6A66A]/25">
                  <ParallaxFrame className="w-full h-full">
                    <ResilientImage
                      src={MEDIA_REGISTRY.bitBitsCafe.src}
                      alt={MEDIA_REGISTRY.bitBitsCafe.alt}
                      className="w-full h-full object-cover"
                    />
                  </ParallaxFrame>
                </div>
              </ClipRevealFrame>

              <SubtleTiltCard
                intensity={2.6}
                className="relative sm:absolute sm:bottom-0 sm:right-6 mt-6 sm:mt-0 w-full sm:w-[44%] bg-[#101E19] p-2.5 border border-[#C6A66A]/40 shadow-[0_28px_56px_-12px_rgba(0,0,0,0.45)]"
              >
                <div className="aspect-[4/3] overflow-hidden bg-[#243A2E]">
                  <ResilientImage
                    src={MEDIA_REGISTRY.heroMain.src}
                    alt="Evening dining beside palm-lined courtyard at Sambodhi Retreat"
                    className="w-full h-full object-cover"
                  />
                </div>
                <p className="pt-2.5 pb-1 px-1 text-[11px] uppercase tracking-[0.16em] text-[#C6A66A]">
                  Bit &amp; Bits Café &amp; Courtyard
                </p>
              </SubtleTiltCard>
            </div>

            {/* Editorial Copy */}
            <div className="lg:col-span-5 space-y-6">
              <EditorialReveal className="space-y-4">
                <div className="flex items-center gap-3 text-[11px] uppercase tracking-[0.28em] text-[#C6A66A]">
                  <span>04</span>
                  <span className="w-8 h-px bg-[#C6A66A]/65" aria-hidden="true" />
                  <span>Culinary &amp; Lounge</span>
                </div>
                <h2 className="font-editorial text-4xl sm:text-5xl lg:text-[3.6rem] text-[#F5F1E8] leading-[1.04]">
                  <WordReveal text="An Experience Beyond the Table." />
                </h2>
              </EditorialReveal>

              <EditorialReveal
                delay={0.12}
                className="space-y-4 text-sm sm:text-base text-[#D9D0BD]/90 leading-relaxed"
              >
                <p>
                  From relaxed morning brews and unhurried café evenings inside{' '}
                  <strong className="font-medium text-[#F5F1E8]">Bit &amp; Bits Café</strong> to
                  attentive multi-cuisine hospitality in the main restaurant, dining at Sambodhi is
                  composed around warmth, timber craft, and botanical calm.
                </p>
                <p>
                  Share unhurried family dinners, celebratory banquet spreads, or peaceful twilight
                  refreshments steps away from the swimming courtyard.
                </p>
              </EditorialReveal>

              <EditorialReveal delay={0.2} className="pt-2">
                <MagneticCTA>
                  <Link
                    to="/dining"
                    className="group inline-flex items-center gap-3 px-7 py-3.5 text-xs font-semibold tracking-[0.18em] uppercase bg-[#C6A66A] text-[#101E19] hover:bg-[#d5b982] transition-colors"
                  >
                    <span>Explore Dining</span>
                    <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
                  </Link>
                </MagneticCTA>
              </EditorialReveal>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          09. CINEMATIC FULL-WIDTH VIDEO
         ===================================================================== */}
      <div id="resort-video" className="scroll-mt-20">
        <VideoExperienceSection />
      </div>

      {/* =====================================================================
          10. CELEBRATIONS AND EVENTS (WARM IVORY #F5F1E8)
         ===================================================================== */}
      <section className="py-24 lg:py-36 bg-[#D9D0BD]/45 border-y border-[#292A25]/10">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-14">
          <ClipRevealFrame>
            <div className="relative aspect-[16/10] sm:aspect-[21/9] overflow-hidden bg-[#101E19]">
              <ParallaxFrame className="w-full h-full">
                <ResilientImage
                  src={MEDIA_REGISTRY.grandLawnEvents.src}
                  alt={MEDIA_REGISTRY.grandLawnEvents.alt}
                  className="w-full h-full object-cover"
                />
              </ParallaxFrame>
              <div className="absolute inset-0 bg-gradient-to-t from-[#101E19]/95 via-[#101E19]/40 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-6 sm:p-12 lg:p-16 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
                <div className="max-w-2xl space-y-3">
                  <p className="text-[11px] uppercase tracking-[0.28em] text-[#C6A66A]">
                    Weddings · Celebrations · Corporate Summits
                  </p>
                  <h2 className="font-editorial text-4xl sm:text-5xl lg:text-6xl text-[#F5F1E8] leading-[1.04]">
                    Moments Made Unforgettable.
                  </h2>
                </div>
                <Link
                  to="/events"
                  className="group inline-flex items-center gap-2.5 px-6 py-3.5 text-xs font-semibold tracking-[0.18em] uppercase bg-[#C6A66A] text-[#101E19] hover:bg-[#d5b982] transition-colors whitespace-nowrap shrink-0 self-start lg:self-auto"
                >
                  <span>Explore Event Spaces</span>
                  <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
                </Link>
              </div>
            </div>
          </ClipRevealFrame>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            <div className="lg:col-span-5 space-y-5">
              <h3 className="font-editorial text-3xl sm:text-4xl text-[#101E19]">
                Verified Venues &amp; Capacities
              </h3>
              <div className="divide-y divide-[#292A25]/12 border-y border-[#292A25]/12">
                {EVENT_VENUES_VERIFIED.map((venue) => (
                  <div key={venue.name} className="py-5 space-y-1.5">
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="font-editorial text-2xl text-[#101E19]">{venue.name}</p>
                      <span className="text-xs text-[#C6A66A] font-semibold tabular-nums shrink-0">
                        {venue.capacity}
                      </span>
                    </div>
                    <p className="text-[11px] uppercase tracking-[0.14em] text-[#243A2E]">
                      {venue.area}
                    </p>
                    <p className="text-sm text-[#243A2E] leading-relaxed pt-1">{venue.details}</p>
                  </div>
                ))}
              </div>
              <Link
                to="/events"
                className="group inline-flex items-center gap-2 text-xs font-medium tracking-[0.18em] uppercase text-[#101E19] border-b border-[#C6A66A] pb-1.5"
              >
                <span>View Full Events &amp; Weddings Guide</span>
                <ArrowRight className="w-4 h-4 text-[#C6A66A] transition-transform duration-200 group-hover:translate-x-1" />
              </Link>
            </div>

            <div className="lg:col-span-7 bg-[#F5F1E8] border border-[#292A25]/12 p-6 sm:p-10">
              <h3 className="font-editorial text-3xl text-[#101E19] mb-2">
                Event &amp; Wedding Enquiry
              </h3>
              <p className="text-sm text-[#243A2E] mb-6">
                Share your celebration dates and expected guest count for venue availability with our Dhanbad events team.
              </p>
              <EventEnquiryForm />
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          11. SIGNATURE GALLERY (WARM IVORY #F5F1E8)
         ===================================================================== */}
      <GallerySection compact />

      {/* =====================================================================
          12. GUEST TESTIMONIALS (DARK MIDNIGHT FOREST #101E19)
         ===================================================================== */}
      <GuestReviewsSection />

      {/* =====================================================================
          13. RESERVATION EXPERIENCE
         ===================================================================== */}
      <section
        id="reservation-experience"
        className="relative py-24 lg:py-36 bg-[#172B22] overflow-hidden"
      >
        <div className="pointer-events-none absolute inset-0">
          <ResilientImage
            src={MEDIA_REGISTRY.heroMain.src}
            alt="Sambodhi Retreat twilight grounds"
            className="w-full h-full object-cover opacity-35"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#101E19]/88 via-[#172B22]/78 to-[#101E19]/92" />
        </div>

        <div className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-8">
          <EditorialReveal className="max-w-3xl mx-auto text-center space-y-4 mb-12">
            <p className="text-[11px] uppercase tracking-[0.28em] text-[#C6A66A]">
              Direct Sanctuary Enquiries
            </p>
            <h2 className="font-editorial text-4xl sm:text-5xl lg:text-6xl text-[#F5F1E8] leading-[1.05]">
              Your Next Escape Begins Here.
            </h2>
            <p className="text-sm sm:text-base text-[#D9D0BD]/90 max-w-xl mx-auto leading-relaxed">
              Submit your dates, guest count, and preferred cottage style. Our Dhanbad reservations desk confirms exact tariffs and live room allocation directly.
            </p>
          </EditorialReveal>

          <div className="max-w-5xl mx-auto bg-[#F5F1E8] border border-[#C6A66A]/45 p-6 sm:p-10 lg:p-14 shadow-[0_32px_64px_-16px_rgba(0,0,0,0.55)]">
            <BookingEnquiryForm />
          </div>
        </div>
      </section>

      {/* =====================================================================
          CONTACT RELATIONS & INTERACTIVE GOOGLE MAPS
         ===================================================================== */}
      <section id="contact" className="py-24 lg:py-32 bg-[#F5F1E8] border-t border-[#292A25]/10">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            <div className="lg:col-span-5 space-y-6">
              <div>
                <p className="text-[11px] uppercase tracking-[0.26em] text-[#C6A66A] mb-3">
                  Dhanbad Guest Desk
                </p>
                <h2 className="font-editorial text-4xl sm:text-5xl text-[#101E19] leading-[1.08]">
                  Connect With Sambodhi.
                </h2>
              </div>

              <div className="space-y-5 pt-3 border-t border-[#292A25]/12 text-sm text-[#243A2E]">
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[#C6A66A] shrink-0 mt-1" />
                  <div>
                    <p className="text-xs uppercase tracking-[0.16em] text-[#101E19] font-semibold">
                      Sambodhi Retreat
                    </p>
                    <p className="mt-1 leading-relaxed">{VERIFIED_CONTACT.dhanbad.address}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Phone className="w-4 h-4 text-[#C6A66A] shrink-0" />
                  <a
                    href={VERIFIED_CONTACT.dhanbad.phoneHref}
                    className="hover:text-[#101E19] tabular-nums font-medium"
                  >
                    {VERIFIED_CONTACT.dhanbad.phone}
                  </a>
                </div>
                <div className="flex items-center gap-3">
                  <Mail className="w-4 h-4 text-[#C6A66A] shrink-0" />
                  <a
                    href={VERIFIED_CONTACT.dhanbad.emailHref}
                    className="hover:text-[#101E19] break-all font-medium"
                  >
                    {VERIFIED_CONTACT.dhanbad.email}
                  </a>
                </div>
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <a
                  href={VERIFIED_CONTACT.dhanbad.phoneHref}
                  className="inline-flex items-center gap-2 px-5 py-3 text-xs font-medium tracking-[0.15em] uppercase bg-[#101E19] text-[#F5F1E8] hover:bg-[#172B22] transition-colors whitespace-nowrap"
                >
                  <Phone className="w-3.5 h-3.5 text-[#C6A66A]" />
                  <span>Call Resort</span>
                </a>
                <a
                  href={VERIFIED_CONTACT.dhanbad.emailHref}
                  className="inline-flex items-center gap-2 px-5 py-3 text-xs font-medium tracking-[0.15em] uppercase border border-[#101E19]/35 text-[#101E19] hover:border-[#101E19] transition-colors whitespace-nowrap"
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>Email Desk</span>
                </a>
                <a
                  href={`https://wa.me/${VERIFIED_CONTACT.dhanbad.whatsappDigits}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-3 text-xs font-medium tracking-[0.15em] uppercase border border-[#101E19] text-[#101E19] hover:bg-[#101E19] hover:text-[#F5F1E8] transition-colors whitespace-nowrap"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>WhatsApp Enquiry</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-7 bg-[#D9D0BD]/35 border border-[#292A25]/12 p-6 sm:p-10">
              <h3 className="font-editorial text-3xl text-[#101E19] mb-6">
                Send a Direct Enquiry
              </h3>
              <ContactEnquiryForm />
            </div>
          </div>

          <Suspense
            fallback={
              <div className="mt-12 h-[360px] w-full bg-[#D9D0BD]/25 border border-[#292A25]/10 flex items-center justify-center text-xs uppercase tracking-[0.2em] text-[#243A2E]">
                Loading interactive map…
              </div>
            }
          >
            <LazyGoogleMapsResortPanel initialProperty="dhanbad" />
          </Suspense>
        </div>
      </section>
    </div>
  );
}

interface MidnightAccommodationCardProps {
  room: (typeof ACCOMMODATIONS)[number];
  colSpanClass: string;
  aspectClass: string;
  onOpenBooking: (roomName: string) => void;
}

function MidnightAccommodationCard({
  room,
  colSpanClass,
  aspectClass,
  onOpenBooking,
}: MidnightAccommodationCardProps) {
  return (
    <ClipRevealFrame className={colSpanClass}>
      <SubtleTiltCard
        intensity={3}
        className="h-full bg-[#172B22] border border-[#C6A66A]/25 flex flex-col justify-between overflow-hidden"
      >
        <div>
          <Link
            to={`/accommodation/${room.slug}`}
            className={`group block ${aspectClass} overflow-hidden bg-[#09120f] relative`}
          >
            <ResilientImage
              src={room.media.src}
              alt={room.name}
              className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#101E19]/75 via-transparent to-transparent opacity-60 group-hover:opacity-85 transition-opacity duration-300" />
          </Link>

          <div className="p-6 sm:p-8 space-y-3">
            <div className="flex items-center gap-2 text-xs text-[#D9D0BD]/80">
              <Users className="w-3.5 h-3.5 text-[#C6A66A]" />
              <span>{room.occupancy}</span>
            </div>

            <h3 className="font-editorial text-3xl sm:text-4xl text-[#F5F1E8] leading-tight">
              {room.name}
            </h3>
            <p className="text-sm text-[#D9D0BD]/90 leading-relaxed">{room.shortDescription}</p>
            <p className="text-xs text-[#C6A66A]/90 pt-1 tracking-wide">
              {room.amenities.slice(0, 3).join(' · ')}
            </p>
          </div>
        </div>

        <div className="px-6 sm:px-8 pb-6 sm:pb-8 space-y-4">
          <div className="pt-4 border-t border-[#C6A66A]/20 flex items-baseline justify-between gap-2">
            <span className="text-[11px] uppercase tracking-[0.18em] text-[#D9D0BD]/70">
              Reference Tariff
            </span>
            <span className="font-editorial text-2xl text-[#C6A66A] tabular-nums">
              {room.startingRate}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Link
              to={`/accommodation/${room.slug}`}
              className="group py-3 px-3 text-center text-[11px] font-medium tracking-[0.14em] uppercase border border-[#C6A66A]/45 text-[#F5F1E8] hover:border-[#C6A66A] hover:text-[#C6A66A] transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
            >
              <span>Explore Details</span>
              <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
            </Link>
            <button
              type="button"
              onClick={() => onOpenBooking(room.name)}
              className="py-3 px-3 text-center text-[11px] font-semibold tracking-[0.14em] uppercase bg-[#C6A66A] text-[#101E19] hover:bg-[#d5b982] transition-colors whitespace-nowrap cursor-pointer"
            >
              Booking Enquiry
            </button>
          </div>
        </div>
      </SubtleTiltCard>
    </ClipRevealFrame>
  );
}
