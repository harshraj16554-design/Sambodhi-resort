import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { MEDIA_REGISTRY } from '../data/mediaRegistry';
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

const SAMBODHI_ELEMENTS = [
  {
    number: '01',
    title: 'Unhurried Moments',
    description:
      'A peaceful atmosphere that encourages guests to slow down and enjoy the present.',
    detail: 'Quiet Mornings & Sunlit Courtyards',
    media: MEDIA_REGISTRY.heroMain,
    alt: 'Sunlit palm courtyard and outdoor swimming pool at Sambodhi Retreat',
    layoutClass: 'lg:col-span-7',
    aspectClass: 'aspect-[16/10]',
  },
  {
    number: '02',
    title: 'Comfort in Every Detail',
    description:
      'Contemporary comfort expressed through thoughtful spaces and considered details.',
    detail: 'Warm Pinewood & Calm Interiors',
    media: MEDIA_REGISTRY.honeymoonCottage,
    alt: 'Contemporary pinewood cottage interior at Sambodhi Retreat',
    layoutClass: 'lg:col-span-5 lg:translate-y-10',
    aspectClass: 'aspect-[4/3]',
  },
  {
    number: '03',
    title: 'Surrounded by Greenery',
    description:
      'A closer connection to natural surroundings, open spaces and the outdoors.',
    detail: 'Woodland Foliage & Open Lawns',
    media: MEDIA_REGISTRY.treeCottage,
    alt: 'Elevated Tree Cottage surrounded by lush woodland greenery',
    layoutClass: 'lg:col-span-5',
    aspectClass: 'aspect-[4/3]',
  },
  {
    number: '04',
    title: 'Thoughtful Hospitality',
    description:
      'An experience shaped around warmth, attention and genuine hospitality.',
    detail: 'Bit & Bits Café & Personal Care',
    media: MEDIA_REGISTRY.bitBitsCafe,
    alt: 'Bit & Bits Café teakwood pavilion and lush botanical setting',
    layoutClass: 'lg:col-span-7 lg:-translate-y-6',
    aspectClass: 'aspect-[16/10]',
  },
];

const VISUAL_JOURNEY_ITEMS = [
  {
    index: '01',
    category: 'Resort Architecture',
    title: 'Thermal-Shell Gol Villas',
    caption: 'Curved architectural silhouettes paired with private stone splash decks.',
    media: MEDIA_REGISTRY.golBuilding,
    gridClass: 'md:col-span-2 lg:col-span-7',
    aspectClass: 'aspect-[16/10]',
  },
  {
    index: '02',
    category: 'Accommodation Details',
    title: 'Elevated Timber Tree Cottages',
    caption: 'Natural wood balconies opening onto quiet garden canopies.',
    media: MEDIA_REGISTRY.treeCottage,
    gridClass: 'lg:col-span-5 lg:translate-y-8',
    aspectClass: 'aspect-[4/3]',
  },
  {
    index: '03',
    category: 'Natural Light & Interiors',
    title: 'Pinewood Retreat Suites',
    caption: 'Tactile timber interiors shaped for unhurried rest.',
    media: MEDIA_REGISTRY.honeymoonCottage,
    gridClass: 'lg:col-span-4',
    aspectClass: 'aspect-[4/5]',
  },
  {
    index: '04',
    category: 'Outdoor Spaces',
    title: 'Palm-Framed Courtyard Pool',
    caption: 'Open-air stillness where dappled sunlight meets clear water.',
    media: MEDIA_REGISTRY.heroMain,
    gridClass: 'lg:col-span-4 lg:mt-10',
    aspectClass: 'aspect-[4/3]',
  },
  {
    index: '05',
    category: 'Green Landscapes',
    title: 'Lantern-Lit Celebration Lawns',
    caption: 'Expansive manicured lawns transitioning calmly into evening.',
    media: MEDIA_REGISTRY.grandLawnEvents,
    gridClass: 'md:col-span-2 lg:col-span-4',
    aspectClass: 'aspect-[4/5]',
  },
];

