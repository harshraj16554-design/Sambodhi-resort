import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { MEDIA_REGISTRY, RESORT_VIDEO_CONFIG } from '../data/mediaRegistry';
import { ResilientImage } from './ResilientImage';
import {
  ClipRevealFrame,
  EditorialReveal,
  LineReveal,
  MagneticCTA,
  ParallaxFrame,
  SubtleTiltCard,
  WordReveal,
} from './MotionPrimitives';

const SAMBODHI_PRINCIPLES = [
  {
    number: '01',
    title: 'Simplicity',
    description: 'An appreciation for uncluttered spaces and considered details.',
  },
  {
    number: '02',
    title: 'Comfort',
    description: 'Creating an atmosphere where guests can feel at ease.',
  },
  {
    number: '03',
    title: 'Connection',
    description: 'Bringing together people, surroundings and meaningful experiences.',
  },
  {
    number: '04',
    title: 'Experience',
    description: 'Making every visit an opportunity to discover something memorable.',
  },
];

export function OurPhilosophySection() {
  const heroRef = useRef<HTMLDivElement>(null);
  const cinematicRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();

  const { scrollYProgress: heroProgress } = useScroll({
    target: heroRef,
    offset: ['start end', 'end start'],
  });
  const heroScale = useTransform(
    heroProgress,
    [0, 1],
    reduceMotion ? [1, 1] : [1.02, 1.13]
  );
  const heroBgY = useTransform(
    heroProgress,
    [0, 1],
    reduceMotion ? ['0%', '0%'] : ['-5%', '8%']
  );
  const heroTextY = useTransform(
    heroProgress,
    [0, 1],
    reduceMotion ? ['0px', '0px'] : ['18px', '-22px']
  );

  const { scrollYProgress: cinematicProgress } = useScroll({
    target: cinematicRef,
    offset: ['start end', 'end start'],
  });
  const cinematicScale = useTransform(
    cinematicProgress,
    [0, 1],
    reduceMotion ? [1, 1] : [1.0, 1.12]
  );
  const cinematicOverlayY = useTransform(
    cinematicProgress,
    [0, 1],
    reduceMotion ? ['0px', '0px'] : ['26px', '-26px']
  );

  return (
    <div id="philosophy" className="scroll-mt-20 overflow-x-clip">
      {/* =====================================================================
          2. HERO SECTION — OUR PHILOSOPHY (#101E19 MIDNIGHT FOREST)
         ===================================================================== */}
      <div
        ref={heroRef}
        className="relative min-h-[82svh] flex flex-col justify-end py-20 lg:py-28 bg-[#101E19] text-[#F5F1E8] overflow-hidden"
      >
        <motion.div
          style={reduceMotion ? undefined : { scale: heroScale, y: heroBgY }}
          className="pointer-events-none absolute inset-[-4%] w-[108%] h-[108%]"
        >
          <ResilientImage
            src={MEDIA_REGISTRY.treeCottage.src}
            alt="Elevated timber cottage nestled within lush greenery at Sambodhi Retreat"
            className="w-full h-full object-cover"
          />
        </motion.div>

        {/* Deep Forest-Green Cinematic Overlay Scrims */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#101E19] via-[#172B22]/65 to-[#101E19]/75" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#101E19]/85 via-[#172B22]/35 to-transparent" />

        <motion.div
          style={reduceMotion ? undefined : { y: heroTextY }}
          className="relative z-10 max-w-[1440px] mx-auto w-full px-4 sm:px-8 space-y-8"
        >
          <div className="max-w-3xl space-y-6">
            <EditorialReveal>
              <p className="text-[11px] sm:text-xs font-medium tracking-[0.3em] uppercase text-[#C6A66A]">
                Our Philosophy
              </p>
            </EditorialReveal>

            <h2 className="font-editorial text-5xl sm:text-6xl lg:text-[4.65rem] text-[#F5F1E8] leading-[1.03] tracking-[-0.01em] uppercase">
              <LineReveal lines={['Contemporary Luxury.', 'Rooted in Nature.']} />
            </h2>

            <EditorialReveal delay={0.14}>
              <p className="text-sm sm:text-base lg:text-lg text-[#D9D0BD]/95 max-w-xl leading-relaxed font-light">
                Where thoughtful design, natural surroundings and the art of hospitality come together to create a distinctive retreat experience.
              </p>
            </EditorialReveal>
          </div>

          <div className="pt-6 border-t border-[#C6A66A]/20 flex items-center justify-between gap-4">
            <span className="text-[11px] uppercase tracking-[0.22em] text-[#D9D0BD]/75">
              Contemporary Luxury Meets Nature
            </span>
            <a
              href="#philosophy-balance"
              className="group inline-flex items-center gap-3 text-[11px] uppercase tracking-[0.24em] text-[#C6A66A] hover:text-[#F5F1E8] transition-colors"
            >
              <span>Discover Philosophy</span>
              <span className="relative w-px h-6 bg-[#C6A66A]/35 overflow-hidden block">
                <motion.span
                  animate={reduceMotion ? undefined : { y: ['-100%', '100%'] }}
                  transition={{ duration: 1.7, repeat: Infinity, ease: 'easeInOut' }}
                  className="absolute inset-x-0 top-0 h-1/2 bg-[#C6A66A]"
                />
              </span>
            </a>
          </div>
        </motion.div>
      </div>

      {/* =====================================================================
          3. PHILOSOPHY STATEMENT — THE ART OF BALANCE (#F5F1E8 SOFT IVORY)
         ===================================================================== */}
      <div
        id="philosophy-balance"
        className="py-24 lg:py-36 bg-[#F5F1E8] text-[#292A25] scroll-mt-20"
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-20 items-start">
            <EditorialReveal className="lg:col-span-6 space-y-5">
              <div className="flex items-center gap-3 text-[11px] uppercase tracking-[0.26em] text-[#C6A66A]">
                <span>The Art of Balance</span>
                <span className="w-8 h-px bg-[#C6A66A]/65" aria-hidden="true" />
              </div>
              <h3 className="font-editorial text-4xl sm:text-5xl lg:text-[3.75rem] text-[#101E19] leading-[1.04]">
                <WordReveal text="Luxury Is Not Just What You See. It Is How You Feel." />
              </h3>
            </EditorialReveal>

            <EditorialReveal
              delay={0.14}
              className="lg:col-span-6 space-y-6 text-sm sm:text-base text-[#344536] leading-relaxed max-w-prose lg:pt-8"
            >
              <p className="first-letter:font-editorial first-letter:text-5xl first-letter:font-medium first-letter:text-[#101E19] first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:leading-none">
                At Sambodhi Retreat, our philosophy is centred on creating an experience where contemporary comfort and the natural environment exist in harmony across Dhanbad and Bodhgaya.
              </p>
              <p>
                It is about appreciating the beauty of a setting, shaping welcoming spaces in natural timber and light, and making room for moments that feel personal and memorable.
              </p>
              <p>
                Every element of the stay—from quiet garden pathways to warm table hospitality—contributes to an authentic sense of ease, comfort and connection.
              </p>
              <div className="pt-4 border-t border-[#C6A66A]/35 flex items-center justify-between text-[11px] uppercase tracking-[0.2em] text-[#C6A66A]">
                <span>Dhanbad · Bodhgaya</span>
                <span>Sambodhi Ethos</span>
              </div>
            </EditorialReveal>
          </div>
        </div>
      </div>

      {/* =====================================================================
          4. THREE PILLARS OF OUR PHILOSOPHY (#D9D0BD / #F5F1E8 UNBOXED EDITORIAL)
         ===================================================================== */}
      <div className="py-24 lg:py-36 bg-[#D9D0BD]/35 border-y border-[#292A25]/10">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-24 lg:space-y-32">
          {/* PILLAR 01 — CONTEMPORARY LUXURY */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
            <div className="lg:col-span-7">
              <ClipRevealFrame>
                <SubtleTiltCard intensity={2.4}>
                  <div className="aspect-[16/10] bg-[#172B22] border border-[#C6A66A]/30">
                    <ParallaxFrame className="w-full h-full">
                      <ResilientImage
                        src={MEDIA_REGISTRY.honeymoonCottage.src}
                        alt="Pinewood-panelled contemporary suite interior at Sambodhi Retreat"
                        className="w-full h-full object-cover transition-transform duration-700 hover:scale-105"
                      />
                    </ParallaxFrame>
                  </div>
                </SubtleTiltCard>
              </ClipRevealFrame>
            </div>

            <EditorialReveal delay={0.1} className="lg:col-span-5 space-y-5">
              <div className="flex items-center justify-between border-b border-[#C6A66A]/35 pb-3">
                <span className="text-[11px] uppercase tracking-[0.24em] text-[#C6A66A]">
                  Pillar 01 · Contemporary Luxury
                </span>
                <span className="font-editorial text-2xl text-[#C6A66A] tabular-nums">01</span>
              </div>
              <h3 className="font-editorial text-4xl sm:text-5xl text-[#101E19] leading-[1.05]">
                Elegance in Every Detail.
              </h3>
              <p className="text-sm sm:text-base text-[#344536] leading-relaxed">
                An appreciation for thoughtful spaces, contemporary aesthetics and comfort that feels effortless.
              </p>
              <p className="text-xs uppercase tracking-[0.16em] text-[#344536]/80 pt-1">
                Pinewood Suites &amp; Considered Architectural Craft
              </p>
            </EditorialReveal>
          </div>

          {/* PILLAR 02 — HARMONY WITH NATURE (ASYMMETRIC REVERSED OVERLAP) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center pt-12 border-t border-[#292A25]/10">
            <EditorialReveal delay={0.1} className="lg:col-span-5 space-y-5 lg:order-1 order-2">
              <div className="flex items-center justify-between border-b border-[#C6A66A]/35 pb-3">
                <span className="text-[11px] uppercase tracking-[0.24em] text-[#C6A66A]">
                  Pillar 02 · Harmony With Nature
                </span>
                <span className="font-editorial text-2xl text-[#C6A66A] tabular-nums">02</span>
              </div>
              <h3 className="font-editorial text-4xl sm:text-5xl text-[#101E19] leading-[1.05]">
                Inspired by the Natural World.
              </h3>
              <p className="text-sm sm:text-base text-[#344536] leading-relaxed">
                A philosophy that celebrates natural surroundings and the atmosphere of a more peaceful escape.
              </p>
              <p className="text-xs uppercase tracking-[0.16em] text-[#344536]/80 pt-1">
                Open Lawns, Palm Courtyards &amp; Quiet Woodland Walkways
              </p>
            </EditorialReveal>

            <div className="lg:col-span-7 lg:order-2 order-1">
              <div className="relative pb-10 sm:pb-14 lg:pr-10">
                <ClipRevealFrame>
                  <div className="aspect-[16/10] bg-[#172B22] border border-[#C6A66A]/30">
                    <ParallaxFrame className="w-full h-full">
                      <ResilientImage
                        src={MEDIA_REGISTRY.heroMain.src}
                        alt="Palm-framed swimming pool and green grounds at Sambodhi Retreat"
                        className="w-full h-full object-cover"
                      />
                    </ParallaxFrame>
                  </div>
                </ClipRevealFrame>

                <SubtleTiltCard
                  intensity={2.6}
                  className="relative sm:absolute sm:bottom-0 sm:right-0 mt-5 sm:mt-0 w-full sm:w-[44%] bg-[#F5F1E8] p-2.5 border border-[#C6A66A]/45 shadow-[0_24px_48px_-12px_rgba(16,30,25,0.18)]"
                >
                  <div className="aspect-[4/3] overflow-hidden bg-[#172B22]">
                    <ResilientImage
                      src={MEDIA_REGISTRY.treeCottage.src}
                      alt="Foliage-wrapped Tree Cottage veranda"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <p className="pt-2 px-1 text-[10px] uppercase tracking-[0.16em] text-[#344536]">
                    Living Greenery · Dhanbad
                  </p>
                </SubtleTiltCard>
              </div>
            </div>
          </div>

          {/* PILLAR 03 — THOUGHTFUL HOSPITALITY (OFFSET EDITORIAL COMPOSITION) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center pt-12 border-t border-[#292A25]/10">
            <div className="lg:col-span-6">
              <ClipRevealFrame>
                <SubtleTiltCard intensity={2.5}>
                  <div className="group aspect-[4/3] overflow-hidden bg-[#172B22] border border-[#C6A66A]/30">
                    <ResilientImage
                      src={MEDIA_REGISTRY.bitBitsCafe.src}
                      alt="Bit & Bits Café warm teakwood dining pavilion and botanical setting"
                      className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                  </div>
                </SubtleTiltCard>
              </ClipRevealFrame>
            </div>

            <EditorialReveal delay={0.1} className="lg:col-span-6 lg:pl-8 space-y-5">
              <div className="flex items-center justify-between border-b border-[#C6A66A]/35 pb-3">
                <span className="text-[11px] uppercase tracking-[0.24em] text-[#C6A66A]">
                  Pillar 03 · Thoughtful Hospitality
                </span>
                <span className="font-editorial text-2xl text-[#C6A66A] tabular-nums">03</span>
              </div>
              <h3 className="font-editorial text-4xl sm:text-5xl text-[#101E19] leading-[1.05]">
                The Art of Making Every Moment Matter.
              </h3>
              <p className="text-sm sm:text-base text-[#344536] leading-relaxed max-w-prose">
                An approach to hospitality built around care, comfort and experiences that guests can remember.
              </p>
              <p className="text-xs uppercase tracking-[0.16em] text-[#344536]/80 pt-1">
                Bit &amp; Bits Café, Multi-Cuisine Dining &amp; Personal Care
              </p>
            </EditorialReveal>
          </div>
        </div>
      </div>

      {/* =====================================================================
          5. ARCHITECTURE & NATURE — VISUAL STORYTELLING (#F5F1E8 SOFT IVORY)
         ===================================================================== */}
      <div className="py-24 lg:py-36 bg-[#F5F1E8] text-[#292A25]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-14 lg:space-y-20">
          <EditorialReveal className="max-w-3xl space-y-4">
            <div className="flex items-center gap-3 text-[11px] uppercase tracking-[0.26em] text-[#C6A66A]">
              <span>Architecture &amp; Nature</span>
              <span className="w-8 h-px bg-[#C6A66A]/65" aria-hidden="true" />
            </div>
            <h3 className="font-editorial text-4xl sm:text-5xl lg:text-6xl text-[#101E19] leading-[1.05]">
              <WordReveal text="Where Design Meets the Natural World." />
            </h3>
          </EditorialReveal>

          {/* Editorial Overlapping Architectural Sequence */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* Large Primary Shell Architecture Frame */}
            <ClipRevealFrame className="lg:col-span-7">
              <SubtleTiltCard intensity={2.4} className="space-y-3">
                <div className="group aspect-[16/10] overflow-hidden bg-[#172B22] border border-[#C6A66A]/25">
                  <ParallaxFrame className="w-full h-full">
                    <ResilientImage
                      src={MEDIA_REGISTRY.golBuilding.src}
                      alt="Curved thermal-shell Gol Building villa with stone splash pool"
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  </ParallaxFrame>
                </div>
                <div className="flex items-center justify-between text-xs text-[#344536] px-1">
                  <span className="font-editorial text-xl text-[#101E19]">
                    Curved Thermal-Shell Architecture
                  </span>
                  <span className="text-[11px] uppercase tracking-[0.18em] text-[#C6A66A]">
                    Gol Building · Stone &amp; Water
                  </span>
                </div>
              </SubtleTiltCard>
            </ClipRevealFrame>

            {/* Right Offset Elevated Timber Detail */}
            <ClipRevealFrame delay={0.12} className="lg:col-span-5 lg:translate-y-12">
              <SubtleTiltCard intensity={2.6} className="space-y-3">
                <div className="group aspect-[4/3] overflow-hidden bg-[#172B22] border border-[#C6A66A]/25">
                  <ResilientImage
                    src={MEDIA_REGISTRY.treeCottage.src}
                    alt="Elevated timber framing and natural canopy foliage"
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
                <div className="flex items-center justify-between text-xs text-[#344536] px-1">
                  <span className="font-editorial text-xl text-[#101E19]">
                    Timber Canopy Verandas
                  </span>
                  <span className="text-[11px] uppercase tracking-[0.18em] text-[#C6A66A]">
                    Tree Cottages
                  </span>
                </div>
              </SubtleTiltCard>
            </ClipRevealFrame>

            {/* Lower Three-Part Material & Outdoor Composition */}
            <ClipRevealFrame delay={0.08} className="lg:col-span-4 lg:mt-6">
              <SubtleTiltCard intensity={2.5} className="space-y-3">
                <div className="group aspect-[4/5] overflow-hidden bg-[#172B22] border border-[#C6A66A]/25">
                  <ResilientImage
                    src={MEDIA_REGISTRY.honeymoonCottage.src}
                    alt="Warm natural pinewood interiors"
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
                <p className="font-editorial text-xl text-[#101E19]">
                  Warm Pinewood Textures
                </p>
                <p className="text-xs text-[#344536] leading-relaxed">
                  Natural timber tones balanced with quiet garden views.
                </p>
              </SubtleTiltCard>
            </ClipRevealFrame>

            <ClipRevealFrame delay={0.16} className="lg:col-span-4 lg:mt-14">
              <SubtleTiltCard intensity={2.5} className="space-y-3">
                <div className="group aspect-[4/3] overflow-hidden bg-[#172B22] border border-[#C6A66A]/25">
                  <ResilientImage
                    src={MEDIA_REGISTRY.bitBitsCafe.src}
                    alt="Teakwood textures and lush indoor botanicals at Bit & Bits Café"
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
                <p className="font-editorial text-xl text-[#101E19]">
                  Teakwood &amp; Ambient Light
                </p>
                <p className="text-xs text-[#344536] leading-relaxed">
                  Crafted social spaces woven seamlessly with indoor greenery.
                </p>
              </SubtleTiltCard>
            </ClipRevealFrame>

            <ClipRevealFrame delay={0.22} className="lg:col-span-4 lg:mt-4">
              <SubtleTiltCard intensity={2.5} className="space-y-3">
                <div className="group aspect-[4/5] overflow-hidden bg-[#172B22] border border-[#C6A66A]/25">
                  <ResilientImage
                    src={MEDIA_REGISTRY.grandLawnEvents.src}
                    alt="Lantern-lit green celebration lawns at dusk"
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
                <p className="font-editorial text-xl text-[#101E19]">
                  Twilight Lawns &amp; Gathering Spaces
                </p>
                <p className="text-xs text-[#344536] leading-relaxed">
                  Expansive outdoor greenery framed for quiet evenings under open sky.
                </p>
              </SubtleTiltCard>
            </ClipRevealFrame>
          </div>
        </div>
      </div>

      {/* =====================================================================
          6. THE SAMBODHI WAY (#172B22 / #101E19 DEEP FOREST GREEN)
         ===================================================================== */}
      <div className="py-24 lg:py-36 bg-[#172B22] text-[#F5F1E8] border-y border-[#C6A66A]/20">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-16">
          <EditorialReveal className="max-w-3xl space-y-4">
            <div className="flex items-center gap-3 text-[11px] uppercase tracking-[0.26em] text-[#C6A66A]">
              <span>The Sambodhi Way</span>
              <span className="w-8 h-px bg-[#C6A66A]/65" aria-hidden="true" />
            </div>
            <h3 className="font-editorial text-4xl sm:text-5xl lg:text-6xl text-[#F5F1E8] leading-[1.05]">
              <WordReveal text="A Different Perspective on the Art of Staying." />
            </h3>
          </EditorialReveal>

          {/* Four Refined Editorial Principles */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-12 border-t border-[#C6A66A]/25 pt-12">
            {SAMBODHI_PRINCIPLES.map((principle, idx) => (
              <EditorialReveal
                key={principle.number}
                delay={idx * 0.1}
                className="group space-y-5"
              >
                <div className="flex items-baseline justify-between gap-4 border-b border-[#C6A66A]/25 pb-4">
                  <motion.span
                    initial={reduceMotion ? false : { opacity: 0, y: 14 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: '-40px' }}
                    transition={{ duration: 0.68, delay: idx * 0.12, ease: [0.16, 1, 0.3, 1] }}
                    className="font-editorial text-6xl text-[#C6A66A] tabular-nums leading-none"
                  >
                    {principle.number}
                  </motion.span>
                  <span className="text-[10px] uppercase tracking-[0.22em] text-[#D9D0BD]/60 group-hover:text-[#C6A66A] transition-colors">
                    Principle
                  </span>
                </div>

                <h4 className="font-editorial text-3xl text-[#F5F1E8] tracking-wide">
                  {principle.title}
                </h4>

                <p className="text-sm text-[#D9D0BD]/88 leading-relaxed">
                  {principle.description}
                </p>
              </EditorialReveal>
            ))}
          </div>
        </div>
      </div>

      {/* =====================================================================
          7. CINEMATIC EXPERIENCE SECTION (MULTI-LAYER SCROLL PARALLAX)
         ===================================================================== */}
      <div
        ref={cinematicRef}
        className="relative py-36 lg:py-48 bg-[#101E19] text-[#F5F1E8] overflow-hidden"
      >
        <motion.div
          style={reduceMotion ? undefined : { scale: cinematicScale }}
          className="pointer-events-none absolute inset-0"
        >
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
            <ResilientImage
              src={MEDIA_REGISTRY.heroMain.src}
              alt="Sambodhi Retreat poolside courtyard and palms at golden hour"
              className="w-full h-full object-cover"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#101E19]/92 via-[#172B22]/55 to-[#101E19]/88" />
        </motion.div>

        <motion.div
          style={reduceMotion ? undefined : { y: cinematicOverlayY }}
          className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-8 text-center space-y-6"
        >
          <EditorialReveal className="max-w-4xl mx-auto space-y-4">
            <p className="text-[11px] uppercase tracking-[0.3em] text-[#C6A66A]">
              A Sense of Stillness
            </p>
            <h3 className="font-editorial text-4xl sm:text-6xl lg:text-[4.25rem] text-[#F5F1E8] leading-[1.04] uppercase">
              Find Your Balance. Discover Sambodhi.
            </h3>
          </EditorialReveal>
        </motion.div>
      </div>

      {/* =====================================================================
          8. FINAL SECTION — DISCOVER THE EXPERIENCE (#101E19 MIDNIGHT FOREST)
         ===================================================================== */}
      <div className="py-24 lg:py-32 bg-[#101E19] text-[#F5F1E8] border-t border-b border-[#C6A66A]/20">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 text-center space-y-8">
          <EditorialReveal className="max-w-3xl mx-auto space-y-5">
            <p className="text-[11px] uppercase tracking-[0.28em] text-[#C6A66A]">
              Discover the Experience
            </p>
            <h3 className="font-editorial text-4xl sm:text-5xl lg:text-6xl text-[#F5F1E8] leading-[1.05]">
              Experience the Philosophy Firsthand.
            </h3>
            <p className="text-sm sm:text-base text-[#D9D0BD]/92 max-w-xl mx-auto leading-relaxed">
              Discover a retreat where contemporary comfort and natural surroundings come together.
            </p>
          </EditorialReveal>

          <EditorialReveal delay={0.12} className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <MagneticCTA>
              <Link
                to="/stay"
                className="group inline-flex items-center gap-3 px-8 py-4 text-xs font-semibold tracking-[0.18em] uppercase bg-[#C6A66A] text-[#101E19] hover:bg-[#d5b982] transition-colors whitespace-nowrap"
              >
                <span>Explore Your Stay</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
              </Link>
            </MagneticCTA>

            <Link
              to="/about#story"
              className="group inline-flex items-center gap-3 px-8 py-4 text-xs font-medium tracking-[0.18em] uppercase border border-[#F5F1E8]/50 text-[#F5F1E8] hover:border-[#C6A66A] hover:text-[#C6A66A] transition-colors whitespace-nowrap"
            >
              <span>Discover Sambodhi</span>
              <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
          </EditorialReveal>
        </div>
      </div>
    </div>
  );
}
