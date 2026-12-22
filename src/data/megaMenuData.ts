import { MEDIA_REGISTRY, type MediaAsset } from './mediaRegistry';

export type MegaMenuKey =
  | 'about'
  | 'stay'
  | 'experiences'
  | 'dining'
  | 'events'
  | 'gallery'
  | 'contact';

export interface MegaMenuLinkItem {
  label: string;
  to: string;
  subtitle?: string;
  action?: 'booking';
}

export interface MegaMenuCategory {
  key: MegaMenuKey;
  navLabel: string;
  eyebrow: string;
  title: string;
  description: string;
  overviewLink: { label: string; to: string };
  items: MegaMenuLinkItem[];
  media: MediaAsset;
  imageCaption: string;
}

export const MEGA_MENU_CATEGORIES: Record<MegaMenuKey, MegaMenuCategory> = {
  about: {
    key: 'about',
    navLabel: 'About',
    eyebrow: 'Heritage & Spirit',
    title: 'About Sambodhi',
    description:
      'Discover our calm architectural philosophy, nature-inspired sanctuaries, and heartfelt Indian hospitality across Dhanbad and Bodhgaya.',
    overviewLink: { label: 'Read Full Story', to: '/about' },
    items: [
      { label: 'Our Story', to: '/about#story', subtitle: 'A sanctuary off NH-2, Dhanbad' },
      { label: 'Our Philosophy', to: '/about#philosophy', subtitle: 'Contemporary luxury meets nature' },
      { label: 'The Sambodhi Experience', to: '/about#experience', subtitle: 'Unhurried comfort & greenery' },
      { label: 'Our Destinations', to: '/about#destinations', subtitle: 'Dhanbad & Bodhgaya retreats' },
    ],
    media: MEDIA_REGISTRY.treeCottage,
    imageCaption: 'Elevated Woodland Architecture · Dhanbad',
  },
  stay: {
    key: 'stay',
    navLabel: 'Stay',
    eyebrow: 'Private Sanctuaries',
    title: 'Rooms & Cottages',
    description:
      'Five distinctive residential styles crafted with timber, pinewood panelling, and thermal-shell design surrounded by lush gardens.',
    overviewLink: { label: 'Compare All Stays', to: '/stay' },
    items: [
      { label: 'All Accommodation', to: '/stay', subtitle: 'View complete Dhanbad collection' },
      { label: 'Tree Cottages', to: '/stay/tree-cottages', subtitle: '₹5,000 onwards · Elevated woodland' },
      { label: 'Honeymoon Cottage', to: '/stay/honeymoon-cottage', subtitle: '₹6,500 onwards · Pinewood suite' },
      { label: 'Gol Building', to: '/stay/gol-building', subtitle: '₹4,500 onwards · Select dip pools' },
      { label: 'Sweets Rooms', to: '/stay/sweets-rooms', subtitle: '₹3,500–₹5,000 · Family comfort' },
      { label: 'Buddha Heights', to: '/stay/buddha-heights', subtitle: 'Price on request · Contemporary wing' },
    ],
    media: MEDIA_REGISTRY.honeymoonCottage,
    imageCaption: 'Pinewood Suites & Garden Cottages · Dhanbad',
  },
  experiences: {
    key: 'experiences',
    navLabel: 'Experiences',
    eyebrow: 'Leisure & Renewal',
    title: 'Experiences & Amenities',
    description:
      'Restore your rhythm beside our palm-fringed outdoor pool, tranquil garden walkways, and unhurried open-air spaces.',
    overviewLink: { label: 'Explore Experiences', to: '/experiences' },
    items: [
      { label: 'Swimming Pool', to: '/experiences/swimming-pool', subtitle: 'Freeform pool & shaded decks' },
      { label: 'Nature & Outdoors', to: '/experiences/nature-outdoors', subtitle: 'Manicured gardens & lawns' },
      { label: 'Activities', to: '/experiences/activities', subtitle: 'Recreation & evening gatherings' },
      { label: 'Relaxation', to: '/experiences/relaxation', subtitle: 'Quiet decks & private splash pools' },
    ],
    media: MEDIA_REGISTRY.heroMain,
    imageCaption: 'Freeform Outdoor Swimming Pool & Gardens',
  },
  dining: {
    key: 'dining',
    navLabel: 'Dining',
    eyebrow: 'Culinary & Lounge',
    title: 'Dining & Bit & Bits Café',
    description:
      'Thoughtfully prepared multi-cuisine restaurant dining alongside freshly brewed coffee and warm teakwood interiors at Bit & Bits Café.',
    overviewLink: { label: 'Explore Dining', to: '/dining' },
    items: [
      { label: 'Restaurant', to: '/dining/restaurant', subtitle: 'Multi-cuisine resort dining' },
      { label: 'Café', to: '/dining/cafe', subtitle: 'Bit & Bits Café lounge' },
      { label: 'Dining Experience', to: '/dining/dining-experience', subtitle: 'Indoor-outdoor warm service' },
    ],
    media: MEDIA_REGISTRY.bitBitsCafe,
    imageCaption: 'Bit & Bits Café & Dining Pavilion',
  },
  events: {
    key: 'events',
    navLabel: 'Events',
    eyebrow: 'Milestones & Summits',
    title: 'Weddings & Events',
    description:
      'Manicured twilight wedding lawns and our soundproof air-conditioned Conference Hall tailored for unforgettable celebrations and corporate retreats.',
    overviewLink: { label: 'Plan Your Event', to: '/events' },
    items: [
      { label: 'Weddings', to: '/events/weddings', subtitle: 'Grand lawns & reception venues' },
      { label: 'Celebrations', to: '/events/celebrations', subtitle: 'Milestone family occasions' },
      { label: 'Corporate Events', to: '/events/corporate-events', subtitle: '3,500 sq. ft. soundproof hall' },
      { label: 'Private Gatherings', to: '/events#gatherings', subtitle: 'Bespoke banquet hospitality' },
    ],
    media: MEDIA_REGISTRY.grandLawnEvents,
    imageCaption: 'Twilight Wedding Lawns & Celebration Venues',
  },
  gallery: {
    key: 'gallery',
    navLabel: 'Gallery',
    eyebrow: 'Visual Archive',
    title: 'Moments & Film',
    description:
      'Browse curated views of our cottages, swimming pool courtyard, Bit & Bits Café, twilight lawns, and resort film preview.',
    overviewLink: { label: 'Open Full Gallery', to: '/gallery' },
    items: [
      { label: 'Resort Gallery', to: '/gallery/resort', subtitle: 'Complete sanctuary overview' },
      { label: 'Accommodation', to: '/gallery/accommodation', subtitle: 'Cottages & suite interiors' },
      { label: 'Dining', to: '/gallery/dining', subtitle: 'Bit & Bits Café & table scenes' },
      { label: 'Events', to: '/gallery/events', subtitle: 'Lawns & twilight celebrations' },
      { label: 'Videos', to: '/gallery/videos', subtitle: 'Cinematic resort preview' },
    ],
    media: MEDIA_REGISTRY.golBuilding,
    imageCaption: 'Gol Building & Poolside Courtyards',
  },
  contact: {
    key: 'contact',
    navLabel: 'Contact',
    eyebrow: 'Guest Relations',
    title: 'Connect With Us',
    description:
      'Reach our Dhanbad reservations and events desk directly off NH-2, Jealgora, Govindpur, or request bespoke stay availability.',
    overviewLink: { label: 'Contact & Map', to: '/contact' },
    items: [
      { label: 'Contact Us', to: '/contact#contact-desk', subtitle: '8298314705 · Email & WhatsApp' },
      { label: 'Find Us', to: '/contact#find-us', subtitle: 'Interactive Google Map & directions' },
      { label: 'Booking Enquiry', to: '#book', subtitle: 'Check dates & cottage availability', action: 'booking' },
    ],
    media: MEDIA_REGISTRY.heroMain,
    imageCaption: 'Uttrayan NH-2, Jealgora, Govindpur, Dhanbad',
  },
};

export const MEGA_MENU_ORDER: MegaMenuKey[] = [
  'about',
  'stay',
  'experiences',
  'dining',
  'events',
  'gallery',
  'contact',
];
