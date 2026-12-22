import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, MapPin } from 'lucide-react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { MEDIA_REGISTRY } from '../data/mediaRegistry';
import { DESTINATIONS } from '../data/resortData';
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

const DHANBAD_GALLERY = [
  {
    title: 'Woodland Tree Cottages',
    caption: 'Elevated timber cottages surrounded by lush greenery',
    media: MEDIA_REGISTRY.treeCottage,
  },
  {
    title: 'Shell-Cooled Gol Building',
    caption: 'Curved architectural residences with select splash pools',
    media: MEDIA_REGISTRY.golBuilding,
  },
  {
    title: 'Pinewood Honeymoon Suite',
    caption: 'Warm pitched-roof suites framed by quiet lawns',
    media: MEDIA_REGISTRY.honeymoonCottage,
  },
  {
    title: 'Bit & Bits Café & Dining',
    caption: 'Warm teakwood textures and botanical lounge dining',
    media: MEDIA_REGISTRY.bitBitsCafe,
  },
];

const BODHGAYA_VISUAL_SLOTS = [
  {
    index: '01',
    slotLabel: 'Editable Property Placeholder',
    title: 'Sambodhi Bodhgaya — Exterior & Lawns',
    note: 'Replace with verified Sambodhi Retreat Bodhgaya exterior photography.',
  },
  {
    index: '02',
    slotLabel: 'Editable Architecture Placeholder',
    title: 'Cottages, Studios & Banquet Wing',
    note: 'Replace with verified Sambodhi Bodhgaya accommodation & convention imagery.',
  },
  {
    index: '03',
    slotLabel: 'Editable Destination Placeholder',
    title: 'Surroundings & Spiritual Heritage',
    note: 'Replace with verified Bodhgaya property surroundings photography.',
  },
];

