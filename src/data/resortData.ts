import { MEDIA_REGISTRY, type MediaAsset } from './mediaRegistry';

export interface AccommodationItem {
  slug: string;
  name: string;
  tagline: string;
  shortDescription: string;
  overview: string;
  startingRate: string;
  rateNote: string;
  occupancy: string;
  architectureNote: string;
  features: string[];
  amenities: string[];
  media: MediaAsset;
  gallery: MediaAsset[];
}

export const ACCOMMODATIONS: AccommodationItem[] = [
  {
    slug: 'tree-cottages',
    name: 'Tree Cottages',
    tagline: 'Elevated Timber Sanctuary Amidst Lush Canopy',
    shortDescription:
      'Timber-crafted cottages nestled amongst mature trees, offering cool natural insulation and peaceful veranda views.',
    overview:
      'Designed to harmonize with the surrounding greenery of Dhanbad, the Tree Cottages elevate your stay above landscaped garden pathways. Natural wood surfaces, warm ambient lighting, and calm verandah seating create an unhurried woodland escape.',
    startingRate: '₹5,000 onwards',
    rateNote: 'Tariffs vary by travel dates, occupancy, and availability.',
    occupancy: '2 Adults (Extra bedding on request)',
    architectureNote: 'Elevated woodland & grass-clad timber cottage design',
    features: [
      'Private verandah deck overlooking resort greenery',
      'Natural timber interior finishes with climate comfort',
      'En-suite bathroom with hot & cold water',
      'Dedicated seating nook for morning tea',
    ],
    amenities: [
      'Air Conditioning',
      'Complimentary Wi-Fi',
      'Room Service',
      'Tea & Coffee Maker',
      'Daily Housekeeping',
      'Swimming Pool Access',
    ],
    media: MEDIA_REGISTRY.treeCottage,
    gallery: [MEDIA_REGISTRY.treeCottage, MEDIA_REGISTRY.heroMain],
  },
  {
    slug: 'honeymoon-cottage',
    name: 'Honeymoon Cottage',
    tagline: 'Intimate Pinewood Cluster Retreat',
    shortDescription:
      'Distinctive pyramid-style cluster cottages panelled in warm pine wood with brick-corbelled walls and serene privacy.',
    overview:
      'Crafted as a quiet sanctuary for couples, our Honeymoon Cottages combine energy-efficient brick-corbelled walls, steep pitched roofs, and warm pinewood panelling. Thoughtful spatial proportions bathe the room in gentle light while preserving complete privacy.',
    startingRate: '₹6,500 onwards',
    rateNote: 'Tariffs vary by travel dates, occupancy, and availability.',
    occupancy: '2 Adults',
    architectureNote: 'Pyramid-roof cluster cottage with pinewood panelling',
    features: [
      'Plush king-size bed in warm pinewood suite',
      'Energy-efficient pitched roof & natural light glazing',
      'Private garden-facing patio for quiet evenings',
      'Spacious contemporary bath sanctuary',
    ],
    amenities: [
      'Air Conditioning',
      'Complimentary Wi-Fi',
      'In-Room Dining',
      'Tea & Coffee Setup',
      'Daily Housekeeping',
      'Swimming Pool Access',
    ],
    media: MEDIA_REGISTRY.honeymoonCottage,
    gallery: [MEDIA_REGISTRY.honeymoonCottage, MEDIA_REGISTRY.heroMain],
  },
  {
    slug: 'gol-building',
    name: 'Gol Building',
    tagline: 'Iconic Shell Architecture & Splash Dip Pools',
    shortDescription:
      'Signature curved igloo-inspired cottages engineered for natural thermal coolness, with select units featuring private splash pools.',
    overview:
      'One of Sambodhi Retreat’s most recognizable architectural statements, the Gol Building cottages feature rounded shell geometry that naturally keeps interiors cooler than the outdoors. Select residences open directly onto a private plunge splash pool and stone terrace.',
    startingRate: '₹4,500 onwards',
    rateNote: 'Tariffs vary by travel dates, occupancy, and availability.',
    occupancy: '2–3 Guests',
    architectureNote: 'Domed shell insulation design · Select private splash pool units',
    features: [
      'Curved shell structure for passive thermal comfort',
      'Private splash pool available in select suites',
      'Stone-paved outdoor sit-out surrounded by palms',
      'Quiet acoustic privacy away from main thoroughfares',
    ],
    amenities: [
      'Air Conditioning',
      'Complimentary Wi-Fi',
      'Select Private Dip Pool',
      'Room Service',
      'Daily Housekeeping',
      'Main Pool Access',
    ],
    media: MEDIA_REGISTRY.golBuilding,
    gallery: [MEDIA_REGISTRY.golBuilding, MEDIA_REGISTRY.heroMain],
  },
  {
    slug: 'sweets-rooms',
    name: 'Sweets Rooms',
    tagline: 'Gracious Comfort for Families & Weekend Escapes',
    shortDescription:
      'Well-proportioned resort guest rooms blending warm hospitality, serene garden access, and effortless everyday comfort.',
    overview:
      'Tailored for families, leisure guests, and milestone celebration attendees, the Sweets Rooms offer generous proportions, refined furnishings, and easy proximity to the restaurant, Bit & Bits Café, and swimming pool.',
    startingRate: '₹3,500–₹5,000',
    rateNote: 'Tariffs vary by travel dates, occupancy, and availability.',
    occupancy: '2–3 Guests',
    architectureNote: 'Garden-wing resort guest rooms with warm natural accents',
    features: [
      'Spacious sleeping & lounge layout',
      'Direct access to landscaped gardens & pool',
      'Modern en-suite bath amenities',
      'Ideal for family stays and wedding guest blocks',
    ],
    amenities: [
      'Air Conditioning',
      'Complimentary Wi-Fi',
      '24-Hour Front Desk',
      'Room Service',
      'Laundry Service',
      'Parking Facility',
    ],
    media: MEDIA_REGISTRY.honeymoonCottage,
    gallery: [MEDIA_REGISTRY.honeymoonCottage, MEDIA_REGISTRY.bitBitsCafe],
  },
  {
    slug: 'buddha-heights',
    name: 'Buddha Heights',
    tagline: 'Contemporary Architectural Wing',
    shortDescription:
      'Modern Indian architectural residences drawing quiet inspiration from the surrounding landscape and calm hospitality.',
    overview:
      'Buddha Heights brings contemporary spatial elegance to Sambodhi Retreat. Designed with clean architectural lines, natural textures, and calm indoor-outdoor flow, this category accommodates discerning travelers and corporate leadership retreats.',
    startingRate: 'Price on request',
    rateNote: 'Contact our Dhanbad reservations desk for bespoke quotes and dates.',
    occupancy: 'Enquire for suite configuration',
    architectureNote: 'Contemporary Indian architecture inspired by natural habitats',
    features: [
      'Refined contemporary interiors with generous space',
      'Quiet orientation overlooking resort greens',
      'Dedicated workspace and relaxed lounge seating',
      'Priority coordination for corporate & VIP stays',
    ],
    amenities: [
      'Air Conditioning',
      'High-Speed Wi-Fi',
      'In-Room Dining',
      'Concierge & Travel Desk',
      'Conference Hall Proximity',
      'Swimming Pool Access',
    ],
    media: MEDIA_REGISTRY.heroMain,
    gallery: [MEDIA_REGISTRY.heroMain, MEDIA_REGISTRY.bitBitsCafe],
  },
];