export function SambodhiExperienceSection() {
  const heroRef = useRef<HTMLDivElement>(null);
  const escapeRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();

  const { scrollYProgress: heroProgress } = useScroll({
    target: heroRef,
    offset: ['start end', 'end start'],
  });
  const heroScale = useTransform(heroProgress, [0, 1], reduceMotion ? [1, 1] : [1.02, 1.13]);
  const heroBgY = useTransform(heroProgress, [0, 1], reduceMotion ? ['0%', '0%'] : ['-5%', '8%']);
  const heroTextY = useTransform(
    heroProgress,
    [0, 1],
    reduceMotion ? ['0px', '0px'] : ['18px', '-22px']
  );

  const { scrollYProgress: escapeProgress } = useScroll({
    target: escapeRef,
    offset: ['start end', 'end start'],
  });
  const escapeScale = useTransform(
    escapeProgress,
    [0, 1],
    reduceMotion ? [1, 1] : [1.0, 1.12]
  );
  const escapeTextY = useTransform(
    escapeProgress,
    [0, 1],
    reduceMotion ? ['0px', '0px'] : ['26px', '-26px']
  );

  return (
    <section id="experience" className="scroll-mt-20 overflow-x-clip">
      {/* =====================================================================
          A. CINEMATIC EXPERIENCE HERO (#101E19 MIDNIGHT FOREST)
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
            src={MEDIA_REGISTRY.heroMain.src}
            alt="Sambodhi Retreat sunlit palm courtyard, greenery and outdoor pool"
            className="w-full h-full object-cover"
          />
        </motion.div>

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#101E19] via-[#172B22]/55 to-[#101E19]/75" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#101E19]/85 via-[#172B22]/32 to-transparent" />

        <motion.div
          style={reduceMotion ? undefined : { y: heroTextY }}
          className="relative z-10 max-w-[1440px] mx-auto w-full px-4 sm:px-8 space-y-8"
        >
          <div className="max-w-3xl space-y-6">
            <EditorialReveal>
              <p className="text-[11px] sm:text-xs font-medium tracking-[0.3em] uppercase text-[#C6A66A]">
                The Sambodhi Experience
              </p>
            </EditorialReveal>

            <h2 className="font-editorial text-5xl sm:text-6xl lg:text-[4.65rem] text-[#F5F1E8] leading-[1.03] tracking-[-0.01em] uppercase">
              <LineReveal lines={['The Art of', 'Unhurried Living']} />
            </h2>

            <EditorialReveal delay={0.14}>
              <p className="text-sm sm:text-base lg:text-lg text-[#D9D0BD]/95 max-w-xl leading-relaxed font-light">
                Where contemporary comfort meets the quiet beauty of nature.
              </p>
            </EditorialReveal>
          </div>

          <div className="pt-6 border-t border-[#C6A66A]/20 flex items-center justify-between gap-4">
            <span className="text-[11px] uppercase tracking-[0.22em] text-[#D9D0BD]/75">
              Unhurried Comfort &amp; Greenery
            </span>
            <a
              href="#experience-editorial"
              className="group inline-flex items-center gap-3 text-[11px] uppercase tracking-[0.24em] text-[#C6A66A] hover:text-[#F5F1E8] transition-colors"
            >
              <span>Slow Down &amp; Discover</span>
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
          B. THE EXPERIENCE — EDITORIAL INTRODUCTION (#F5F1E8 SOFT IVORY)
         ===================================================================== */}
      <div
        id="experience-editorial"
        className="py-24 lg:py-36 bg-[#F5F1E8] text-[#292A25] scroll-mt-20"
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            <div className="lg:col-span-7">
              <div className="relative pb-10 sm:pb-14 lg:pl-8">
                <ClipRevealFrame>
                  <div className="aspect-[16/11] bg-[#D9D0BD] border border-[#292A25]/10">
                    <ParallaxFrame className="w-full h-full">
                      <ResilientImage
                        src={MEDIA_REGISTRY.golBuilding.src}
                        alt="Curved thermal-shell Gol villa surrounded by stone terrace and greenery"
                        className="w-full h-full object-cover"
                      />
                    </ParallaxFrame>
                  </div>
                </ClipRevealFrame>

                <SubtleTiltCard
                  intensity={2.6}
                  className="relative sm:absolute sm:bottom-0 sm:left-0 mt-5 sm:mt-0 w-full sm:w-[44%] bg-white p-2.5 border border-[#C6A66A]/45 shadow-[0_24px_48px_-12px_rgba(16,30,25,0.16)]"
                >
                  <div className="aspect-[4/3] overflow-hidden bg-[#172B22]">
                    <ResilientImage
                      src={MEDIA_REGISTRY.treeCottage.src}
                      alt="Elevated timber veranda shaded by foliage"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <p className="pt-2 px-1 text-[10px] uppercase tracking-[0.16em] text-[#344536]">
                    A Quieter Rhythm · Sambodhi Retreat
                  </p>
                </SubtleTiltCard>
              </div>
            </div>

            <EditorialReveal delay={0.1} className="lg:col-span-5 space-y-7">
              <div className="space-y-4">
                <div className="flex items-center gap-3 text-[11px] uppercase tracking-[0.26em] text-[#C6A66A]">
                  <span>The Experience</span>
                  <span className="w-8 h-px bg-[#C6A66A]/65" aria-hidden="true" />
                </div>
                <h3 className="font-editorial text-4xl sm:text-5xl lg:text-[3.65rem] text-[#101E19] leading-[1.04]">
                  <WordReveal text="More Than a Stay. A Feeling." />
                </h3>
              </div>

              <p className="first-letter:font-editorial first-letter:text-5xl first-letter:font-medium first-letter:text-[#101E19] first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:leading-none text-sm sm:text-base text-[#344536] leading-relaxed max-w-prose">
                At Sambodhi, every experience invites you to slow down. Discover thoughtful comfort, natural surroundings and moments that allow you to reconnect with what matters.
              </p>

              <div className="pt-5 border-t border-[#C6A66A]/35 flex items-center justify-between text-[11px] uppercase tracking-[0.2em] text-[#344536]">
                <span>NH-2 · Dhanbad</span>
                <Link
                  to="/gallery"
                  className="group inline-flex items-center gap-2 text-[#101E19] hover:text-[#C6A66A] transition-colors"
                >
                  <span>Explore Gallery</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#C6A66A] transition-transform duration-200 group-hover:translate-x-1" />
                </Link>
              </div>
            </EditorialReveal>
          </div>
        </div>
      </div>

      {/* =====================================================================
          C. THE ELEMENTS OF SAMBODHI (#D9D0BD / #F5F1E8 EDITORIAL BLOCKS)
         ===================================================================== */}
      <div className="py-24 lg:py-36 bg-[#D9D0BD]/35 border-y border-[#292A25]/10 text-[#292A25]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-16 lg:space-y-24">
          <EditorialReveal className="max-w-3xl space-y-4">
            <div className="flex items-center gap-3 text-[11px] uppercase tracking-[0.26em] text-[#C6A66A]">
              <span>The Elements of Sambodhi</span>
              <span className="w-8 h-px bg-[#C6A66A]/65" aria-hidden="true" />
            </div>
            <h3 className="font-editorial text-4xl sm:text-5xl lg:text-6xl text-[#101E19] leading-[1.05]">
              <WordReveal text="Crafted Around Ease, Nature and Genuine Warmth." />
            </h3>
          </EditorialReveal>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-x-10 gap-y-16 items-start">
            {SAMBODHI_ELEMENTS.map((item, idx) => (
              <ClipRevealFrame
                key={item.number}
                delay={Math.min(idx * 0.08, 0.25)}
                className={item.layoutClass}
              >
                <SubtleTiltCard intensity={2.4} className="group space-y-5">
                  <div
                    className={`${item.aspectClass} overflow-hidden bg-[#172B22] border border-[#C6A66A]/30`}
                  >
                    <ParallaxFrame className="w-full h-full">
                      <ResilientImage
                        src={item.media.src}
                        alt={item.alt}
                        className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                      />
                    </ParallaxFrame>
                  </div>

                  <div className="space-y-2.5 pt-1">
                    <div className="flex items-center justify-between border-b border-[#C6A66A]/35 pb-2.5">
                      <span className="text-[11px] uppercase tracking-[0.22em] text-[#C6A66A]">
                        {item.number} · {item.detail}
                      </span>
                      <span className="font-editorial text-2xl text-[#C6A66A] tabular-nums">
                        {item.number}
                      </span>
                    </div>
                    <h4 className="font-editorial text-3xl sm:text-4xl text-[#101E19] group-hover:text-[#344536] transition-colors">
                      {item.title}
                    </h4>
                    <p className="text-sm sm:text-base text-[#344536] leading-relaxed max-w-xl">
                      {item.description}
                    </p>
                  </div>
                </SubtleTiltCard>
              </ClipRevealFrame>
            ))}
          </div>
        </div>
      </div>

      {/* =====================================================================
          D. A VISUAL JOURNEY THROUGH SAMBODHI (#F5F1E8 EDITORIAL GALLERY)
         ===================================================================== */}
      <div className="py-24 lg:py-36 bg-[#F5F1E8] text-[#292A25]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-14 lg:space-y-20">
          <EditorialReveal className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-3xl space-y-4">
              <div className="flex items-center gap-3 text-[11px] uppercase tracking-[0.26em] text-[#C6A66A]">
                <span>A Visual Journey Through Sambodhi</span>
                <span className="w-8 h-px bg-[#C6A66A]/65" aria-hidden="true" />
              </div>
              <h3 className="font-editorial text-4xl sm:text-5xl lg:text-6xl text-[#101E19] leading-[1.05]">
                <WordReveal text="Architecture, Landscapes and Natural Light." />
              </h3>
            </div>

            <Link
              to="/gallery"
              className="group inline-flex items-center gap-2 text-xs font-medium tracking-[0.18em] uppercase text-[#101E19] border-b border-[#C6A66A] pb-1.5 whitespace-nowrap shrink-0 hover:text-[#344536]"
            >
              <span>Open Full Gallery</span>
              <ArrowRight className="w-4 h-4 text-[#C6A66A] transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
          </EditorialReveal>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {VISUAL_JOURNEY_ITEMS.map((frame, idx) => (
              <ClipRevealFrame
                key={frame.index}
                delay={Math.min(idx * 0.07, 0.25)}
                className={frame.gridClass}
              >
                <SubtleTiltCard intensity={2.5} className="group space-y-3.5">
                  <div
                    className={`${frame.aspectClass} overflow-hidden bg-[#172B22] border border-[#C6A66A]/25`}
                  >
                    <ResilientImage
                      src={frame.media.src}
                      alt={frame.title}
                      className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                  </div>
                  <div className="space-y-1 px-1">
                    <p className="text-[11px] uppercase tracking-[0.2em] text-[#C6A66A]">
                      {frame.index} · {frame.category}
                    </p>
                    <h4 className="font-editorial text-2xl sm:text-3xl text-[#101E19]">
                      {frame.title}
                    </h4>
                    <p className="text-sm text-[#344536] leading-relaxed">{frame.caption}</p>
                  </div>
                </SubtleTiltCard>
              </ClipRevealFrame>
            ))}
          </div>
        </div>
      </div>

      {/* =====================================================================
          E. THE FEELING OF ESCAPE (FULL-WIDTH PARALLAX SECTION)
         ===================================================================== */}
      <div
        ref={escapeRef}
        className="relative py-36 lg:py-48 bg-[#172B22] text-[#F5F1E8] overflow-hidden"
      >
        <motion.div
          style={reduceMotion ? undefined : { scale: escapeScale }}
          className="pointer-events-none absolute inset-0"
        >
          <ResilientImage
            src={MEDIA_REGISTRY.grandLawnEvents.src}
            alt="Twilight green celebration lawns and illuminated pavilion at Sambodhi Retreat"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#101E19]/92 via-[#101E19]/58 to-[#101E19]/88" />
        </motion.div>

        <motion.div
          style={reduceMotion ? undefined : { y: escapeTextY }}
          className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-8 text-center space-y-6"
        >
          <EditorialReveal className="max-w-4xl mx-auto space-y-5">
            <p className="text-[11px] uppercase tracking-[0.3em] text-[#C6A66A]">
              The Feeling of Escape
            </p>
            <h3 className="font-editorial text-4xl sm:text-6xl lg:text-[4.25rem] text-[#F5F1E8] leading-[1.04] uppercase">
              Step Away. Slow Down. Feel the Difference.
            </h3>
            <p className="text-sm sm:text-base lg:text-lg text-[#D9D0BD]/92 max-w-xl mx-auto leading-relaxed">
              Discover a quieter rhythm, surrounded by comfort and nature.
            </p>
          </EditorialReveal>
        </motion.div>
      </div>

      {/* =====================================================================
          F. CLOSING EXPERIENCE CTA (#101E19 MIDNIGHT FOREST)
         ===================================================================== */}
      <div className="py-24 lg:py-32 bg-[#101E19] text-[#F5F1E8] border-y border-[#C6A66A]/20">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 text-center space-y-8">
          <EditorialReveal className="max-w-3xl mx-auto space-y-5">
            <p className="text-[11px] uppercase tracking-[0.28em] text-[#C6A66A]">
              Begin Your Stay
            </p>
            <h3 className="font-editorial text-4xl sm:text-5xl lg:text-6xl text-[#F5F1E8] leading-[1.05]">
              Your Sambodhi Experience Awaits.
            </h3>
            <p className="text-sm sm:text-base text-[#D9D0BD]/92 max-w-xl mx-auto leading-relaxed">
              Discover a place where comfort, nature and thoughtful hospitality come together.
            </p>
          </EditorialReveal>

          <EditorialReveal delay={0.12} className="pt-2">
            <MagneticCTA>
              <Link
                to="/stay"
                className="group inline-flex items-center gap-3 px-8 py-4 text-xs font-semibold tracking-[0.18em] uppercase bg-[#C6A66A] text-[#101E19] hover:bg-[#d5b982] transition-colors whitespace-nowrap"
              >
                <span>Explore Your Stay</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
              </Link>
            </MagneticCTA>
          </EditorialReveal>
        </div>
      </div>
    </section>
  );
}
