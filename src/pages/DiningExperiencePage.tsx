import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Coffee,
  Expand,
  MapPin,
  Phone,
  Sparkles,
  UtensilsCrossed,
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
import {
  ClipRevealFrame,
  EditorialReveal,
  LineReveal,
  MagneticCTA,
  ParallaxFrame,
  WordReveal,
} from '../components/MotionPrimitives';

interface DiningExperiencePageProps {
  onOpenBooking: (preselectedRoom?: string) => void;
}

interface RomanticConcept {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  arrangementNote: string;
  description: string;
  src: string;
  alt: string;
}

interface SeatingCard {
  id: string;
  title: string;
  oneLiner: string;
  category: string;
  src: string;
  alt: string;
}

interface DayEveningStage {
  id: string;
  timeLabel: string;
  title: string;
  statusTag: string;
  description: string;
  src: string;
  alt: string;
}

interface GalleryItem {
  id: string;
  eyebrow: string;
  title: string;
  caption: string;
  src: string;
  alt: string;
  spanClass: string;
}

const ROMANTIC_CONCEPTS: RomanticConcept[] = [
  {
    id: 'intimate-table',
    number: '01',
    title: 'The Intimate Table',
    subtitle: 'Elegant two-person dining',
    arrangementNote: 'Proposed Indoor Arrangement · Upon Prior Enquiry',
    description:
      'Natural ivory table linen, warm stoneware plates, brushed gold cutlery, soft flickering taper candles, and understated white florals styled for quiet conversation.',
    src: '/src/assets/images/dining_exp_intimate_two_1797241095909.jpg',
    alt: 'Intimate two-person romantic dinner table with ivory linen, taper candles, white florals, stoneware plates, and crystal glasses',
  },
  {
    id: 'garden-setting',
    number: '02',
    title: 'The Garden Setting',
    subtitle: 'Romantic outdoor table arrangement',
    arrangementNote: 'Proposed Outdoor Concept · Subject to Venue & Weather Suitability',
    description:
      'An open-air teakwood table set beside manicured greenery and stone walkways in soft twilight glow, arranged selectively when outdoor grounds are available.',
    src: '/src/assets/images/dining_exp_outdoor_garden_1797241094516.jpg',
    alt: 'Open-air teak garden dining table dressed with linen napkins and floral centerpiece overlooking tropical lawns',
  },
  {
    id: 'evening-table',
    number: '03',
    title: 'The Evening Table',
    subtitle: 'Warm, intimate evening dining presentation',
    arrangementNote: 'Proposed Evening Concept · Subject to Property Approval',
    description:
      'Soft amber pendant light and hurricane candle lanterns framing an unhurried dinner service surrounded by lush foliage and calm night air.',
    src: '/src/assets/images/dining_exp_evening_ambience_1797241096300.jpg',
    alt: 'Warm evening candlelit dining table framed by tropical foliage and amber pendant lanterns',
  },
];

const SEATING_COLLECTION: SeatingCard[] = [
  {
    id: 'seat-two-person',
    title: 'Intimate Two-Person Tables',
    oneLiner: 'Thoughtfully proportioned settings for couples and quiet evening dinners.',
    category: 'Proposed Romantic Arrangement',
    src: '/src/assets/images/dining_exp_intimate_two_1797241095909.jpg',
    alt: 'Two-person table dressed with candles, crystal stemware, and understated white florals',
  },
  {
    id: 'seat-pavilion',
    title: 'Main Pavilion Seating',
    oneLiner: 'Cushioned teakwood chairs and stone tabletops beneath warm amber pendants.',
    category: 'Indoor Restaurant & Lounge',
    src: MEDIA_REGISTRY.bitBitsCafe.src,
    alt: 'Main dining pavilion seating with teakwood chairs, indoor plants, and warm ambient lighting',
  },
  {
    id: 'seat-family',
    title: 'Comfortable Family Tables',
    oneLiner: 'Generous wooden dining tables designed for relaxed multi-generational meals.',
    category: 'Proposed Family Table Setting',
    src: '/src/assets/images/dining_exp_family_indoor_1797241097429.jpg',
    alt: 'Indoor family dining table beneath timber beams surrounded by cushioned armchairs and warm lighting',
  },
  {
    id: 'seat-group-lawns',
    title: 'Group Celebration Seating',
    oneLiner: 'Coordinated outdoor banquet arrangements across lantern-lit resort lawns.',
    category: 'Celebrations & Group Enquiries',
    src: MEDIA_REGISTRY.grandLawnEvents.src,
    alt: 'Group celebration tables set across manicured lawns under warm evening lanterns',
  },
  {
    id: 'seat-cafe-lounge',
    title: 'Modern Café Lounge Corners',
    oneLiner: 'Relaxed wooden tables beside sunlit glass windows and the espresso counter.',
    category: 'Bit & Bits Café Lounge',
    src: '/src/assets/images/cafe_bar_counter_lounge_1797239930341.jpg',
    alt: 'Teakwood bar counter and cushioned café lounge chairs framed by lush indoor greenery',
  },
  {
    id: 'seat-garden-terrace',
    title: 'Garden Terrace Setting',
    oneLiner: 'Open-air stone terrace tables arranged selectively upon prior guest enquiry.',
    category: 'Enquiry-Based Outdoor Option',
    src: '/src/assets/images/dining_exp_outdoor_garden_1797241094516.jpg',
    alt: 'Open-air stone terrace teak table overlooking manicured lawns and palm trees',
  },
];