export interface ExperienceCategory {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  description: string;
  highlights: string[];
  media: MediaAsset;
}

export const EXPERIENCES: ExperienceCategory[] = [
  {
    id: 'wellness-water',
    index: '01',
    title: 'Wellness & Water',
    subtitle: 'Freeform Swimming Pool & Calm Decks',
    description:
      'Unwind beside our palm-fringed outdoor swimming pool or enjoy unhurried afternoons in the water under open skies.',
    highlights: [
      'Expansive outdoor freeform swimming pool',
      'Shaded poolside loungers and garden views',
      'Select Gol Building units with private splash pools',
    ],
    media: MEDIA_REGISTRY.heroMain,
  },
  {
    id: 'luxury-accommodation',
    index: '02',
    title: 'Luxury Accommodation',
    subtitle: 'Distinctive Cottages & Suites',
    description:
      'From elevated Tree Cottages and pyramid Honeymoon suites to curved Gol Building villas, every residence celebrates organic architecture.',
    highlights: [
      'Five distinct architectural accommodation styles',
      'Natural timber, pine, and thermal shell craftsmanship',
      'Private verandahs and tranquil garden orientation',
    ],
    media: MEDIA_REGISTRY.treeCottage,
  },
  {
    id: 'nature-trails',
    index: '03',
    title: 'Nature & Trails',
    subtitle: 'Lush Gardens & Open-Air Recreation',
    description:
      'Stroll along palm-lined walkways, landscaped lawns, and peaceful outdoor spaces designed to restore calm away from city pace.',
    highlights: [
      'Manicured tropical gardens and open green lawns',
      'Evening bonfire gatherings on request',
      'Outdoor recreation & family play areas',
    ],
    media: MEDIA_REGISTRY.golBuilding,
  },
  {
    id: 'fine-dining',
    index: '04',
    title: 'Fine Dining',
    subtitle: 'Multi-Cuisine Dining & Bit & Bits Café',
    description:
      'Savor thoughtfully prepared multi-cuisine fare and freshly brewed coffee inside warm timber and botanical interiors.',
    highlights: [
      'Multi-cuisine resort restaurant with table service',
      'Bit & Bits Café lounge with artisanal coffee & conversations',
      'Warm indoor-outdoor dining arrangements',
    ],
    media: MEDIA_REGISTRY.bitBitsCafe,
  },
  {
    id: 'events-celebrations',
    index: '05',
    title: 'Events & Celebrations',
    subtitle: 'Weddings, Conferences & Grand Gatherings',
    description:
      'Host destination weddings, milestone celebrations, or executive conferences across sprawling lawns and soundproof banquet spaces.',
    highlights: [
      'Soundproof air-conditioned Conference Hall (~3,500 sq. ft., 100–400 guests)',
      'Expansive landscaped wedding & reception lawns',
      'Dedicated event coordination and catering hospitality',
    ],
    media: MEDIA_REGISTRY.grandLawnEvents,
  },
];

