import { ArrowRight, Check, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { MEDIA_REGISTRY } from '../data/mediaRegistry';
import { GOL_BUILDING_MEDIA } from '../data/universalTourRegistry';
import { ResilientImage } from '../components/ResilientImage';

interface ExperienceOverviewCard {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  description: string;
  highlights: string[];
  to: string;
  image: {
    src: string;
    alt: string;
    caption: string;
  };
}

const CORE_EXPERIENCE_CARDS: ExperienceOverviewCard[] = [
  {
    id: 'swimming-pool',
    index: '01',
    title: 'Swimming Pool',
    subtitle: 'Freeform Pool & Shaded Decks',
    description:
      'Unwind beside our palm-fringed outdoor freeform swimming pool and shaded stone loungers surrounded by manicured resort greenery.',
    highlights: [
      'Expansive outdoor freeform swimming pool',
      'Shaded poolside loungers overlooking palms & gardens',
      'Complimentary access for overnight resort guests',
    ],
    to: '/experiences/swimming-pool',
    image: {
      src: MEDIA_REGISTRY.heroMain.src,
      alt: 'Freeform outdoor swimming pool surrounded by palms and shaded loungers at Sambodhi Retreat',
      caption: 'Freeform Swimming Pool & Shaded Decks · Dhanbad',
    },
  },
  {
    id: 'nature-outdoors',
    index: '02',
    title: 'Nature & Outdoors',
    subtitle: 'Manicured Gardens & Lawns',
    description:
      'Walk palm-lined stone pathways, pause beneath mature garden foliage, and step out along village trails into the Jealgora countryside.',
    highlights: [
      'Manicured open lawns and tropical garden borders',
      'Palm-lined walkways and quiet outdoor seating corners',
      'Jealgora village trails & planned excursions on enquiry',
    ],
    to: '/experiences/nature-outdoors',
    image: {
      src: MEDIA_REGISTRY.treeCottage.src,
      alt: 'Lush green foliage, palm canopy, and stone garden footpath at Sambodhi Retreat',
      caption: 'Manicured Gardens & Canopy Walkways · Dhanbad',
    },
  },
  {
    id: 'activities',
    index: '03',
    title: 'Activities',
    subtitle: 'Recreation & Evening Gatherings',
    description:
      'Share friendly afternoon games—from Racquetball, Tennis, Cricket, and Volleyball to optional extra-cost arrangements and evening lawn gatherings.',
    highlights: [
      'On-property Racquetball, Tennis, Cricket & Volleyball',
      'Painting, Horse Riding & Table Tennis arranged on enquiry',
      'Twilight lantern-lit lawns & Bit & Bits Café evening seating',
    ],
    to: '/experiences/activities',
    image: {
      src: MEDIA_REGISTRY.grandLawnEvents.src,
      alt: 'Open resort lawns illuminated with warm lanterns for twilight gatherings at Sambodhi Retreat',
      caption: 'Recreation & Evening Gatherings · Dhanbad',
    },
  },
  {
    id: 'relaxation',
    index: '04',
    title: 'Relaxation',
    subtitle: 'Quiet Decks & Private Splash Pools',
    description:
      'Step into unhurried privacy with private splash dip pools at selected igloo-style Gol Building cottages and quiet elevated Tree Cottage verandahs.',
    highlights: [
      'Private splash pools in select Gol Building igloo-style cottages',
      'Elevated timber verandahs & cushioned pergola shade',
      'Calm courtyard corners designed for quiet mornings',
    ],
    to: '/experiences/relaxation',
    image: {
      src: GOL_BUILDING_MEDIA.dipPool.src,
      alt: 'Private splash pool with stone courtyard and shaded timber pergola seating at Sambodhi Retreat',
      caption: 'Quiet Decks & Private Splash Pools · Dhanbad',
    },
  },
];

const COMPLEMENTARY_DESTINATIONS = [
  {
    eyebrow: 'Stay Collection',
    title: 'Distinctive Cottages & Suites',
    description:
      'Explore Tree Cottages, Honeymoon Cottage, Gol Building, Sweets Rooms, and Buddha Heights.',
    to: '/stay',
    cta: 'Explore Accommodation',
  },
  {
    eyebrow: 'Culinary & Lounge',
    title: 'Multi-Cuisine Dining & Bit & Bits Café',
    description:
      'Thoughtfully prepared meals and artisanal coffee inside warm teakwood and botanical surroundings.',
    to: '/dining',
    cta: 'Explore Dining',
  },
  {
    eyebrow: 'Weddings & Summits',
    title: 'Manicured Lawns & Conference Hall',
    description:
      'Celebrations on open lawns and executive gatherings in our 3,500 sq. ft. soundproof hall.',
    to: '/events',
    cta: 'Explore Events',
  },
];

export function ExperiencesPage() {
  return (
    <div className="bg-[#F4F0E7] pt-28 pb-24">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-16">
        <div className="max-w-3xl space-y-5">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-[#344536]/80"
          >
            <Link to="/" className="hover:text-[#172C24] transition-colors">
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-[#C5A46D]" aria-hidden="true" />
            <span className="text-[#172C24] font-medium" aria-current="page">
              Experiences
            </span>
          </nav>

          <div className="space-y-4">
            <p className="text-[11px] uppercase tracking-[0.24em] text-[#C5A46D]">
              Dhanbad Amenities &amp; Leisure
            </p>
            <h1 className="font-editorial text-4xl sm:text-6xl text-[#172C24] leading-[1.08]">
              Discover the Art of Relaxation.
            </h1>
            <p className="text-base text-[#344536] leading-relaxed">
              Every amenity at Sambodhi Retreat, Dhanbad is arranged around unhurried outdoor living, restful sleep, and warm social connection. Choose an experience below to explore its dedicated guide.
            </p>
          </div>
        </div>

        {/* Four Independent Experience Pages */}
        <div className="space-y-12">
          {CORE_EXPERIENCE_CARDS.map((exp, idx) => (
            <article
              key={exp.id}
              id={exp.id}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center bg-white border border-[#292B26]/10 p-6 sm:p-10 scroll-mt-24 transition-colors hover:border-[#C5A46D]/50"
            >
              <Link
                to={exp.to}
                className={`lg:col-span-6 aspect-[16/10] overflow-hidden block group ${
                  idx % 2 === 1 ? 'lg:order-2' : ''
                }`}
              >
                <ResilientImage
                  src={exp.image.src}
                  alt={exp.image.alt}
                  caption={exp.image.caption}
                  showCaption
                  className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                />
              </Link>

              <div
                className={`lg:col-span-6 space-y-4 ${
                  idx % 2 === 1 ? 'lg:order-1' : ''
                }`}
              >
                <p className="text-[11px] uppercase tracking-[0.22em] text-[#C5A46D]">
                  {exp.index}. {exp.title}
                </p>
                <h2 className="font-editorial text-3xl sm:text-4xl text-[#172C24]">
                  {exp.subtitle}
                </h2>
                <p className="text-sm sm:text-base text-[#344536] leading-relaxed">
                  {exp.description}
                </p>
                <ul className="space-y-2 pt-2 text-sm text-[#292B26]">
                  {exp.highlights.map((h) => (
                    <li key={h} className="flex items-start gap-2.5">
                      <Check className="w-4 h-4 text-[#C5A46D] shrink-0 mt-0.5" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
                <div className="pt-4">
                  <Link
                    to={exp.to}
                    className="inline-flex items-center gap-2.5 px-6 py-3.5 bg-[#101E19] text-[#F5F1E8] text-xs font-semibold uppercase tracking-[0.18em] hover:bg-[#172B22] transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>Discover More</span>
                    <ArrowRight className="w-4 h-4 text-[#C6A66A]" />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* Related Sanctuary Destinations */}
        <div className="border-t border-[#292B26]/12 pt-14 grid grid-cols-1 md:grid-cols-3 gap-6">
          {COMPLEMENTARY_DESTINATIONS.map((item) => (
            <div
              key={item.to}
              className="bg-white/75 border border-[#292B26]/10 p-6 flex flex-col justify-between space-y-4"
            >
              <div className="space-y-2">
                <p className="text-[11px] uppercase tracking-[0.2em] text-[#C5A46D]">
                  {item.eyebrow}
                </p>
                <h3 className="font-editorial text-2xl text-[#172C24]">
                  {item.title}
                </h3>
                <p className="text-sm text-[#344536] leading-relaxed">
                  {item.description}
                </p>
              </div>
              <Link
                to={item.to}
                className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#172C24] hover:text-[#C5A46D] transition-colors"
              >
                <span>{item.cta}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