const DAY_TO_EVENING_STAGES: DayEveningStage[] = [
  {
    id: 'stage-daylight',
    timeLabel: 'Morning to Midday',
    title: 'Daylight Dining Beside Sunlit Lawns',
    statusTag: 'Proposed Visual Arrangement',
    description:
      'Crisp natural daylight streams through timber-framed glass doors, illuminating porcelain tableware, linen napkins, and lush green garden edges.',
    src: '/src/assets/images/dining_exp_daylight_afternoon_1797241096961.jpg',
    alt: 'Bright daylight resort dining table beside glass garden doors overlooking green lawns',
  },
  {
    id: 'stage-afternoon',
    timeLabel: 'Warm Afternoons',
    title: 'Calm Pavilion & Teakwood Comfort',
    statusTag: 'Indoor Dining Atmosphere',
    description:
      'Step inside from sunlit resort paths into shaded teak textures, indoor tropical greenery, and relaxed table pacing for lunch or coffee.',
    src: MEDIA_REGISTRY.bitBitsCafe.src,
    alt: 'Indoor Sambodhi dining room with stone tables, timber rafters, and potted tropical greenery',
  },
  {
    id: 'stage-dusk',
    timeLabel: 'Golden Hour Transition',
    title: 'Courtyard Reflections at Dusk',
    statusTag: 'Property Courtyard Dusk',
    description:
      'As afternoon softens into indigo twilight, warm pavilion lights glow across palm-lined pathways and still courtyard water.',
    src: MEDIA_REGISTRY.heroMain.src,
    alt: 'Sambodhi Retreat timber dining pavilion and courtyard at twilight dusk',
  },
  {
    id: 'stage-evening',
    timeLabel: 'Evening Dinner',
    title: 'Candlelit & Amber Pendant Ambience',
    statusTag: 'Proposed Visual Arrangement',
    description:
      'Warm glass lanterns, subtle candlelight across crystal glassware, and attentive table service set an unhurried evening mood.',
    src: '/src/assets/images/dining_exp_evening_ambience_1797241096300.jpg',
    alt: 'Twilight candlelit dinner table illuminated by warm glass pendants and garden lanterns',
  },
];

const DINING_OCCASIONS = [
  {
    title: 'Romantic Dinners',
    description:
      'Enquire in advance about quiet two-person table locations, understated floral accents, or candlelit dinner arrangements subject to availability.',
  },
  {
    title: 'Family Dining',
    description:
      'Comfortable indoor table setups welcoming parents, children, and visiting relatives for unhurried multi-cuisine lunches and dinners.',
  },
  {
    title: 'Special Celebrations',
    description:
      'Milestone anniversaries, birthdays, and intimate family gatherings coordinated thoughtfully with our hospitality desk upon prior request.',
  },
  {
    title: 'Group Dining',
    description:
      'Shared dining tables or lawn banquet arrangements for retreat groups, visiting colleagues, and family reunions off NH-2, Dhanbad.',
  },
  {
    title: 'Private Arrangements on Approval',
    description:
      'Bespoke seating locations or themed table styling can be discussed directly with the resort team and remain subject to property confirmation.',
  },
];

const MASONRY_GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'gal-romantic-hero',
    eyebrow: 'Signature Pavilion · Dusk',
    title: 'Timber Pavilion & Intimate Two-Person Setting',
    caption:
      'Proposed romantic pavilion layout combining warm pendant lighting, ivory linen, and low floral centrepiece.',
    src: '/src/assets/images/dining_exp_romantic_hero_1797241095213.jpg',
    alt: 'Two-person romantic dining table beneath timber pavilion rafters with candles and white florals',
    spanClass: 'lg:col-span-7 aspect-[16/10]',
  },
  {
    id: 'gal-intimate-close',
    eyebrow: 'Romantic Table Details',
    title: 'Ivory Linen, Stoneware & Taper Candles',
    caption:
      'Brushed champagne-gold cutlery, crystal stemware, and soft candlelight arranged for quiet evenings.',
    src: '/src/assets/images/dining_exp_intimate_two_1797241095909.jpg',
    alt: 'Close-up of romantic two-person table setting with stoneware plates, taper candles, and roses',
    spanClass: 'lg:col-span-5 aspect-[4/3] lg:aspect-[10/9]',
  },
  {
    id: 'gal-outdoor-garden',
    eyebrow: 'Enquiry-Based Outdoor Concept',
    title: 'Stone Terrace & Palm-Fringed Table',
    caption:
      'Open-air dining arrangement prepared selectively upon prior enquiry and suitable lawn conditions.',
    src: '/src/assets/images/dining_exp_outdoor_garden_1797241094516.jpg',
    alt: 'Outdoor garden dining table overlooking green tropical lawns at golden hour',
    spanClass: 'lg:col-span-4 aspect-[4/3]',
  },
  {
    id: 'gal-family-indoor',
    eyebrow: 'Indoor Family Hospitality',
    title: 'Pitched Timber Ceilings & Warm Pendants',
    caption:
      'Welcoming group table framed by indoor palms, cushioned teak chairs, and natural wood architecture.',
    src: '/src/assets/images/dining_exp_family_indoor_1797241097429.jpg',
    alt: 'Indoor family table beneath pitched wooden rafters with amber pendant lights',
    spanClass: 'lg:col-span-4 aspect-[4/3]',
  },
  {
    id: 'gal-daylight',
    eyebrow: 'Daylight Dining',
    title: 'Sunlit Garden Window Table',
    caption:
      'Bright afternoon light over porcelain dinnerware and tall timber glass doors facing the lawns.',
    src: '/src/assets/images/dining_exp_daylight_afternoon_1797241096961.jpg',
    alt: 'Sunlit afternoon dining table facing green gardens through timber doors',
    spanClass: 'lg:col-span-4 aspect-[4/3]',
  },
  {
    id: 'gal-indian-feast',
    eyebrow: 'The Restaurant · Culinary Craft',
    title: 'Hammered Brass & Regional Culinary Spread',
    caption:
      'Multi-cuisine Indian kitchen presentation with saffron pulao and blistered garlic butter naan.',
    src: '/src/assets/images/restaurant_indian_course_1797239142410.jpg',
    alt: 'North Indian curry served in hammered brass bowl beside saffron pulao and naan',
    spanClass: 'lg:col-span-4 aspect-[4/3]',
  },
  {
    id: 'gal-cafe-coolers',
    eyebrow: 'Bit & Bits Café Lounge',
    title: 'Iced Espresso & Citrus Mint Coolers',
    caption:
      'Laid-back café refreshments served on handcrafted wooden trays amid indoor greenery.',
    src: '/src/assets/images/cafe_cold_coffee_mocktail_1797239930112.jpg',
    alt: 'Tall iced espresso drink and sparkling citrus cooler on wooden tray',
    spanClass: 'lg:col-span-4 aspect-[4/3]',
  },
  {
    id: 'gal-dessert-finale',
    eyebrow: 'Evening Finales',
    title: 'Artisanal Desserts & Botanical Pours',
    caption:
      'Rich plated chocolate tart paired with saffron cream and spiced citrus refreshment at twilight.',
    src: '/src/assets/images/restaurant_dessert_beverage_1797239146107.jpg',
    alt: 'Plated dark chocolate tart with pistachio crumble beside chilled citrus beverage',
    spanClass: 'lg:col-span-4 aspect-[4/3]',
  },
];