export interface DestinationInfo {
  id: 'dhanbad' | 'bodhgaya';
  name: string;
  eyebrow: string;
  locationLabel: string;
  address: string;
  phone: string;
  secondaryPhone?: string;
  email: string;
  description: string;
  highlights: string[];
  media: MediaAsset;
}

export const DESTINATIONS: Record<'dhanbad' | 'bodhgaya', DestinationInfo> = {
  dhanbad: {
    id: 'dhanbad',
    name: 'Sambodhi Retreat — Dhanbad',
    eyebrow: 'Flagship Nature Resort',
    locationLabel: 'Jealgora, Govindpur, Dhanbad, Jharkhand',
    address: 'Uttrayan NH-2, Jealgora, Govindpur, Dhanbad, Jharkhand – 828109, India',
    phone: '8298314705',
    email: 'infodhanbad@sambodhiretreat.com',
    description:
      'A nature-inspired retreat featuring distinctive accommodation, lush surroundings, swimming pools, Bit & Bits Café, and memorable gatherings conveniently positioned off NH-2.',
    highlights: [
      'Tree Cottages, Honeymoon Cottage, Gol Building, Sweets Rooms & Buddha Heights',
      'Bit & Bits Café & Multi-Cuisine Restaurant',
      'Outdoor Swimming Pool & Landscaped Gardens',
      'Conference Hall & Grand Wedding Lawns',
    ],
    media: MEDIA_REGISTRY.heroMain,
  },
  bodhgaya: {
    id: 'bodhgaya',
    name: 'Sambodhi Retreat — Bodhgaya',
    eyebrow: 'Sister Sanctuary',
    locationLabel: 'Hathiyar, Bodhgaya, Bihar',
    address: 'Hathiyar, Bodhgaya, Gaya, Bihar – 824231, India',
    phone: '+91 74885 35210',
    secondaryPhone: '+91 74885 35208',
    email: 'infodhanbad@sambodhiretreat.com',
    description:
      'A peaceful destination inspired by the serene surroundings and spiritual heritage of Bodhgaya, sharing Sambodhi Retreat’s signature architectural warmth and tranquil hospitality.',
    highlights: [
      'Peaceful sanctuary near the spiritual heritage of Bodhgaya',
      'Eco-inspired cottages, studios, and serene lawns',
      'Banquet halls & International Convention facilities',
      'Warm hospitality for pilgrimage, family & conference stays',
    ],
    media: MEDIA_REGISTRY.golBuilding,
  },
};

