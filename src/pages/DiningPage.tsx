import { ArrowDown, ArrowRight, ChevronRight, Coffee, MapPin, Phone, UtensilsCrossed } from 'lucide-react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  CAFE_MENU_CATEGORIES,
  DEFAULT_CAFE_MENU_ITEMS,
  type CafeMenuItem,
} from '../data/cafeMenuData';
import {
  DEFAULT_RESTAURANT_MENU_ITEMS,
  RESTAURANT_MENU_CATEGORIES,
  type RestaurantMenuItem,
} from '../data/restaurantMenuData';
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

interface DiningPageProps {
  onOpenBooking?: (preselectedRoom?: string) => void;
}

interface DiningDestinationCard {
  id: string;
  numberLabel: string;
  heading: string;
  subtitle: string;
  description: string;
  editorialDetail: string;
  to: string;
  ctaLabel: string;
  secondaryLink?: {
    label: string;
    to: string;
  };
  image: {
    src: string;
    alt: string;
    caption: string;
  };
}

const DINING_DESTINATIONS: DiningDestinationCard[] = [
  {
    id: 'restaurant',
    numberLabel: '01 — THE RESTAURANT',
    heading: 'THE RESTAURANT',
    subtitle: 'Multi-Cuisine Resort Dining',
    description:
      'Discover a thoughtfully prepared selection of multi-cuisine dishes in a welcoming resort restaurant.',
    editorialDetail:
      'Served across sunlit and evening pavilion tables featuring Indian regional classics, Continental plates, wok-tossed Chinese favourites, tandoor breads, and plated desserts.',
    to: '/dining/restaurant',
    ctaLabel: 'Discover More',
    secondaryLink: {
      label: 'Restaurant Menu',
      to: '/dining/restaurant#restaurant-menu',
    },
    image: {
      src: '/src/assets/images/dining_restaurant_card_1797241570818.jpg',
      alt: 'Multi-cuisine resort dining spread with hammered brass bowls, charred naan, seasonal plated entrée, and warm pendant light at Sambodhi Retreat',
      caption: 'The Restaurant · Multi-Cuisine Table Service',
    },
  },
  {
    id: 'cafe',
    numberLabel: '02 — BIT & BITS CAFÉ',
    heading: 'BIT & BITS CAFÉ',
    subtitle: 'Coffee, Conversations & Relaxed Moments',
    description:
      'Enjoy a warm café atmosphere surrounded by beautiful textures, comfortable seating and inviting details.',
    editorialDetail:
      'Crafted with handcrafted wooden counters, soft amber lighting, indoor greenery, freshly pulled espresso, botanical coolers, toasted sandwiches, and warm bakery bakes.',
    to: '/dining/cafe',
    ctaLabel: 'Discover More',
    secondaryLink: {
      label: 'Bit & Bits Café Menu',
      to: '/dining/cafe#cafe-menu',
    },
    image: {
      src: '/src/assets/images/cafe_bar_counter_lounge_1797239930341.jpg',
      alt: 'Bit & Bits Café teakwood espresso bar counter, warm pendant lamps, indoor foliage, and comfortable lounge seating',
      caption: 'Bit & Bits Café · Modern Lounge & Coffee Counter',
    },
  },
  {
    id: 'dining-experience',
    numberLabel: '03 — THE DINING EXPERIENCE',
    heading: 'THE DINING EXPERIENCE',
    subtitle: 'Indoor, Outdoor & Romantic Dining',
    description:
      'Explore elegant dining settings, intimate table arrangements and memorable moments together.',
    editorialDetail:
      'Experience the transition from bright garden daylight to candlelit evenings, comfortable family group tables, and proposed romantic or outdoor dining arrangements curated on prior enquiry.',
    to: '/dining/dining-experience',
    ctaLabel: 'Discover More',
    image: {
      src: '/src/assets/images/dining_exp_outdoor_garden_1797241094516.jpg',
      alt: 'Intimate open-air garden stone terrace table overlooking palms and manicured resort lawns at golden hour',
      caption: 'The Dining Experience · Indoor & Outdoor Ambience',
    },
  },
];