export function OurDestinationsSection() {
  const heroRef = useRef<HTMLDivElement>(null);
  const sharedRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();

  const dhanbad = DESTINATIONS.dhanbad;
  const bodhgaya = DESTINATIONS.bodhgaya;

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

  const { scrollYProgress: sharedProgress } = useScroll({
    target: sharedRef,
    offset: ['start end', 'end start'],
  });
  const sharedScale = useTransform(
    sharedProgress,
    [0, 1],
    reduceMotion ? [1, 1] : [1.0, 1.12]
  );
  const sharedTextY = useTransform(
    sharedProgress,
    [0, 1],
    reduceMotion ? ['0px', '0px'] : ['24px', '-24px']
  );

  return (
    <section id="destinations" className="scroll-mt-20 overflow-x-clip">
      {/* =====================================================================
          A. DESTINATION INTRODUCTION HERO (#101E19 MIDNIGHT FOREST)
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
            alt="Sambodhi Retreat palm courtyard and outdoor pool"
            className="w-full h-full object-cover"
          />
        </motion.div>

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#101E19] via-[#172B22]/60 to-[#101E19]/78" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#101E19]/88 via-[#172B22]/35 to-transparent" />

        <motion.div
          style={reduceMotion ? undefined : { y: heroTextY }}
          className="relative z-10 max-w-[1440px] mx-auto w-full px-4 sm:px-8 space-y-8"
        >
          <div className="max-w-3xl space-y-6">
            <EditorialReveal>
              <p className="text-[11px] sm:text-xs font-medium tracking-[0.3em] uppercase text-[#C6A66A]">
                Discover Sambodhi
              </p>
            </EditorialReveal>

            <h2 className="font-editorial text-5xl sm:text-6xl lg:text-[4.65rem] text-[#F5F1E8] leading-[1.03] tracking-[-0.01em] uppercase">
              <LineReveal lines={['Two Destinations.', 'One Distinctive Spirit.']} />
            </h2>

            <EditorialReveal delay={0.14}>
              <p className="text-sm sm:text-base lg:text-lg text-[#D9D0BD]/95 max-w-xl leading-relaxed font-light">
                Discover two unique settings, each offering its own sense of place, comfort and connection.
              </p>
            </EditorialReveal>
          </div>

          <div className="pt-6 border-t border-[#C6A66A]/20 flex flex-wrap items-center justify-between gap-4 text-[11px] uppercase tracking-[0.22em] text-[#D9D0BD]/80">
            <span>Dhanbad, Jharkhand · Bodhgaya, Bihar</span>
            <a
              href="#destination-dhanbad"
              className="group inline-flex items-center gap-3 text-[#C6A66A] hover:text-[#F5F1E8] transition-colors"
            >
              <span>Explore Destinations</span>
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
          B. DESTINATION 01 — DHANBAD (#F5F1E8 SOFT IVORY)
         ===================================================================== */}
      <div
        id="destination-dhanbad"
        className="py-24 lg:py-36 bg-[#F5F1E8] text-[#292A25] scroll-mt-20"
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-16">
          {/* Editorial Header + Wide Hero Visual */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-end">
            <EditorialReveal className="lg:col-span-6 space-y-5">
              <div className="flex items-center gap-3 text-[11px] uppercase tracking-[0.26em] text-[#C6A66A]">
                <span>01 · Dhanbad, Jharkhand</span>
                <span className="w-8 h-px bg-[#C6A66A]/65" aria-hidden="true" />
              </div>
              <h3 className="font-editorial text-4xl sm:text-5xl lg:text-[3.75rem] text-[#101E19] leading-[1.04]">
                <WordReveal text="Where Comfort Meets Nature." />
              </h3>
            </EditorialReveal>

            <EditorialReveal delay={0.1} className="lg:col-span-6 space-y-5">
              <p className="text-sm sm:text-base text-[#344536] leading-relaxed max-w-prose">
                Discover Sambodhi Dhanbad, a destination where contemporary hospitality meets the calming presence of greenery.
              </p>
              <p className="text-xs sm:text-sm text-[#344536]/90 leading-relaxed">
                {dhanbad.description}
              </p>
              <div className="flex items-start gap-2.5 text-xs text-[#344536] pt-1">
                <MapPin className="w-3.5 h-3.5 text-[#C6A66A] shrink-0 mt-0.5" />
                <span>{dhanbad.address}</span>
              </div>
            </EditorialReveal>
          </div>

          {/* Wide-Format Dhanbad Showcase Photograph */}
          <ClipRevealFrame>
            <SubtleTiltCard intensity={2.0} className="relative overflow-hidden bg-[#172B22] border border-[#C6A66A]/30">
              <div className="aspect-[16/9] max-h-[600px] w-full overflow-hidden">
                <ParallaxFrame className="w-full h-full">
                  <ResilientImage
                    src={dhanbad.media.src}
                    alt="Sambodhi Retreat Dhanbad poolside sanctuary and timber pavilions"
                    className="w-full h-full object-cover"
                  />
                </ParallaxFrame>
              </div>
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#101E19]/85 via-transparent to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-6 sm:p-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div className="space-y-1 text-[#F5F1E8]">
                  <p className="text-[10px] uppercase tracking-[0.22em] text-[#C6A66A]">
                    {dhanbad.eyebrow} · NH-2, Jealgora, Govindpur
                  </p>
                  <p className="font-editorial text-2xl sm:text-3xl">{dhanbad.name}</p>
                </div>

                <MagneticCTA>
                  <Link
                    to="/destinations/dhanbad"
                    className="group inline-flex items-center gap-3 px-7 py-3.5 text-xs font-semibold tracking-[0.18em] uppercase bg-[#C6A66A] text-[#101E19] hover:bg-[#d5b982] transition-colors whitespace-nowrap"
                  >
                    <span>Explore Dhanbad</span>
                    <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
                  </Link>
                </MagneticCTA>
              </div>
            </SubtleTiltCard>
          </ClipRevealFrame>

          {/* Verified Dhanbad Gallery Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
            {DHANBAD_GALLERY.map((item, idx) => (
              <ClipRevealFrame key={item.title} delay={Math.min(idx * 0.08, 0.24)}>
                <div className="group space-y-3">
                  <div className="aspect-[4/3] overflow-hidden bg-[#172B22] border border-[#C6A66A]/25">
                    <ResilientImage
                      src={item.media.src}
                      alt={item.title}
                      className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                  </div>
                  <h4 className="font-editorial text-2xl text-[#101E19]">{item.title}</h4>
                  <p className="text-xs text-[#344536] leading-relaxed">{item.caption}</p>
                </div>
              </ClipRevealFrame>
            ))}
          </div>
        </div>
      </div>

      {/* =====================================================================
          C. DESTINATION 02 — BODHGAYA (#172B22 DEEP FOREST SERENITY)
         ===================================================================== */}
      <div className="py-24 lg:py-36 bg-[#172B22] text-[#F5F1E8] border-y border-[#C6A66A]/20">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            <EditorialReveal className="lg:col-span-5 space-y-6">
              <div className="flex items-center gap-3 text-[11px] uppercase tracking-[0.26em] text-[#C6A66A]">
                <span>02 · Bodhgaya, Bihar</span>
                <span className="w-8 h-px bg-[#C6A66A]/65" aria-hidden="true" />
              </div>

              <h3 className="font-editorial text-4xl sm:text-5xl lg:text-[3.75rem] text-[#F5F1E8] leading-[1.04]">
                <WordReveal text="Discover a Sense of Serenity." />
              </h3>

              <p className="text-sm sm:text-base text-[#D9D0BD]/92 leading-relaxed">
                Experience the distinctive atmosphere of Bodhgaya, a destination deeply connected with peace, spirituality and cultural heritage.
              </p>

              <p className="text-xs sm:text-sm text-[#D9D0BD]/80 leading-relaxed">
                {bodhgaya.description}
              </p>

              <ul className="space-y-2.5 pt-2 text-xs sm:text-sm text-[#D9D0BD]/90">
                {bodhgaya.highlights.map((highlight) => (
                  <li key={highlight} className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-[#C6A66A] shrink-0 mt-0.5" />
                    <span>{highlight}</span>
                  </li>
                ))}
              </ul>

              <div className="pt-3 border-t border-[#C6A66A]/20 space-y-3 text-xs text-[#D9D0BD]/85">
                <div className="flex items-start gap-2.5">
                  <MapPin className="w-3.5 h-3.5 text-[#C6A66A] shrink-0 mt-0.5" />
                  <span>{bodhgaya.address}</span>
                </div>
                <p className="tabular-nums text-[#C6A66A]">
                  {bodhgaya.phone}
                  {bodhgaya.secondaryPhone ? ` · ${bodhgaya.secondaryPhone}` : ''}
                </p>
              </div>

              <div className="pt-2">
                <MagneticCTA>
                  <Link
                    to="/destinations/bodhgaya"
                    className="group inline-flex items-center gap-3 px-7 py-3.5 text-xs font-semibold tracking-[0.18em] uppercase bg-[#C6A66A] text-[#101E19] hover:bg-[#d5b982] transition-colors whitespace-nowrap"
                  >
                    <span>Explore Bodhgaya</span>
                    <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
                  </Link>
                </MagneticCTA>
              </div>
            </EditorialReveal>

            {/* Right: Bodhgaya Architectural & Visual Gallery Slots (Editable Verified Photography Placeholders) */}
            <div className="lg:col-span-7 space-y-6">
              <ClipRevealFrame>
                <SubtleTiltCard
                  intensity={2.2}
                  className="relative aspect-[16/10] bg-gradient-to-br from-[#101E19] via-[#243A2E] to-[#101E19] border border-[#C6A66A]/35 p-8 sm:p-12 flex flex-col justify-between overflow-hidden"
                >
                  <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.22em] text-[#C6A66A]">
                    <span>{bodhgaya.eyebrow}</span>
                    <span>Bodhgaya, Bihar</span>
                  </div>

                  <div className="my-auto py-8 border-y border-[#C6A66A]/20 space-y-3 max-w-lg">
                    <p className="text-[10px] uppercase tracking-[0.24em] text-[#D9D0BD]/70">
                      Editable Bodhgaya Property Media Frame
                    </p>
                    <h4 className="font-editorial text-3xl sm:text-4xl text-[#F5F1E8] leading-tight">
                      {bodhgaya.name}
                    </h4>
                    <p className="text-xs sm:text-sm text-[#D9D0BD]/85 leading-relaxed">
                      Slot reserved exclusively for verified Sambodhi Bodhgaya property photography so Dhanbad and Bodhgaya visuals remain strictly separated.
                    </p>
                  </div>

                  <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.18em] text-[#D9D0BD]/75">
                    <span>Hathiyar, Bodhgaya · Gaya</span>
                    <span className="text-[#C6A66A]">Peace &amp; Spiritual Heritage</span>
                  </div>
                </SubtleTiltCard>
              </ClipRevealFrame>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                {BODHGAYA_VISUAL_SLOTS.map((slot, idx) => (
                  <EditorialReveal
                    key={slot.index}
                    delay={idx * 0.08}
                    className="bg-[#101E19]/70 border border-[#C6A66A]/25 p-5 space-y-2.5"
                  >
                    <p className="text-[10px] uppercase tracking-[0.2em] text-[#C6A66A]">
                      {slot.index} · {slot.slotLabel}
                    </p>
                    <h5 className="font-editorial text-xl text-[#F5F1E8] leading-snug">
                      {slot.title}
                    </h5>
                    <p className="text-xs text-[#D9D0BD]/75 leading-relaxed">{slot.note}</p>
                  </EditorialReveal>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* =====================================================================
          D. TWO DESTINATIONS — SIDE-BY-SIDE COMPARISON (#F5F1E8 SOFT IVORY)
         ===================================================================== */}
      <div className="py-24 lg:py-36 bg-[#F5F1E8] text-[#292A25]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-14">
          <EditorialReveal className="max-w-3xl space-y-4">
            <div className="flex items-center gap-3 text-[11px] uppercase tracking-[0.26em] text-[#C6A66A]">
              <span>Two Sanctuaries Side by Side</span>
              <span className="w-8 h-px bg-[#C6A66A]/65" aria-hidden="true" />
            </div>
            <h3 className="font-editorial text-4xl sm:text-5xl lg:text-6xl text-[#101E19] leading-[1.05]">
              <WordReveal text="Two Settings, One Sambodhi Spirit." />
            </h3>
          </EditorialReveal>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-12 border-t border-[#292A25]/12 pt-12">
            {/* LEFT: DHANBAD */}
            <ClipRevealFrame>
              <Link to="/destinations/dhanbad" className="group block space-y-5">
                <div className="aspect-[16/10] overflow-hidden bg-[#172B22] border border-[#C6A66A]/30">
                  <ResilientImage
                    src={dhanbad.media.src}
                    alt={dhanbad.name}
                    className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                </div>
                <div className="space-y-2.5 border-b border-[#C6A66A]/35 pb-6">
                  <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.22em] text-[#C6A66A]">
                    <span>Dhanbad, Jharkhand</span>
                    <span className="inline-flex items-center gap-1.5 text-[#101E19] group-hover:text-[#C6A66A] transition-colors">
                      <span>Explore Destination</span>
                      <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                    </span>
                  </div>
                  <h4 className="font-editorial text-3xl sm:text-4xl text-[#101E19] group-hover:text-[#344536] transition-colors">
                    Dhanbad
                  </h4>
                  <p className="text-sm text-[#344536] leading-relaxed transition-opacity duration-300 group-hover:opacity-100 opacity-90">
                    {dhanbad.description}
                  </p>
                </div>
              </Link>
            </ClipRevealFrame>

            {/* RIGHT: BODHGAYA */}
            <ClipRevealFrame delay={0.1}>
              <Link to="/destinations/bodhgaya" className="group block space-y-5">
                <div className="aspect-[16/10] overflow-hidden bg-gradient-to-br from-[#101E19] via-[#172B22] to-[#243A2E] border border-[#C6A66A]/35 p-8 flex flex-col justify-between transition-transform duration-700 ease-out group-hover:scale-[1.02]">
                  <span className="text-[10px] uppercase tracking-[0.24em] text-[#C6A66A]">
                    Editable Property Visual · Bodhgaya
                  </span>
                  <div className="space-y-2">
                    <p className="font-editorial text-3xl sm:text-4xl text-[#F5F1E8]">
                      Sambodhi Retreat — Bodhgaya
                    </p>
                    <p className="text-xs text-[#D9D0BD]/80 max-w-md leading-relaxed">
                      Awaiting verified Sambodhi Bodhgaya property photography · Hathiyar, Bodhgaya, Bihar
                    </p>
                  </div>
                  <span className="text-[10px] uppercase tracking-[0.2em] text-[#D9D0BD]/70">
                    Peace · Spirituality · Cultural Heritage
                  </span>
                </div>
                <div className="space-y-2.5 border-b border-[#C6A66A]/35 pb-6">
                  <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.22em] text-[#C6A66A]">
                    <span>Bodhgaya, Bihar</span>
                    <span className="inline-flex items-center gap-1.5 text-[#101E19] group-hover:text-[#C6A66A] transition-colors">
                      <span>Explore Destination</span>
                      <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                    </span>
                  </div>
                  <h4 className="font-editorial text-3xl sm:text-4xl text-[#101E19] group-hover:text-[#344536] transition-colors">
                    Bodhgaya
                  </h4>
                  <p className="text-sm text-[#344536] leading-relaxed transition-opacity duration-300 group-hover:opacity-100 opacity-90">
                    {bodhgaya.description}
                  </p>
                </div>
              </Link>
            </ClipRevealFrame>
          </div>
        </div>
      </div>

      {/* =====================================================================
          E. A SHARED SAMBODHI PHILOSOPHY (#101E19 FULL-WIDTH EDITORIAL)
         ===================================================================== */}
      <div
        ref={sharedRef}
        className="relative py-36 lg:py-48 bg-[#101E19] text-[#F5F1E8] overflow-hidden"
      >
        <motion.div
          style={reduceMotion ? undefined : { scale: sharedScale }}
          className="pointer-events-none absolute inset-0"
        >
          <ResilientImage
            src={MEDIA_REGISTRY.grandLawnEvents.src}
            alt="Sambodhi Retreat manicured evening lawns and natural surroundings"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#101E19]/92 via-[#172B22]/60 to-[#101E19]/88" />
        </motion.div>

        <motion.div
          style={reduceMotion ? undefined : { y: sharedTextY }}
          className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-8 text-center space-y-6"
        >
          <EditorialReveal className="max-w-4xl mx-auto space-y-5">
            <p className="text-[11px] uppercase tracking-[0.3em] text-[#C6A66A]">
              Shared Philosophy
            </p>
            <h3 className="font-editorial text-4xl sm:text-6xl lg:text-[4.25rem] text-[#F5F1E8] leading-[1.04] uppercase">
              Two Places. One Way of Experiencing Life.
            </h3>
            <p className="text-sm sm:text-base lg:text-lg text-[#D9D0BD]/92 max-w-2xl mx-auto leading-relaxed">
              Wherever your journey takes you, discover the spirit of Sambodhi through thoughtful hospitality and a distinctive sense of place.
            </p>
          </EditorialReveal>
        </motion.div>
      </div>

      {/* =====================================================================
          F. CLOSING CTA (#101E19 MIDNIGHT FOREST)
         ===================================================================== */}
      <div className="py-24 lg:py-32 bg-[#101E19] text-[#F5F1E8] border-y border-[#C6A66A]/20">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 text-center space-y-8">
          <EditorialReveal className="max-w-3xl mx-auto space-y-5">
            <p className="text-[11px] uppercase tracking-[0.28em] text-[#C6A66A]">
              Plan Your Journey
            </p>
            <h3 className="font-editorial text-4xl sm:text-5xl lg:text-6xl text-[#F5F1E8] leading-[1.05]">
              Find Your Next Escape.
            </h3>
            <p className="text-sm sm:text-base text-[#D9D0BD]/92 max-w-xl mx-auto leading-relaxed">
              Explore our destinations and discover the Sambodhi experience.
            </p>
          </EditorialReveal>

          <EditorialReveal delay={0.12} className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <MagneticCTA>
              <Link
                to="/book"
                className="group inline-flex items-center gap-3 px-8 py-4 text-xs font-semibold tracking-[0.18em] uppercase bg-[#C6A66A] text-[#101E19] hover:bg-[#d5b982] transition-colors whitespace-nowrap"
              >
                <span>Discover Sambodhi</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
              </Link>
            </MagneticCTA>
          </EditorialReveal>
        </div>
      </div>
    </section>
  );
}