export interface GalleryItem {
  id: string;
  category: 'Resort' | 'Accommodation' | 'Swimming Pool' | 'Dining' | 'Nature' | 'Events';
  title: string;
  caption: string;
  media: MediaAsset;
  span?: 'tall' | 'wide' | 'standard';
}

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'g-1',
    category: 'Swimming Pool',
    title: 'Golden Hour Poolside Sanctuary',
    caption: 'Calm water reflections framed by palms and timber pavilions.',
    media: MEDIA_REGISTRY.heroMain,
    span: 'wide',
  },
  {
    id: 'g-2',
    category: 'Accommodation',
    title: 'Elevated Tree Cottages',
    caption: 'Timber-crafted woodland cottages nestled in lush foliage.',
    media: MEDIA_REGISTRY.treeCottage,
    span: 'tall',
  },
  {
    id: 'g-3',
    category: 'Dining',
    title: 'Bit & Bits Café & Lounge',
    caption: 'Rich teakwood textures, indoor botanicals, and soft pendant glow.',
    media: MEDIA_REGISTRY.bitBitsCafe,
    span: 'standard',
  },
  {
    id: 'g-4',
    category: 'Nature',
    title: 'Gol Building & Private Plunge',
    caption: 'Curved thermal-shell cottages opening onto sunlit stone terraces.',
    media: MEDIA_REGISTRY.golBuilding,
    span: 'standard',
  },
  {
    id: 'g-5',
    category: 'Accommodation',
    title: 'Honeymoon Pinewood Suite',
    caption: 'Pitched pyramid ceiling and tranquil greenery outside.',
    media: MEDIA_REGISTRY.honeymoonCottage,
    span: 'standard',
  },
  {
    id: 'g-6',
    category: 'Events',
    title: 'Twilight Celebration Lawns',
    caption: 'Manicured lawns illuminated with warm lanterns for grand gatherings.',
    media: MEDIA_REGISTRY.grandLawnEvents,
    span: 'wide',
  },
];

export const VERIFIED_CONTACT = {
  brand: 'Sambodhi Retreat',
  website: 'https://www.sambodhiretreat.org/',
  dhanbad: {
    address: 'Uttrayan NH-2, Jealgora, Govindpur, Dhanbad, Jharkhand – 828109',
    phone: '8298314705',
    phoneHref: 'tel:+918298314705',
    whatsappDigits: '918298314705',
    mapsDirectionsHref:
      'https://www.google.com/maps/dir/?api=1&destination=Uttrayan%20NH-2%2C%20Jealgora%2C%20Govindpur%2C%20Dhanbad%2C%20Jharkhand%20828109',
    email: 'infodhanbad@sambodhiretreat.com',
    emailHref: 'mailto:infodhanbad@sambodhiretreat.com',
  },
};

export const EVENT_VENUES_VERIFIED = [
  {
    name: 'Conference Hall (Dhanbad)',
    area: 'Approx. 3,500 sq. ft. · 20+ ft ceiling',
    capacity: '100–400 Guests',
    details: 'Fully soundproof and air-conditioned venue tailored for corporate summits, seminars, and intimate private receptions.',
  },
  {
    name: 'Manicured Wedding Lawns',
    area: 'Expansive Open-Air Lawns',
    capacity: 'Custom Celebration Layouts',
    details: 'Lush palm-bordered outdoor lawns crafted for pheras, sangeet evenings, and open-sky dining celebrations.',
  },
  {
    name: 'International Convention Centre',
    area: '50,000 sq. ft. · 50+ ft ceiling · 800-vehicle parking',
    capacity: 'Up to 5,000 Guests (2,000 Seating · 2,000 Dining · 1,000 Standing)',
    details: 'Grand fully air-conditioned convention hall with grand ballroom and reception foyer across the Sambodhi group.',
  },
];