function readMenuPriceSummary(storageKey: string, fallbackItems: Array<{ price: string | null; available: boolean }>) {
  if (typeof window === 'undefined') {
    const priced = fallbackItems.filter((item) => item.available && item.price);
    return { pricedCount: priced.length, totalCount: fallbackItems.length };
  }
  try {
    const raw = window.localStorage.getItem(storageKey);
    const items: Array<{ price?: string | null; available?: boolean }> = raw
      ? (JSON.parse(raw) as Array<{ price?: string | null; available?: boolean }>)
      : fallbackItems;
    if (Array.isArray(items) && items.length > 0) {
      const priced = items.filter((item) => item.available !== false && Boolean(item.price && String(item.price).trim()));
      return { pricedCount: priced.length, totalCount: items.length };
    }
  } catch {
    // Graceful fallback when storage is unavailable
  }
  const priced = fallbackItems.filter((item) => item.available && item.price);
  return { pricedCount: priced.length, totalCount: fallbackItems.length };
}

export function DiningPage({ onOpenBooking }: DiningPageProps) {
  const reduceMotion = useReducedMotion();
  const { scrollY } = useScroll();
  const heroBgY = useTransform(scrollY, [0, 800], reduceMotion ? ['0%', '0%'] : ['0%', '14%']);
  const heroScale = useTransform(scrollY, [0, 800], reduceMotion ? [1, 1] : [1.02, 1.09]);

  const restaurantStats = useMemo(
    () =>
      readMenuPriceSummary(
        'sambodhi_restaurant_menu_v3',
        DEFAULT_RESTAURANT_MENU_ITEMS as RestaurantMenuItem[]
      ),
    []
  );

  const cafeStats = useMemo(
    () =>
      readMenuPriceSummary(
        'sambodhi_bit_bits_cafe_menu_v1',
        DEFAULT_CAFE_MENU_ITEMS as CafeMenuItem[]
      ),
    []
  );

  const scrollToExperiences = () => {
    const target = document.getElementById('dining-destinations');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="bg-[#F5F1E8] text-[#292A25] overflow-x-clip">
      {/* =====================================================================
          1. CINEMATIC DINING HERO
         ===================================================================== */}
      <section className="relative min-h-[92svh] flex flex-col justify-end pt-28 pb-12 sm:pb-16 overflow-hidden bg-[#101E19] text-[#F5F1E8]">
        <motion.div
          style={reduceMotion ? undefined : { y: heroBgY, scale: heroScale }}
          className="absolute inset-[-3%] w-[106%] h-[108%] pointer-events-none"
        >
          <ResilientImage
            src="/src/assets/images/dining_overview_hero_1797241570921.jpg"
            alt="Sambodhi Retreat timber dining pavilion at dusk with amber pendant lighting, stone tables, candlelight, and tropical garden views"
            priority
            className="w-full h-full object-cover"
          />
        </motion.div>

        {/* Measured Scrims for WCAG AA Contrast */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#101E19] via-[#101E19]/62 to-[#101E19]/48" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#101E19]/92 via-[#101E19]/46 to-transparent" />

        <div className="relative z-10 max-w-[1440px] w-full mx-auto px-4 sm:px-8 space-y-8">
          {/* Breadcrumb */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#C6A66A]/22 pb-4">
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-[#D9D0BD]/85"
            >
              <Link to="/" className="hover:text-[#C6A66A] transition-colors">
                Home
              </Link>
              <ChevronRight className="w-3.5 h-3.5 text-[#C6A66A]/70 shrink-0" aria-hidden="true" />
              <span className="text-[#C6A66A]" aria-current="page">
                Dining
              </span>
            </nav>

            <span className="text-[11px] uppercase tracking-[0.2em] text-[#D9D0BD]/75">
              Sambodhi Retreat · Dhanbad
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-end">
            <div className="lg:col-span-8 space-y-5">
              <div className="flex items-center gap-3">
                <span className="h-[1px] w-10 bg-[#C6A66A]" />
                <p className="text-[11px] uppercase tracking-[0.28em] text-[#C6A66A] font-medium">
                  Culinary &amp; Hospitality Overview
                </p>
              </div>

              <h1 className="font-editorial text-4xl sm:text-6xl lg:text-[4.35rem] text-[#F5F1E8] leading-[1.03] uppercase max-w-4xl">
                <LineReveal lines={['THE ART OF DINING', 'AT SAMBODHI.']} />
              </h1>

              <EditorialReveal delay={0.14}>
                <p className="text-base sm:text-lg text-[#D9D0BD] max-w-2xl leading-relaxed">
                  Discover thoughtfully prepared cuisine, welcoming spaces and memorable dining moments at Sambodhi Retreat.
                </p>
              </EditorialReveal>

              <EditorialReveal delay={0.22}>
                <div className="pt-2 flex flex-wrap items-center gap-4">
                  <MagneticCTA>
                    <button
                      type="button"
                      onClick={scrollToExperiences}
                      className="inline-flex items-center gap-3 px-7 py-4 bg-[#C6A66A] text-[#101E19] text-xs font-semibold uppercase tracking-[0.2em] hover:bg-[#d7ba84] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <span>Explore Three Spaces</span>
                      <ArrowDown className="w-4 h-4" />
                    </button>
                  </MagneticCTA>

                  <Link
                    to="/dining/restaurant#restaurant-menu"
                    className="inline-flex items-center gap-2.5 px-6 py-4 border border-[#C6A66A]/55 text-[#F5F1E8] text-xs uppercase tracking-[0.18em] hover:border-[#C6A66A] hover:bg-[#172B22] transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>Restaurant Menu</span>
                    <ArrowRight className="w-4 h-4 text-[#C6A66A]" />
                  </Link>

                  <Link
                    to="/dining/cafe#cafe-menu"
                    className="inline-flex items-center gap-2.5 px-6 py-4 border border-[#D9D0BD]/35 text-[#D9D0BD] text-xs uppercase tracking-[0.18em] hover:border-[#C6A66A] hover:text-[#F5F1E8] transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>Bit &amp; Bits Café Menu</span>
                    <ArrowRight className="w-4 h-4 text-[#C6A66A]" />
                  </Link>
                </div>
              </EditorialReveal>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          2. THREE DISTINCT EXPERIENCE CARDS (EDITORIAL SHOWCASE)
         ===================================================================== */}
      <section
        id="dining-destinations"
        className="py-20 sm:py-28 bg-[#F5F1E8] text-[#292A25] scroll-mt-20"
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end border-b border-[#292A25]/15 pb-10">
            <div className="lg:col-span-7 space-y-4">
              <div className="flex items-center gap-3">
                <span className="h-[1px] w-8 bg-[#C6A66A]" />
                <p className="text-[11px] uppercase tracking-[0.26em] text-[#8E6F36] font-medium">
                  Three Curated Destinations
                </p>
              </div>
              <h2 className="font-editorial text-4xl sm:text-5xl text-[#101E19] leading-[1.06] uppercase">
                <WordReveal text="THREE WAYS TO DINE, EACH WITH ITS OWN SETTING." />
              </h2>
            </div>

            <div className="lg:col-span-5">
              <p className="text-sm sm:text-base text-[#344536] leading-relaxed">
                Explore each dining space on its own dedicated page—from our multi-cuisine restaurant and modern Bit &amp; Bits Café lounge to indoor, outdoor, and enquiry-based romantic dining moments.
              </p>
            </div>
          </div>

          <div className="space-y-12 sm:space-y-16">
            {DINING_DESTINATIONS.map((card, idx) => {
              const reverseOnDesktop = idx % 2 === 1;
              return (
                <article
                  key={card.id}
                  id={card.id}
                  className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center bg-white border border-[#101E19]/12 p-5 sm:p-8 lg:p-10 scroll-mt-24 transition-colors duration-300 hover:border-[#C6A66A]/65"
                >
                  {/* Large Editorial Image Frame */}
                  <div
                    className={`lg:col-span-7 ${
                      reverseOnDesktop ? 'lg:order-2' : ''
                    }`}
                  >
                    <ClipRevealFrame delay={0.05}>
                      <Link
                        to={card.to}
                        className="block relative aspect-[16/10] sm:aspect-[4/3] lg:aspect-[16/10] overflow-hidden group bg-[#101E19]"
                        aria-label={`Discover ${card.heading}`}
                      >
                        <ParallaxFrame className="w-full h-full">
                          <ResilientImage
                            src={card.image.src}
                            alt={card.image.alt}
                            caption={card.image.caption}
                            showCaption
                            className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                          />
                        </ParallaxFrame>
                      </Link>
                    </ClipRevealFrame>
                  </div>

                  {/* Narrative & Links */}
                  <div
                    className={`lg:col-span-5 space-y-5 ${
                      reverseOnDesktop ? 'lg:order-1' : ''
                    }`}
                  >
                    <div className="space-y-3 border-b border-[#101E19]/12 pb-5">
                      <p className="text-[11px] uppercase tracking-[0.26em] text-[#8E6F36] font-semibold">
                        {card.numberLabel}
                      </p>
                      <h3 className="font-editorial text-3xl sm:text-4xl text-[#101E19] leading-[1.08]">
                        {card.subtitle}
                      </h3>
                    </div>

                    <p className="text-base sm:text-lg text-[#172B22] leading-relaxed font-medium">
                      {card.description}
                    </p>

                    <p className="text-sm text-[#344536] leading-relaxed">
                      {card.editorialDetail}
                    </p>

                    <div className="pt-3 flex flex-wrap items-center gap-3 sm:gap-4">
                      <Link
                        to={card.to}
                        className="inline-flex items-center gap-2.5 px-6 py-3.5 bg-[#101E19] text-[#F5F1E8] text-xs font-semibold uppercase tracking-[0.18em] hover:bg-[#172B22] transition-colors whitespace-nowrap shrink-0"
                      >
                        <span>{card.ctaLabel}</span>
                        <ArrowRight className="w-4 h-4 text-[#C6A66A]" />
                      </Link>

                      {card.secondaryLink && (
                        <Link
                          to={card.secondaryLink.to}
                          className="inline-flex items-center gap-2 px-5 py-3.5 border border-[#101E19]/25 text-[#101E19] text-xs font-semibold uppercase tracking-[0.16em] hover:border-[#C6A66A] hover:bg-[#F5F1E8] transition-colors whitespace-nowrap shrink-0"
                        >
                          <span>{card.secondaryLink.label}</span>
                          <ArrowRight className="w-3.5 h-3.5 text-[#8E6F36]" />
                        </Link>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* =====================================================================
          3. MENU ACCESS — TWO SEPARATE ENTRY POINTS (NEVER MIXED)
         ===================================================================== */}
      <section className="py-20 sm:py-28 bg-[#101E19] text-[#F5F1E8] border-t border-[#C6A66A]/20">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end border-b border-[#C6A66A]/20 pb-10">
            <div className="lg:col-span-7 space-y-4">
              <div className="flex items-center gap-3">
                <span className="h-[1px] w-8 bg-[#C6A66A]" />
                <p className="text-[11px] uppercase tracking-[0.26em] text-[#C6A66A] font-medium">
                  Independent Kitchen &amp; Café Menus
                </p>
              </div>
              <h2 className="font-editorial text-4xl sm:text-5xl text-[#F5F1E8] leading-[1.06] uppercase">
                <WordReveal text="EXPLORE EACH MENU IN ITS OWN SPACE." />
              </h2>
            </div>

            <div className="lg:col-span-5">
              <p className="text-sm sm:text-base text-[#D9D0BD] leading-relaxed">
                Our formal multi-cuisine restaurant menu and our Bit &amp; Bits Café lounge menu are maintained separately on their respective pages—with live category filtering and official tariff management.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Entry Point 1: Restaurant Menu */}
            <article className="bg-[#172B22] border border-[#C6A66A]/30 flex flex-col justify-between overflow-hidden group">
              <div className="space-y-6">
                <Link
                  to="/dining/restaurant#restaurant-menu"
                  className="block aspect-[16/9] overflow-hidden bg-[#101E19]"
                >
                  <ResilientImage
                    src="/src/assets/images/restaurant_indian_course_1797239142410.jpg"
                    alt="Multi-cuisine restaurant dishes served in hammered brass with saffron pulao and garlic naan"
                    className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  />
                </Link>

                <div className="px-6 sm:px-8 space-y-4">
                  <div className="flex items-center justify-between gap-4 text-[11px] uppercase tracking-[0.22em] text-[#C6A66A]">
                    <span className="inline-flex items-center gap-2">
                      <UtensilsCrossed className="w-3.5 h-3.5" />
                      <span>01 · Restaurant Menu</span>
                    </span>
                    <span className="tabular-nums text-[#D9D0BD]/80">
                      {RESTAURANT_MENU_CATEGORIES.length} Courses · {restaurantStats.totalCount} Curated Dishes
                    </span>
                  </div>

                  <h3 className="font-editorial text-3xl text-[#F5F1E8]">
                    The Restaurant Digital Menu
                  </h3>

                  <p className="text-sm text-[#D9D0BD] leading-relaxed">
                    Browse multi-cuisine culinary categories prepared in our main resort kitchen:
                  </p>

                  <p className="text-xs text-[#D9D0BD]/80 leading-relaxed">
                    {RESTAURANT_MENU_CATEGORIES.map((c) => c.label).join(' · ')}
                  </p>

                  <p className="text-xs text-[#C6A66A]/90 leading-relaxed pt-1">
                    {restaurantStats.pricedCount > 0
                      ? `${restaurantStats.pricedCount} dishes currently list ₹ prices inside the Restaurant menu directory.`
                      : 'Official ₹ menu prices are confirmed directly at the Restaurant dining desk and can be entered inside Manage Menu on the Restaurant page.'}
                  </p>
                </div>
              </div>

              <div className="p-6 sm:p-8 pt-6 mt-4 border-t border-[#C6A66A]/20 flex flex-wrap items-center justify-between gap-4">
                <Link
                  to="/dining/restaurant#restaurant-menu"
                  className="inline-flex items-center gap-2.5 px-6 py-3.5 bg-[#C6A66A] text-[#101E19] text-xs font-semibold uppercase tracking-[0.18em] hover:bg-[#d7ba84] transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Open Restaurant Menu</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <Link
                  to="/dining/restaurant"
                  className="text-xs uppercase tracking-[0.16em] text-[#D9D0BD] hover:text-[#C6A66A] transition-colors whitespace-nowrap shrink-0"
                >
                  Full Restaurant Page
                </Link>
              </div>
            </article>

            {/* Entry Point 2: Bit & Bits Café Menu */}
            <article className="bg-[#172B22] border border-[#C6A66A]/30 flex flex-col justify-between overflow-hidden group">
              <div className="space-y-6">
                <Link
                  to="/dining/cafe#cafe-menu"
                  className="block aspect-[16/9] overflow-hidden bg-[#101E19]"
                >
                  <ResilientImage
                    src="/src/assets/images/cafe_hot_espresso_1797239930444.jpg"
                    alt="Freshly poured rosetta cappuccino and espresso service at Bit & Bits Café"
                    className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  />
                </Link>

                <div className="px-6 sm:px-8 space-y-4">
                  <div className="flex items-center justify-between gap-4 text-[11px] uppercase tracking-[0.22em] text-[#C6A66A]">
                    <span className="inline-flex items-center gap-2">
                      <Coffee className="w-3.5 h-3.5" />
                      <span>02 · Bit &amp; Bits Café Menu</span>
                    </span>
                    <span className="tabular-nums text-[#D9D0BD]/80">
                      {CAFE_MENU_CATEGORIES.length} Sections · {cafeStats.totalCount} Lounge Selections
                    </span>
                  </div>

                  <h3 className="font-editorial text-3xl text-[#F5F1E8]">
                    Bit &amp; Bits Café Lounge Menu
                  </h3>

                  <p className="text-sm text-[#D9D0BD] leading-relaxed">
                    Browse freshly brewed beverages, coolers, sandwiches, quick bites, and bakery plates:
                  </p>

                  <p className="text-xs text-[#D9D0BD]/80 leading-relaxed">
                    {CAFE_MENU_CATEGORIES.map((c) => c.label).join(' · ')}
                  </p>

                  <p className="text-xs text-[#C6A66A]/90 leading-relaxed pt-1">
                    {cafeStats.pricedCount > 0
                      ? `${cafeStats.pricedCount} café items currently list ₹ prices inside the Bit & Bits Café directory.`
                      : 'Official ₹ café prices are confirmed at the Bit & Bits Café counter and can be entered inside Manage Café Menu on the Café page.'}
                  </p>
                </div>
              </div>

              <div className="p-6 sm:p-8 pt-6 mt-4 border-t border-[#C6A66A]/20 flex flex-wrap items-center justify-between gap-4">
                <Link
                  to="/dining/cafe#cafe-menu"
                  className="inline-flex items-center gap-2.5 px-6 py-3.5 bg-[#C6A66A] text-[#101E19] text-xs font-semibold uppercase tracking-[0.18em] hover:bg-[#d7ba84] transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Open Bit &amp; Bits Café Menu</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <Link
                  to="/dining/cafe"
                  className="text-xs uppercase tracking-[0.16em] text-[#D9D0BD] hover:text-[#C6A66A] transition-colors whitespace-nowrap shrink-0"
                >
                  Full Café Page
                </Link>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* =====================================================================
          4. DINING RESERVATIONS & HOSPITALITY DESK
         ===================================================================== */}
      <section className="py-20 sm:py-24 bg-[#F5F1E8] text-[#292A25] border-t border-[#101E19]/10">
        <div className="max-w-[1140px] mx-auto px-4 sm:px-8 text-center space-y-6">
          <div className="inline-flex items-center gap-3">
            <span className="h-[1px] w-8 bg-[#C6A66A]" />
            <span className="text-[11px] uppercase tracking-[0.26em] text-[#8E6F36] font-medium">
              Table Enquiries &amp; Resort Hospitality
            </span>
            <span className="h-[1px] w-8 bg-[#C6A66A]" />
          </div>

          <h2 className="font-editorial text-3xl sm:text-5xl text-[#101E19] leading-[1.08] uppercase">
            <WordReveal text="WELCOME RESIDENT GUESTS & VISITING DINERS." />
          </h2>

          <p className="text-base text-[#344536] max-w-2xl mx-auto leading-relaxed">
            Whether reserving a family dinner at The Restaurant, stopping by Bit &amp; Bits Café for afternoon coffee, or enquiring about romantic or group seating arrangements, our Dhanbad hospitality team is glad to assist.
          </p>

          <div className="pt-2 flex flex-wrap items-center justify-center gap-4">
            {onOpenBooking ? (
              <MagneticCTA>
                <button
                  type="button"
                  onClick={() => onOpenBooking('Dining & Table Reservation Enquiry')}
                  className="inline-flex items-center gap-3 px-7 py-4 bg-[#101E19] text-[#F5F1E8] text-xs font-semibold uppercase tracking-[0.18em] hover:bg-[#172B22] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <span>Enquire About Dining</span>
                  <ArrowRight className="w-4 h-4 text-[#C6A66A]" />
                </button>
              </MagneticCTA>
            ) : (
              <Link
                to="/book"
                className="inline-flex items-center gap-3 px-7 py-4 bg-[#101E19] text-[#F5F1E8] text-xs font-semibold uppercase tracking-[0.18em] hover:bg-[#172B22] transition-colors whitespace-nowrap shrink-0"
              >
                <span>Enquire About Dining</span>
                <ArrowRight className="w-4 h-4 text-[#C6A66A]" />
              </Link>
            )}

            <a
              href={VERIFIED_CONTACT.dhanbad.phoneHref}
              className="inline-flex items-center gap-2.5 px-7 py-4 border border-[#101E19]/25 text-[#101E19] text-xs font-semibold uppercase tracking-[0.18em] hover:border-[#C6A66A] hover:bg-white transition-colors whitespace-nowrap shrink-0 tabular-nums"
            >
              <Phone className="w-4 h-4 text-[#8E6F36]" />
              <span>Reserve · {VERIFIED_CONTACT.dhanbad.phone}</span>
            </a>

            <Link
              to="/dining/dining-experience"
              className="inline-flex items-center gap-2 px-6 py-4 border border-[#101E19]/20 text-[#344536] text-xs font-semibold uppercase tracking-[0.16em] hover:border-[#C6A66A] hover:text-[#101E19] transition-colors whitespace-nowrap shrink-0"
            >
              <span>Dining Experience Page</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#8E6F36]" />
            </Link>
          </div>

          <div className="pt-8 border-t border-[#101E19]/12 flex flex-wrap items-center justify-center gap-x-8 gap-y-2 text-xs text-[#344536]/85">
            <span className="inline-flex items-center gap-2">
              <MapPin className="w-3.5 h-3.5 text-[#8E6F36]" />
              <span>{VERIFIED_CONTACT.dhanbad.address}</span>
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}
