import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MapPin } from 'lucide-react';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import { MEDIA_REGISTRY } from '../data/mediaRegistry';
import { ResilientImage } from '../components/ResilientImage';
import { OurPhilosophySection } from '../components/OurPhilosophySection';
import { SambodhiExperienceSection } from '../components/SambodhiExperienceSection';
import { OurDestinationsSection } from '../components/OurDestinationsSection';
import {
  ClipRevealFrame,
  EditorialReveal,
  LineReveal,
  MagneticCTA,
  ParallaxFrame,
  SubtleTiltCard,
  WordReveal,
} from '../components/MotionPrimitives';

interface AboutPageProps {
  onOpenBooking: (preselectedRoom?: string) => void;
}

export function AboutPage({ onOpenBooking }: AboutPageProps) {
  const cinematicRef = useRef<HTMLElement>(null);
  const reduceMotion = useReducedMotion();

  // Multi-layer hero scroll parallax & slow zoom
  const { scrollY } = useScroll();
  const heroBgY = useTransform(scrollY, [0, 900], reduceMotion ? ['0%', '0%'] : ['0%', '16%']);
  const heroBgScale = useTransform(scrollY, [0, 900], reduceMotion ? [1, 1] : [1.03, 1.14]);
  const heroFgY = useTransform(scrollY, [0, 700], reduceMotion ? ['0px', '0px'] : ['0px', '-32px']);

  // Section 07 scroll-based image scaling & layered depth
  const { scrollYProgress: cinematicProgress } = useScroll({
    target: cinematicRef,
    offset: ['start end', 'end start'],
  });
  const cinematicScale = useTransform(
    cinematicProgress,
    [0, 1],
    reduceMotion ? [1, 1] : [1.0, 1.12]
  );
  const cinematicTextY = useTransform(
    cinematicProgress,
    [0, 1],
    reduceMotion ? ['0px', '0px'] : ['28px', '-28px']
  );

  // Desktop cursor-driven 3D depth (automatically skipped on touch/coarse pointers)
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const smoothX = useSpring(rawX, { stiffness: 75, damping: 24 });
  const smoothY = useSpring(rawY, { stiffness: 75, damping: 24 });
  const bgShiftX = useTransform(smoothX, [-0.5, 0.5], [12, -12]);
  const bgShiftY = useTransform(smoothY, [-0.5, 0.5], [8, -8]);
  const cardTiltX = useTransform(smoothY, [-0.5, 0.5], [3.5, -3.5]);
  const cardTiltY = useTransform(smoothX, [-0.5, 0.5], [-3.5, 3.5]);

  const handleHeroMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (reduceMotion) return;
    if (window.matchMedia('(pointer: coarse)').matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    rawX.set((e.clientX - rect.left) / rect.width - 0.5);
    rawY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleHeroMouseLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  return (
    <div className="bg-[#F5F1E8] text-[#292A25] overflow-x-clip">
      {/* =====================================================================
          3. HERO — OUR STORY (#101E19 MIDNIGHT FOREST)
         ===================================================================== */}
      <section
        onMouseMove={handleHeroMouseMove}
        onMouseLeave={handleHeroMouseLeave}
        className="relative min-h-[100svh] flex flex-col justify-end pt-28 pb-10 sm:pb-14 overflow-hidden bg-[#101E19] perspective-stage"
      >
        {/* Background Image with Slow Zoom + Multi-Layer Parallax */}
        <motion.div
          style={
            reduceMotion
              ? undefined
              : {
                  y: heroBgY,
                  scale: heroBgScale,
                  x: bgShiftX,
                }
          }
          className="absolute inset-[-4%] w-[108%] h-[112%] pointer-events-none"
        >
          <motion.div
            initial={reduceMotion ? false : { scale: 1.07 }}
            animate={{ scale: 1 }}
            transition={{ duration: 2.2, ease: [0.16, 1, 0.3, 1] }}
            style={reduceMotion ? undefined : { y: bgShiftY }}
            className="w-full h-full"
          >
            <ResilientImage
              src={MEDIA_REGISTRY.heroMain.src}
              alt={MEDIA_REGISTRY.heroMain.alt}
              priority
              className="w-full h-full object-cover"
            />
          </motion.div>
        </motion.div>

        {/* Measured Gradient Scrims */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#101E19] via-[#101E19]/52 to-[#101E19]/62" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#101E19]/88 via-[#172B22]/38 to-transparent" />

        {/* Perimeter Architectural Hairline Frame */}
        <div
          aria-hidden="true"
          className="pointer-events-none hidden lg:block absolute inset-x-8 top-24 bottom-8 border border-[#C6A66A]/15"
        />

        <div className="relative z-10 w-full max-w-[1440px] mx-auto px-4 sm:px-8">
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-10 items-end">
            <motion.div
              style={reduceMotion ? undefined : { y: heroFgY }}
              className="xl:col-span-8 space-y-6"
            >
              <motion.p
                initial={reduceMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
                className="text-[11px] sm:text-xs font-medium tracking-[0.3em] uppercase text-[#C6A66A]"
              >
                Our Story
              </motion.p>

              <h1 className="font-editorial text-5xl sm:text-6xl lg:text-[4.85rem] xl:text-[5.4rem] text-[#F5F1E8] leading-[1.02] tracking-[-0.01em] uppercase">
                <LineReveal
                  lines={['A Sanctuary Away', 'From the Ordinary.']}
                  delay={0.1}
                />
              </h1>

              <motion.p
                initial={reduceMotion ? false : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.75, delay: 0.36, ease: [0.16, 1, 0.3, 1] }}
                className="text-sm sm:text-base lg:text-lg text-[#D9D0BD]/95 max-w-xl leading-relaxed font-light"
              >
                Discover Sambodhi Retreat, a place to pause, reconnect and experience thoughtful hospitality away from the everyday.
              </motion.p>
            </motion.div>

            {/* Foreground 3D Architectural Vignette Card (Desktop xl) */}
            <motion.div
              style={
                reduceMotion
                  ? undefined
                  : {
                      rotateX: cardTiltX,
                      rotateY: cardTiltY,
                      transformStyle: 'preserve-3d',
                    }
              }
              initial={reduceMotion ? false : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.85, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="hidden"
            >
              <div className="bg-[#101E19]/82 backdrop-blur-md border border-[#C6A66A]/35 p-3.5 space-y-3 shadow-[0_28px_56px_-12px_rgba(0,0,0,0.65)]">
                <div className="aspect-[16/10] overflow-hidden bg-[#172B22]">
                  <ResilientImage
                    src={MEDIA_REGISTRY.treeCottage.src}
                    alt={MEDIA_REGISTRY.treeCottage.alt}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="space-y-0.5">
                  <p className="text-[10px] uppercase tracking-[0.22em] text-[#C6A66A]">
                    The Art of Escape
                  </p>
                  <p className="font-editorial text-lg text-[#F5F1E8]">
                    Sambodhi Retreat · NH-2, Dhanbad
                  </p>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Location Anchor & Refined Vertical Scroll Indicator */}
          <div className="mt-10 sm:mt-14 pt-6 border-t border-[#C6A66A]/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-[#D9D0BD]/90">
            <div className="flex items-center gap-2.5">
              <MapPin className="w-3.5 h-3.5 text-[#C6A66A] shrink-0" />
              <span className="tracking-[0.2em] uppercase">NH-2 • Dhanbad, Jharkhand</span>
            </div>

            <a
              href="#story"
              className="group inline-flex items-center gap-3 text-[11px] uppercase tracking-[0.24em] text-[#C6A66A] hover:text-[#F5F1E8] transition-colors self-start sm:self-auto"
            >
              <span>Read Our Story</span>
              <span className="relative w-px h-6 bg-[#C6A66A]/35 overflow-hidden block">
                <motion.span
                  animate={reduceMotion ? undefined : { y: ['-100%', '100%'] }}
                  transition={{ duration: 1.7, repeat: Infinity, ease: 'easeInOut' }}
                  className="absolute inset-x-0 top-0 h-1/2 bg-[#C6A66A]"
                />
              </span>
            </a>
          </div>
        </div>
      </section>

      {/* =====================================================================
          4. MAIN STORY — A SANCTUARY OFF NH-2, DHANBAD (#F5F1E8 SOFT IVORY)
         ===================================================================== */}
      <section id="story" className="py-24 lg:py-36 bg-[#F5F1E8] scroll-mt-20">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            {/* LEFT: Oversized Heading & Core Editorial Story */}
            <div className="lg:col-span-5 space-y-8">
              <EditorialReveal className="space-y-4">
                <div className="flex items-center gap-3 text-[11px] uppercase tracking-[0.26em] text-[#C6A66A]">
                  <span>Our Story — A Sanctuary Off NH-2, Dhanbad</span>
                  <span className="w-8 h-px bg-[#C6A66A]/65 shrink-0" aria-hidden="true" />
                </div>

                <h2 className="font-editorial text-4xl sm:text-5xl lg:text-[3.6rem] text-[#101E19] leading-[1.04]">
                  <WordReveal text="A Quieter Way to Experience the Journey." />
                </h2>
              </EditorialReveal>

              <EditorialReveal
                delay={0.12}
                className="space-y-5 text-sm sm:text-base text-[#344536] leading-relaxed max-w-prose"
              >
                <p className="first-letter:font-editorial first-letter:text-5xl first-letter:font-medium first-letter:text-[#101E19] first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:leading-none">
                  Set away from the everyday rush along NH-2 in Dhanbad, Sambodhi Retreat offers an invitation to experience a different pace. A place to step back, enjoy your surroundings and make room for meaningful moments.
                </p>
                <p>
                  Rooted in the spirit of thoughtful hospitality, the retreat brings together its setting, spaces and guest experience to create an atmosphere worth discovering.
                </p>
                <p>
                  Whether arriving for a refreshing pause or a memorable stay, every visit is an opportunity to slow down and experience something beyond the ordinary.
                </p>
              </EditorialReveal>

              {/* Verified Sanctuary Details Strip with Champagne Gold Hairlines */}
              <EditorialReveal
                delay={0.18}
                className="pt-6 border-t border-[#C6A66A]/35 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-[#344536]"
              >
                <div>
                  <p className="uppercase tracking-[0.18em] text-[#C6A66A] text-[10px]">
                    Location
                  </p>
                  <p className="font-medium text-[#101E19] mt-0.5">
                    Uttrayan NH-2, Jealgora, Govindpur, Dhanbad
                  </p>
                </div>
                <Link
                  to="/destinations/dhanbad"
                  className="group inline-flex items-center gap-2 uppercase tracking-[0.18em] text-[#101E19] border-b border-[#C6A66A] pb-1 whitespace-nowrap shrink-0"
                >
                  <span>Explore Property</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#C6A66A] transition-transform duration-200 group-hover:translate-x-1" />
                </Link>
              </EditorialReveal>
            </div>

            {/* RIGHT: Oversized Architectural Photograph + Overlapping 3D Inset */}
            <div className="lg:col-span-7">
              <div className="relative pb-12 sm:pb-16 lg:pl-10">
                <ClipRevealFrame>
                  <div className="aspect-[4/3] sm:aspect-[16/11] bg-[#D9D0BD] border border-[#292A25]/10">
                    <ParallaxFrame className="w-full h-full">
                      <ResilientImage
                        src={MEDIA_REGISTRY.treeCottage.src}
                        alt="Elevated timber Tree Cottage amidst natural foliage at Sambodhi Retreat Dhanbad"
                        className="w-full h-full object-cover"
                      />
                    </ParallaxFrame>
                  </div>
                </ClipRevealFrame>

                <SubtleTiltCard
                  intensity={2.8}
                  className="relative sm:absolute sm:bottom-0 sm:left-0 mt-6 sm:mt-0 w-full sm:w-[46%] bg-white p-2.5 border border-[#C6A66A]/45 shadow-[0_28px_56px_-12px_rgba(16,30,25,0.2)]"
                >
                  <div className="aspect-[4/3] overflow-hidden bg-[#D9D0BD]">
                    <ResilientImage
                      src={MEDIA_REGISTRY.honeymoonCottage.src}
                      alt="Warm pinewood interior of Sambodhi Retreat Honeymoon Cottage"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <p className="pt-2.5 pb-1 px-1 text-[11px] uppercase tracking-[0.14em] text-[#344536]">
                    Timber Craft &amp; Quiet Gardens · Jealgora, NH-2
                  </p>
                </SubtleTiltCard>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          5. THE SAMBODHI EXPERIENCE — UNHURRIED COMFORT & GREENERY (#experience)
         ===================================================================== */}
      <SambodhiExperienceSection />

      {/* =====================================================================
          6. OUR PHILOSOPHY — CONTEMPORARY LUXURY MEETS NATURE (#philosophy)
         ===================================================================== */}
      <OurPhilosophySection />

      {/* =====================================================================
          6B. OUR DESTINATIONS — DHANBAD & BODHGAYA RETREATS (#destinations)
         ===================================================================== */}
      <OurDestinationsSection />

      {/* =====================================================================
          7. CINEMATIC IMAGE EXPERIENCE (FULL-WIDTH SCROLL PARALLAX)
         ===================================================================== */}
      <section
        ref={cinematicRef}
        className="relative py-36 lg:py-48 bg-[#172B22] text-[#F5F1E8] overflow-hidden"
      >
        <motion.div
          style={reduceMotion ? undefined : { scale: cinematicScale }}
          className="pointer-events-none absolute inset-0"
        >
          <ResilientImage
            src={MEDIA_REGISTRY.grandLawnEvents.src}
            alt="Twilight celebration lawns and illuminated pavilion at Sambodhi Retreat"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#101E19]/92 via-[#101E19]/55 to-[#101E19]/85" />
        </motion.div>

        <motion.div
          style={reduceMotion ? undefined : { y: cinematicTextY }}
          className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-8 text-center space-y-6"
        >
          <EditorialReveal className="max-w-4xl mx-auto space-y-4">
            <p className="text-[11px] uppercase tracking-[0.3em] text-[#C6A66A]">
              Evening Stillness at Sambodhi
            </p>
            <h2 className="font-editorial text-4xl sm:text-6xl lg:text-[4.25rem] text-[#F5F1E8] leading-[1.04] uppercase">
              Step Away. Settle In. Experience Sambodhi.
            </h2>
          </EditorialReveal>
        </motion.div>
      </section>

      {/* =====================================================================
          8. CLOSING SECTION (#101E19 OVER RESORT PHOTOGRAPHY)
         ===================================================================== */}
      <section className="relative py-28 lg:py-40 bg-[#101E19] text-[#F5F1E8] overflow-hidden border-t border-[#C6A66A]/20">
        <div className="pointer-events-none absolute inset-0">
          <ResilientImage
            src={MEDIA_REGISTRY.heroMain.src}
            alt="Sambodhi Retreat poolside courtyard surrounded by greenery"
            className="w-full h-full object-cover opacity-40"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#101E19]/88 via-[#101E19]/70 to-[#101E19]/95" />
        </div>

        <div className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-8 text-center space-y-8">
          <EditorialReveal className="max-w-3xl mx-auto space-y-5">
            <p className="text-[11px] uppercase tracking-[0.28em] text-[#C6A66A]">
              Your Stay Awaits
            </p>
            <h2 className="font-editorial text-4xl sm:text-5xl lg:text-6xl text-[#F5F1E8] leading-[1.05]">
              Your Moment of Escape Begins Here.
            </h2>
            <p className="text-sm sm:text-base text-[#D9D0BD]/92 max-w-xl mx-auto leading-relaxed">
              Discover Sambodhi Retreat and experience a more thoughtful way to stay.
            </p>
          </EditorialReveal>

          <EditorialReveal delay={0.14} className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <Link
              to="/accommodation"
              className="group inline-flex items-center gap-3 px-8 py-4 text-xs font-medium tracking-[0.18em] uppercase border border-[#F5F1E8]/50 text-[#F5F1E8] hover:border-[#C6A66A] hover:text-[#C6A66A] transition-colors whitespace-nowrap"
            >
              <span>Explore the Retreat</span>
              <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
            </Link>

            <MagneticCTA>
              <button
                type="button"
                onClick={() => onOpenBooking()}
                className="group inline-flex items-center gap-3 px-8 py-4 text-xs font-semibold tracking-[0.18em] uppercase bg-[#C6A66A] text-[#101E19] hover:bg-[#d5b982] transition-colors whitespace-nowrap cursor-pointer"
              >
                <span>Reserve Your Stay</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
              </button>
            </MagneticCTA>
          </EditorialReveal>
        </div>
      </section>
    </div>
  );
}