export function DiningExperiencePage({ onOpenBooking }: DiningExperiencePageProps) {
  const reduceMotion = useReducedMotion();

  // Parallax hero motion (transform-only)
  const { scrollY } = useScroll();
  const heroBgY = useTransform(scrollY, [0, 800], reduceMotion ? ['0%', '0%'] : ['0%', '14%']);
  const heroScale = useTransform(scrollY, [0, 800], reduceMotion ? [1, 1] : [1.02, 1.09]);

  // Interactive Romantic Arrangement Selector & Day-to-Evening Selector
  const [activeRomanticIdx, setActiveRomanticIdx] = useState(0);
  const [activeStageIdx, setActiveStageIdx] = useState(0);

  // Unified Lightbox state (handles both Seating Collection and Masonry Gallery cleanly)
  const [lightboxItems, setLightboxItems] = useState<GalleryItem[]>([]);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const touchStartXRef = useRef<number | null>(null);

  const openGalleryLightbox = (items: GalleryItem[], index: number) => {
    setLightboxItems(items);
    setLightboxIdx(index);
  };

  const activeLightboxItem =
    lightboxIdx !== null ? lightboxItems[lightboxIdx] ?? null : null;

  useEffect(() => {
    if (lightboxIdx === null || lightboxItems.length === 0) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxIdx(null);
      } else if (e.key === 'ArrowRight') {
        setLightboxIdx((i) => (i === null ? null : (i + 1) % lightboxItems.length));
      } else if (e.key === 'ArrowLeft') {
        setLightboxIdx((i) =>
          i === null ? null : (i - 1 + lightboxItems.length) % lightboxItems.length
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxIdx, lightboxItems.length]);

  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  };

  const activeRomantic = ROMANTIC_CONCEPTS[activeRomanticIdx];
  const activeStage = DAY_TO_EVENING_STAGES[activeStageIdx];

  return (
    <div className="bg-[#F5F1E8] text-[#292A25] overflow-x-clip">
      {/* =====================================================================
          1. HERO — THE ART OF DINING
         ===================================================================== */}
      <section className="relative min-h-[94svh] flex flex-col justify-end pt-28 pb-12 sm:pb-16 overflow-hidden bg-[#101E19] text-[#F5F1E8]">
        <motion.div
          style={reduceMotion ? undefined : { y: heroBgY, scale: heroScale }}
          className="absolute inset-[-3%] w-[106%] h-[108%] pointer-events-none"
        >
          <ResilientImage
            src="/src/assets/images/dining_exp_romantic_hero_1797241095213.jpg"
            alt="Sambodhi Retreat romantic twilight pavilion table set with linen, taper candles, white flowers, and stoneware plates"
            priority
            className="w-full h-full object-cover"
          />
        </motion.div>

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#101E19] via-[#101E19]/64 to-[#101E19]/50" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#101E19]/92 via-[#101E19]/46 to-transparent" />

        <div className="relative z-10 max-w-[1440px] w-full mx-auto px-4 sm:px-8 space-y-8">
          {/* Breadcrumb */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#C6A66A]/22 pb-4">
            <nav
              aria-label="Breadcrumb"
              className="flex flex-wrap items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-[#D9D0BD]/85"
            >
              <Link to="/" className="hover:text-[#C6A66A] transition-colors">
                Home
              </Link>
              <ChevronRight
                className="w-3.5 h-3.5 text-[#C6A66A]/70 shrink-0"
                aria-hidden="true"
              />
              <Link
                to="/dining"
                className="hover:text-[#C6A66A] transition-colors"
              >
                Dining
              </Link>
              <ChevronRight
                className="w-3.5 h-3.5 text-[#C6A66A]/70 shrink-0"
                aria-hidden="true"
              />
              <span className="text-[#C6A66A]" aria-current="page">
                Dining Experience
              </span>
            </nav>

            <Link
              to="/dining"
              className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-[#D9D0BD]/85 hover:text-[#C6A66A] transition-colors whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Dining</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-end">
            <div className="lg:col-span-8 space-y-5">
              <div className="flex items-center gap-3">
                <span className="h-[1px] w-10 bg-[#C6A66A]" />
                <p className="text-[11px] uppercase tracking-[0.28em] text-[#C6A66A] font-medium">
                  THE DINING EXPERIENCE
                </p>
              </div>

              <h1 className="font-editorial text-4xl sm:text-6xl lg:text-[4.5rem] text-[#F5F1E8] leading-[1.03] uppercase">
                <LineReveal lines={['EVERY TABLE', 'HAS A STORY.']} />
              </h1>

              <EditorialReveal delay={0.14}>
                <p className="text-base sm:text-lg text-[#D9D0BD] max-w-2xl leading-relaxed">
                  Beautiful spaces, thoughtfully prepared cuisine and moments made to be remembered.
                </p>
              </EditorialReveal>

              <EditorialReveal delay={0.22}>
                <div className="pt-2 flex flex-wrap items-center gap-4">
                  <MagneticCTA>
                    <button
                      type="button"
                      onClick={() => scrollToSection('indoor-dining')}
                      className="inline-flex items-center gap-3 px-7 py-4 bg-[#C6A66A] text-[#101E19] text-xs font-semibold uppercase tracking-[0.2em] hover:bg-[#d7ba84] transition-colors cursor-pointer"
                    >
                      <span>Explore the Experience</span>
                      <ArrowDown className="w-4 h-4" />
                    </button>
                  </MagneticCTA>

                  <Link
                    to="/dining/restaurant"
                    className="inline-flex items-center gap-2.5 px-6 py-4 border border-[#C6A66A]/55 text-[#F5F1E8] text-xs uppercase tracking-[0.18em] hover:border-[#C6A66A] hover:bg-[#172B22] transition-colors"
                  >
                    <span>Discover Our Restaurant</span>
                    <ArrowRight className="w-4 h-4 text-[#C6A66A]" />
                  </Link>
                </div>
              </EditorialReveal>
            </div>

            <div className="lg:col-span-4">
              <EditorialReveal delay={0.26}>
                <div className="bg-[#101E19]/84 backdrop-blur-md border border-[#C6A66A]/35 p-6 sm:p-7 space-y-4">
                  <div className="flex items-center justify-between gap-4 border-b border-[#C6A66A]/20 pb-3">
                    <span className="text-[11px] uppercase tracking-[0.22em] text-[#C6A66A]">
                      Indoor &amp; Outdoor Dining
                    </span>
                    <Sparkles className="w-4 h-4 text-[#C6A66A]" />
                  </div>
                  <p className="font-editorial text-2xl sm:text-3xl text-[#F5F1E8] leading-snug">
                    Atmosphere, Seating &amp; Occasions
                  </p>
                  <p className="text-xs text-[#D9D0BD]/85 leading-relaxed">
                    Warm pavilion interiors, unhurried family tables, café lounge corners, and request-based romantic dining setups at Sambodhi Retreat, Dhanbad.
                  </p>
                  <p className="pt-1 border-t border-[#C6A66A]/20 text-[11px] uppercase tracking-[0.16em] text-[#D9D0BD]/75">
                    Special Setups Subject to Prior Enquiry
                  </p>
                </div>
              </EditorialReveal>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          2. INDOOR DINING SECTION
         ===================================================================== */}
      <section
        id="indoor-dining"
        className="py-20 sm:py-28 bg-[#F5F1E8] text-[#292A25] scroll-mt-20"
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end border-b border-[#292A25]/15 pb-10">
            <div className="lg:col-span-7 space-y-4">
              <div className="flex items-center gap-3">
                <span className="h-[1px] w-8 bg-[#C6A66A]" />
                <p className="text-[11px] uppercase tracking-[0.26em] text-[#8E6F36] font-medium">
                  01 · Indoor Dining
                </p>
              </div>
              <h2 className="font-editorial text-4xl sm:text-5xl text-[#101E19] leading-[1.06] uppercase">
                <WordReveal text="AN ATMOSPHERE MADE FOR COMING TOGETHER." />
              </h2>
            </div>

            <div className="lg:col-span-5">
              <EditorialReveal>
                <p className="text-sm sm:text-base text-[#344536] leading-relaxed">
                  Timber rafters overhead, amber glass pendant glow, stone-top tables, and lush indoor greenery create an inviting dining room where family, friends, and couples share unhurried meals comfortably.
                </p>
              </EditorialReveal>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* Primary Large Indoor Architectural Frame */}
            <div className="lg:col-span-7">
              <ClipRevealFrame className="border border-[#292A25]/12 bg-white p-3 sm:p-4">
                <ParallaxFrame className="aspect-[16/10]">
                  <ResilientImage
                    src={MEDIA_REGISTRY.bitBitsCafe.src}
                    alt="Sambodhi Retreat indoor dining pavilion with timber ceiling, amber pendant lighting, stone tables, and indoor plants"
                    className="w-full h-full object-cover"
                  />
                </ParallaxFrame>
                <div className="pt-4 pb-1 px-1 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#344536]">
                  <span className="font-medium text-[#101E19]">
                    Main Dining Pavilion · Timber Textures &amp; Warm Pendant Glow
                  </span>
                  <span className="text-[11px] uppercase tracking-[0.16em] text-[#8E6F36]">
                    Sambodhi Retreat · Dhanbad
                  </span>
                </div>
              </ClipRevealFrame>
            </div>

            {/* Supporting Interior Detail Frames */}
            <div className="lg:col-span-5 space-y-6">
              <ClipRevealFrame delay={0.1} className="border border-[#292A25]/12 bg-white p-3">
                <div className="aspect-[16/10] overflow-hidden">
                  <ResilientImage
                    src="/src/assets/images/dining_exp_family_indoor_1797241097429.jpg"
                    alt="Indoor wooden dining table set for a relaxed family dinner beneath warm amber lights"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="pt-3 px-1 pb-1 space-y-1">
                  <p className="text-[11px] uppercase tracking-[0.18em] text-[#8E6F36]">
                    Family &amp; Social Tables
                  </p>
                  <p className="font-editorial text-xl text-[#101E19]">
                    Cushioned Teak Seating &amp; Generous Tables
                  </p>
                </div>
              </ClipRevealFrame>

              <ClipRevealFrame delay={0.16} className="border border-[#292A25]/12 bg-white p-3">
                <div className="aspect-[16/10] overflow-hidden">
                  <ResilientImage
                    src="/src/assets/images/cafe_bar_counter_lounge_1797239930341.jpg"
                    alt="Adjoining café espresso bar counter and relaxed wooden interior seating"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="pt-3 px-1 pb-1 space-y-1">
                  <p className="text-[11px] uppercase tracking-[0.18em] text-[#8E6F36]">
                    Adjoining Lounge Corner
                  </p>
                  <p className="font-editorial text-xl text-[#101E19]">
                    Warm Wood Counter &amp; Sunlit Windows
                  </p>
                </div>
              </ClipRevealFrame>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          3. OUTDOOR DINING SECTION (ENQUIRY-BASED & HONESTLY FRAMED)
         ===================================================================== */}
      <section className="py-20 sm:py-28 bg-[#EFE9DC] text-[#292A25] border-t border-[#292A25]/10">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end border-b border-[#292A25]/15 pb-10">
            <div className="lg:col-span-7 space-y-4">
              <div className="flex items-center gap-3">
                <span className="h-[1px] w-8 bg-[#C6A66A]" />
                <p className="text-[11px] uppercase tracking-[0.26em] text-[#8E6F36] font-medium">
                  02 · Outdoor Dining Concepts
                </p>
              </div>
              <h2 className="font-editorial text-4xl sm:text-5xl text-[#101E19] leading-[1.06] uppercase">
                <WordReveal text="DINING, WITH A BREATH OF FRESH AIR." />
              </h2>
            </div>

            <div className="lg:col-span-5">
              <EditorialReveal>
                <p className="text-sm sm:text-base text-[#344536] leading-relaxed">
                  From manicured outdoor celebration lawns under evening lanterns to enquiry-based terrace tables nestled beside resort palms, open-air dining arrangements are thoughtfully coordinated with our team upon prior confirmation.
                </p>
              </EditorialReveal>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            <div className="lg:col-span-7">
              <ClipRevealFrame className="border border-[#292A25]/12 bg-white p-3 sm:p-4">
                <div className="aspect-[16/10] overflow-hidden">
                  <ResilientImage
                    src="/src/assets/images/dining_exp_outdoor_garden_1797241094516.jpg"
                    alt="Proposed open-air garden dining table overlooking green lawns and palms at Sambodhi Retreat"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="pt-4 px-2 pb-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#344536]">
                  <span className="font-medium text-[#101E19]">
                    Garden Terrace Concept · Arranged on Prior Enquiry
                  </span>
                  <span className="text-[11px] uppercase tracking-[0.16em] text-[#8E6F36]">
                    Weather &amp; Availability Subject
                  </span>
                </div>
              </ClipRevealFrame>
            </div>

            <div className="lg:col-span-5 space-y-6">
              <ClipRevealFrame delay={0.12} className="border border-[#292A25]/12 bg-white p-3">
                <div className="aspect-[16/10] overflow-hidden">
                  <ResilientImage
                    src={MEDIA_REGISTRY.grandLawnEvents.src}
                    alt="Sambodhi Retreat outdoor celebration lawn with banquet tables lit by warm twilight lanterns"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="pt-3 px-1 pb-1">
                  <p className="text-[11px] uppercase tracking-[0.18em] text-[#8E6F36]">
                    Verified Property Lawns
                  </p>
                  <p className="font-editorial text-xl text-[#101E19] mt-0.5">
                    Evening Lawn &amp; Group Celebration Tables
                  </p>
                </div>
              </ClipRevealFrame>

              <div className="border border-[#C6A66A]/45 bg-[#F5F1E8] p-6 space-y-3">
                <p className="text-[11px] uppercase tracking-[0.2em] text-[#8E6F36] font-medium">
                  Enquiry-Based Outdoor Service Notice
                </p>
                <p className="text-xs sm:text-sm text-[#344536] leading-relaxed">
                  Daily dining service centres within our main indoor pavilion. Open-air terrace or garden lawn setups are arranged strictly on prior enquiry, subject to weather conditions, guest count, and property approval.
                </p>
                <button
                  type="button"
                  onClick={() =>
                    onOpenBooking('Outdoor Garden Dining Arrangement Enquiry')
                  }
                  className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] text-[#101E19] font-medium hover:text-[#8E6F36] transition-colors cursor-pointer pt-1"
                >
                  <span>Enquire About Outdoor Arrangements</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#C6A66A]" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          4. ROMANTIC DINING — SIGNATURE EXPERIENCE
         ===================================================================== */}
      <section
        id="romantic-dining"
        className="py-24 sm:py-32 bg-[#101E19] text-[#F5F1E8] scroll-mt-20 border-t border-[#C6A66A]/20"
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end border-b border-[#C6A66A]/20 pb-10">
            <div className="lg:col-span-7 space-y-4">
              <div className="flex items-center gap-3">
                <span className="h-[1px] w-8 bg-[#C6A66A]" />
                <p className="text-[11px] uppercase tracking-[0.26em] text-[#C6A66A] font-medium">
                  03 · Signature Romantic Dining
                </p>
              </div>
              <h2 className="font-editorial text-4xl sm:text-6xl text-[#F5F1E8] leading-[1.04] uppercase">
                <WordReveal text="A TABLE FOR TWO. A MOMENT TO REMEMBER." />
              </h2>
            </div>

            <div className="lg:col-span-5 space-y-3">
              <EditorialReveal>
                <p className="text-sm sm:text-base text-[#D9D0BD]/88 leading-relaxed">
                  Understated ivory table linen, warm hurricane taper candles, subtle white florals, matte stoneware, and soft amber lighting compose an unhurried evening made purely for two.
                </p>
              </EditorialReveal>
            </div>
          </div>

          {/* Interactive Featured Proposed Romantic Concept */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
            <div className="lg:col-span-7">
              <div className="h-full border border-[#C6A66A]/30 bg-[#172B22] p-3 sm:p-4 flex flex-col justify-between">
                <div className="aspect-[16/11] overflow-hidden bg-[#0D1813]">
                  <ResilientImage
                    src={activeRomantic.src}
                    alt={activeRomantic.alt}
                    className="w-full h-full object-cover transition-transform duration-700"
                  />
                </div>
                <div className="pt-4 px-2 pb-2 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.2em] text-[#C6A66A]">
                      {activeRomantic.arrangementNote}
                    </p>
                    <h3 className="font-editorial text-2xl sm:text-3xl text-[#F5F1E8] mt-1">
                      {activeRomantic.title} — {activeRomantic.subtitle}
                    </h3>
                  </div>
                  <span className="text-xs text-[#D9D0BD]/70 tabular-nums shrink-0">
                    Concept {activeRomantic.number} / 03
                  </span>
                </div>
              </div>
            </div>

            {/* 3 Proposed Concept Switcher Cards */}
            <div className="lg:col-span-5 flex flex-col justify-between gap-4">
              {ROMANTIC_CONCEPTS.map((concept, idx) => {
                const isSelected = idx === activeRomanticIdx;
                return (
                  <button
                    key={concept.id}
                    type="button"
                    onClick={() => setActiveRomanticIdx(idx)}
                    className={`text-left p-5 sm:p-6 border transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#172B22] border-[#C6A66A]'
                        : 'bg-[#13221C] border-[#C6A66A]/22 hover:border-[#C6A66A]/60'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-[11px] uppercase tracking-[0.2em] text-[#C6A66A] tabular-nums">
                        Concept {concept.number} · {concept.subtitle}
                      </span>
                      <ArrowRight
                        className={`w-4 h-4 transition-transform ${
                          isSelected ? 'text-[#C6A66A] translate-x-0.5' : 'text-[#D9D0BD]/40'
                        }`}
                      />
                    </div>
                    <h3 className="font-editorial text-2xl text-[#F5F1E8] mt-1.5">
                      {concept.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#D9D0BD]/82 leading-relaxed mt-2">
                      {concept.description}
                    </p>
                  </button>
                );
              })}

              {/* Clear Enquiry & Approval Disclosure */}
              <div className="border border-[#C6A66A]/35 bg-[#15241D] p-5 space-y-3">
                <p className="text-[11px] uppercase tracking-[0.18em] text-[#C6A66A]">
                  Proposed Presentation Concepts · Prior Enquiry Required
                </p>
                <p className="text-xs text-[#D9D0BD]/82 leading-relaxed">
                  These arrangements represent creative presentation styles and are not permanent fixtures. Any bespoke table linen, florals, candlelight, or outdoor setting is subject to prior enquiry, property approval, and availability.
                </p>
                <button
                  type="button"
                  onClick={() =>
                    onOpenBooking(`Romantic Dining Concept · ${activeRomantic.title}`)
                  }
                  className="inline-flex items-center gap-2.5 px-6 py-3 bg-[#C6A66A] text-[#101E19] text-[11px] font-semibold uppercase tracking-[0.18em] hover:bg-[#d7ba84] transition-colors cursor-pointer"
                >
                  <span>Enquire About Romantic Dining</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          5. LUXURY SEATING COLLECTION
         ===================================================================== */}
      <section className="py-20 sm:py-28 bg-[#F5F1E8] text-[#292A25]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-12">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-[#292A25]/15 pb-8">
            <div className="space-y-3 max-w-2xl">
              <div className="flex items-center gap-3">
                <span className="h-[1px] w-8 bg-[#C6A66A]" />
                <p className="text-[11px] uppercase tracking-[0.26em] text-[#8E6F36] font-medium">
                  04 · Seating &amp; Table Styles
                </p>
              </div>
              <h2 className="font-editorial text-4xl sm:text-5xl text-[#101E19] leading-[1.06] uppercase">
                <WordReveal text="LUXURY SEATING COLLECTION." />
              </h2>
            </div>

            <p className="text-xs sm:text-sm text-[#344536] max-w-md leading-relaxed">
              Explore dining table settings across indoor pavilion corners, family tables, lounge seating, and enquiry-based outdoor lawns.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {SEATING_COLLECTION.map((card, idx) => (
              <button
                key={card.id}
                type="button"
                onClick={() =>
                  openGalleryLightbox(
                    SEATING_COLLECTION.map((s) => ({
                      id: s.id,
                      eyebrow: s.category,
                      title: s.title,
                      caption: s.oneLiner,
                      src: s.src,
                      alt: s.alt,
                      spanClass: '',
                    })),
                    idx
                  )
                }
                className="group text-left border border-[#292A25]/14 bg-white overflow-hidden flex flex-col cursor-pointer focus-visible:outline-2 focus-visible:outline-[#C6A66A]"
              >
                <div className="aspect-[4/3] w-full overflow-hidden bg-[#101E19] relative">
                  <ResilientImage
                    src={card.src}
                    alt={card.alt}
                    className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                  />
                  <div className="absolute top-3.5 right-3.5 w-9 h-9 bg-[#101E19]/78 border border-[#C6A66A]/45 text-[#F5F1E8] inline-flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <Expand className="w-4 h-4" />
                  </div>
                </div>

                <div className="p-6 space-y-2 flex-1 flex flex-col justify-between">
                  <div className="space-y-1.5">
                    <p className="text-[11px] uppercase tracking-[0.18em] text-[#8E6F36]">
                      {card.category}
                    </p>
                    <h3 className="font-editorial text-2xl text-[#101E19] group-hover:text-[#344536] transition-colors">
                      {card.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#344536] leading-relaxed">
                      {card.oneLiner}
                    </p>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          6. DAY-TO-EVENING DINING SEQUENCE
         ===================================================================== */}
      <section className="py-20 sm:py-28 bg-[#172B22] text-[#F5F1E8] border-t border-[#C6A66A]/20">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end border-b border-[#C6A66A]/20 pb-10">
            <div className="lg:col-span-7 space-y-4">
              <div className="flex items-center gap-3">
                <span className="h-[1px] w-8 bg-[#C6A66A]" />
                <p className="text-[11px] uppercase tracking-[0.26em] text-[#C6A66A] font-medium">
                  05 · Atmosphere Through the Day
                </p>
              </div>
              <h2 className="font-editorial text-4xl sm:text-5xl text-[#F5F1E8] leading-[1.06] uppercase">
                <WordReveal text="FROM GOLDEN AFTERNOONS TO INTIMATE EVENINGS." />
              </h2>
            </div>

            <div className="lg:col-span-5">
              <EditorialReveal>
                <p className="text-sm sm:text-base text-[#D9D0BD]/88 leading-relaxed">
                  Light transforms the dining mood hour by hour—from sunlit garden mornings and warm teak afternoons to amber lanterns and candlelit twilight dinners.
                </p>
              </EditorialReveal>
            </div>
          </div>

          {/* 4-Stage Interactive Sequence */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            <div className="lg:col-span-5 flex flex-col justify-between gap-3">
              {DAY_TO_EVENING_STAGES.map((stage, idx) => {
                const active = idx === activeStageIdx;
                return (
                  <button
                    key={stage.id}
                    type="button"
                    onClick={() => setActiveStageIdx(idx)}
                    className={`text-left p-5 border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#101E19] border-[#C6A66A]'
                        : 'bg-[#172B22] border-[#C6A66A]/20 hover:border-[#C6A66A]/55'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-[11px] uppercase tracking-[0.2em] text-[#C6A66A]">
                        0{idx + 1} · {stage.timeLabel}
                      </span>
                      <span className="text-[10px] uppercase tracking-[0.14em] text-[#D9D0BD]/70">
                        {stage.statusTag}
                      </span>
                    </div>
                    <h3 className="font-editorial text-2xl text-[#F5F1E8] mt-1">
                      {stage.title}
                    </h3>
                    <p className="text-xs text-[#D9D0BD]/80 leading-relaxed mt-1.5">
                      {stage.description}
                    </p>
                  </button>
                );
              })}
            </div>

            <div className="lg:col-span-7">
              <div className="h-full border border-[#C6A66A]/30 bg-[#101E19] p-3 sm:p-4 flex flex-col justify-between">
                <div className="aspect-[16/11] overflow-hidden">
                  <ResilientImage
                    src={activeStage.src}
                    alt={activeStage.alt}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="pt-4 px-2 pb-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.2em] text-[#C6A66A]">
                      {activeStage.timeLabel} · {activeStage.statusTag}
                    </p>
                    <h3 className="font-editorial text-2xl text-[#F5F1E8] mt-0.5">
                      {activeStage.title}
                    </h3>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          7. FOOD & TABLE PRESENTATION (SEPARATE LINKS TO RESTAURANT & CAFÉ)
         ===================================================================== */}
      <section className="py-20 sm:py-28 bg-[#EFE9DC] text-[#292A25] border-t border-[#292A25]/10">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end border-b border-[#292A25]/15 pb-8">
            <div className="lg:col-span-7 space-y-3">
              <div className="flex items-center gap-3">
                <span className="h-[1px] w-8 bg-[#C6A66A]" />
                <p className="text-[11px] uppercase tracking-[0.26em] text-[#8E6F36] font-medium">
                  06 · Culinary Destinations
                </p>
              </div>
              <h2 className="font-editorial text-4xl sm:text-5xl text-[#101E19] leading-[1.06] uppercase">
                <WordReveal text="CUISINE CRAFTED FOR TWO DISTINCT SPACES." />
              </h2>
            </div>

            <div className="lg:col-span-5">
              <p className="text-sm text-[#344536] leading-relaxed">
                Explore multi-cuisine entrées at The Restaurant or freshly brewed espresso, cold beverages, and snacks at Bit &amp; Bits Café—each curated on its own dedicated menu.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* The Restaurant Card */}
            <div className="border border-[#292A25]/14 bg-white p-5 sm:p-7 space-y-6">
              <div className="grid grid-cols-2 gap-3">
                <div className="aspect-[4/3] overflow-hidden bg-[#101E19]">
                  <ResilientImage
                    src="/src/assets/images/restaurant_indian_course_1797239142410.jpg"
                    alt="Multi-cuisine Indian dining course plated in brassware at Sambodhi Restaurant"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="aspect-[4/3] overflow-hidden bg-[#101E19]">
                  <ResilientImage
                    src="/src/assets/images/restaurant_continental_plate_1797239143318.jpg"
                    alt="Contemporary Continental main course plate at Sambodhi Restaurant"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>

              <div className="space-y-3">
                <p className="text-[11px] uppercase tracking-[0.2em] text-[#8E6F36]">
                  Multi-Cuisine Resort Dining
                </p>
                <h3 className="font-editorial text-3xl text-[#101E19]">
                  The Restaurant
                </h3>
                <p className="text-sm text-[#344536] leading-relaxed">
                  Thoughtfully prepared Indian, Continental, and Chinese dishes served with attentive hospitality for family lunches, couples, and group celebrations.
                </p>
                <div className="pt-2">
                  <Link
                    to="/dining/restaurant"
                    className="inline-flex items-center gap-2.5 px-6 py-3.5 bg-[#101E19] text-[#F5F1E8] text-xs font-semibold uppercase tracking-[0.18em] hover:bg-[#172B22] transition-colors"
                  >
                    <UtensilsCrossed className="w-4 h-4 text-[#C6A66A]" />
                    <span>Explore Restaurant Menu</span>
                  </Link>
                </div>
              </div>
            </div>

            {/* Bit & Bits Café Card */}
            <div className="border border-[#292A25]/14 bg-white p-5 sm:p-7 space-y-6">
              <div className="grid grid-cols-2 gap-3">
                <div className="aspect-[4/3] overflow-hidden bg-[#1F1A15]">
                  <ResilientImage
                    src="/src/assets/images/cafe_hot_espresso_1797239930444.jpg"
                    alt="Hot espresso latte art served in ceramic mug at Bit & Bits Café"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="aspect-[4/3] overflow-hidden bg-[#1F1A15]">
                  <ResilientImage
                    src="/src/assets/images/cafe_cold_coffee_mocktail_1797239930112.jpg"
                    alt="Iced coffee and botanical cooler on wooden café tray"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>

              <div className="space-y-3">
                <p className="text-[11px] uppercase tracking-[0.2em] text-[#8E6F36]">
                  Modern Café Lounge
                </p>
                <h3 className="font-editorial text-3xl text-[#101E19]">
                  Bit &amp; Bits Café
                </h3>
                <p className="text-sm text-[#344536] leading-relaxed">
                  A relaxed wooden lounge for hot espresso, chilled brews, botanical mocktails, grilled sourdough sandwiches, quick bites, and freshly baked pastries.
                </p>
                <div className="pt-2">
                  <Link
                    to="/dining/cafe"
                    className="inline-flex items-center gap-2.5 px-6 py-3.5 border border-[#101E19] text-[#101E19] text-xs font-semibold uppercase tracking-[0.18em] hover:bg-[#101E19] hover:text-[#F5F1E8] transition-colors"
                  >
                    <Coffee className="w-4 h-4 text-[#8E6F36]" />
                    <span>Explore Café Menu</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          8. DINING OCCASIONS (ENQUIRY THEMES)
         ===================================================================== */}
      <section className="py-20 sm:py-28 bg-[#F5F1E8] text-[#292A25] border-t border-[#292A25]/10">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-5 space-y-5">
              <div className="flex items-center gap-3">
                <span className="h-[1px] w-8 bg-[#C6A66A]" />
                <p className="text-[11px] uppercase tracking-[0.26em] text-[#8E6F36] font-medium">
                  07 · Occasions &amp; Enquiries
                </p>
              </div>
              <h2 className="font-editorial text-4xl sm:text-5xl text-[#101E19] leading-[1.06] uppercase">
                GATHERINGS SHAPED AROUND YOUR MOMENT.
              </h2>
              <p className="text-sm sm:text-base text-[#344536] leading-relaxed">
                Every dining occasion at Sambodhi Retreat is coordinated personally by our hospitality team. Share your preferred setting and date so our resort desk can confirm feasibility and arrangements.
              </p>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() =>
                    onOpenBooking('Dining Occasion & Group Arrangement Enquiry')
                  }
                  className="inline-flex items-center gap-2.5 px-6 py-3.5 bg-[#101E19] text-[#F5F1E8] text-xs uppercase tracking-[0.18em] hover:bg-[#172B22] transition-colors cursor-pointer"
                >
                  <span>Discuss Your Occasion</span>
                  <ArrowRight className="w-4 h-4 text-[#C6A66A]" />
                </button>
              </div>
            </div>

            <div className="lg:col-span-7 divide-y divide-[#292A25]/14 border-y border-[#292A25]/14">
              {DINING_OCCASIONS.map((occasion, idx) => (
                <div
                  key={occasion.title}
                  className="py-5 sm:py-6 grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-6 items-baseline"
                >
                  <div className="sm:col-span-4 flex items-baseline gap-3">
                    <span className="text-[11px] uppercase tracking-[0.18em] text-[#8E6F36] tabular-nums">
                      0{idx + 1}
                    </span>
                    <h3 className="font-editorial text-2xl text-[#101E19]">
                      {occasion.title}
                    </h3>
                  </div>
                  <p className="sm:col-span-8 text-xs sm:text-sm text-[#344536] leading-relaxed">
                    {occasion.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          9. PREMIUM IMAGE GALLERY (MASONRY LAYOUT + LIGHTBOX)
         ===================================================================== */}
      <section className="py-20 sm:py-28 bg-[#EFE9DC] text-[#292A25] border-t border-[#292A25]/10">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-12">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-[#292A25]/15 pb-8">
            <div className="space-y-3 max-w-2xl">
              <div className="flex items-center gap-3">
                <span className="h-[1px] w-8 bg-[#C6A66A]" />
                <p className="text-[11px] uppercase tracking-[0.26em] text-[#8E6F36] font-medium">
                  08 · Visual Dining Archive
                </p>
              </div>
              <h2 className="font-editorial text-4xl sm:text-5xl text-[#101E19] leading-[1.06] uppercase">
                <WordReveal text="SPACES, LIGHT & CULINARY DETAILS." />
              </h2>
            </div>

            <p className="text-xs sm:text-sm text-[#344536] max-w-md leading-relaxed">
              Explore indoor pavilions, open-air lawns, romantic table styling, luxury seating, café lounges, and plated cuisine across Sambodhi Retreat.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8">
            {MASONRY_GALLERY_ITEMS.map((item, idx) => (
              <div
                key={item.id}
                className={`${item.spanClass} group relative overflow-hidden border border-[#292A25]/12 bg-[#101E19]`}
              >
                <button
                  type="button"
                  onClick={() => openGalleryLightbox(MASONRY_GALLERY_ITEMS, idx)}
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

                  <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
                    <div className="space-y-1 max-w-xl">
                      <p className="text-[11px] uppercase tracking-[0.2em] text-[#C6A66A]">
                        {item.eyebrow}
                      </p>
                      <h3 className="font-editorial text-2xl text-[#F5F1E8]">
                        {item.title}
                      </h3>
                      <p className="text-xs text-[#D9D0BD]/85 leading-relaxed">
                        {item.caption}
                      </p>
                    </div>
                  </div>
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          10. ENQUIRY SECTION
         ===================================================================== */}
      <section className="py-24 sm:py-32 bg-[#101E19] text-[#F5F1E8] border-t border-[#C6A66A]/20">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-8 text-center space-y-7">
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
            <WordReveal text="MAKE YOUR NEXT MEAL A LITTLE MORE SPECIAL." />
          </h2>

          <EditorialReveal delay={0.1}>
            <p className="text-base sm:text-lg text-[#D9D0BD] max-w-2xl mx-auto leading-relaxed">
              Whether you are planning a relaxed meal, a special evening or a memorable dining occasion, connect with our team to explore the possibilities.
            </p>
          </EditorialReveal>

          <EditorialReveal delay={0.16}>
            <div className="pt-3 flex flex-wrap items-center justify-center gap-4">
              <MagneticCTA>
                <button
                  type="button"
                  onClick={() =>
                    onOpenBooking('Romantic Dining & Special Table Enquiry')
                  }
                  className="inline-flex items-center gap-3 px-7 py-4 bg-[#C6A66A] text-[#101E19] text-xs font-semibold uppercase tracking-[0.2em] hover:bg-[#d7ba84] transition-colors cursor-pointer"
                >
                  <span>Enquire About Romantic Dining</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </MagneticCTA>

              <Link
                to="/dining/restaurant#restaurant-menu"
                className="inline-flex items-center gap-2.5 px-6 py-4 border border-[#C6A66A]/55 text-[#F5F1E8] text-xs uppercase tracking-[0.18em] hover:border-[#C6A66A] hover:bg-[#172B22] transition-colors"
              >
                <UtensilsCrossed className="w-4 h-4 text-[#C6A66A]" />
                <span>Explore Restaurant Menu</span>
              </Link>

              <Link
                to="/dining/cafe#cafe-menu"
                className="inline-flex items-center gap-2.5 px-6 py-4 border border-[#C6A66A]/55 text-[#F5F1E8] text-xs uppercase tracking-[0.18em] hover:border-[#C6A66A] hover:bg-[#172B22] transition-colors"
              >
                <Coffee className="w-4 h-4 text-[#C6A66A]" />
                <span>Explore Café Menu</span>
              </Link>

              <Link
                to="/contact"
                className="inline-flex items-center gap-2.5 px-6 py-4 border border-[#D9D0BD]/35 text-[#D9D0BD] text-xs uppercase tracking-[0.18em] hover:border-[#C6A66A] hover:text-[#F5F1E8] transition-colors"
              >
                <span>Contact Sambodhi</span>
                <ArrowRight className="w-4 h-4 text-[#C6A66A]" />
              </Link>
            </div>
          </EditorialReveal>

          <div className="pt-8 border-t border-[#C6A66A]/18 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-xs text-[#D9D0BD]/75">
            <span className="inline-flex items-center gap-2">
              <MapPin className="w-3.5 h-3.5 text-[#C6A66A]" />
              <span>{VERIFIED_CONTACT.dhanbad.address}</span>
            </span>
            <a
              href={VERIFIED_CONTACT.dhanbad.phoneHref}
              className="inline-flex items-center gap-2 hover:text-[#C6A66A] transition-colors tabular-nums"
            >
              <Phone className="w-3.5 h-3.5 text-[#C6A66A]" />
              <span>{VERIFIED_CONTACT.dhanbad.phone}</span>
            </a>
          </div>
        </div>
      </section>

      {/* =====================================================================
          FULLSCREEN GALLERY LIGHTBOX (ESC / ARROWS / TOUCH SWIPE)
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
            if (touchStartXRef.current === null || lightboxItems.length === 0) return;
            const endX = e.changedTouches[0]?.clientX ?? touchStartXRef.current;
            const delta = endX - touchStartXRef.current;
            if (delta > 50) {
              setLightboxIdx((i) =>
                i === null
                  ? null
                  : (i - 1 + lightboxItems.length) % lightboxItems.length
              );
            } else if (delta < -50) {
              setLightboxIdx((i) =>
                i === null ? null : (i + 1) % lightboxItems.length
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
                  {(lightboxIdx ?? 0) + 1} / {lightboxItems.length}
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
                      : (i - 1 + lightboxItems.length) % lightboxItems.length
                  )
                }
                aria-label="Previous dining photograph"
                className="w-10 h-10 border border-[#C6A66A]/40 inline-flex items-center justify-center text-[#F5F1E8] hover:border-[#C6A66A] cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() =>
                  setLightboxIdx((i) =>
                    i === null ? null : (i + 1) % lightboxItems.length
                  )
                }
                aria-label="Next dining photograph"
                className="w-10 h-10 border border-[#C6A66A]/40 inline-flex items-center justify-center text-[#F5F1E8] hover:border-[#C6A66A] cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
