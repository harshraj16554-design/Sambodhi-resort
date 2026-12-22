export interface WeddingFilmScene {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  startSec: number;
  endSec: number;
  description: string;
}

export interface WeddingMomentItem {
  id: string;
  index: string;
  label: string;
  title: string;
  subtitle: string;
  description: string;
  conceptNote: string;
  src: string;
  alt: string;
}

export interface WeddingExperiencePillar {
  number: string;
  title: string;
  arrangementStatus: string;
  summary: string;
  details: string[];
}

export const WEDDING_CELEBRATION_TYPES = [
  'Wedding Ceremony',
  'Reception Dinner',
  'Sangeet & Evening Celebration',
  'Multi-Day Wedding Buyout',
  'Custom Wedding Arrangement',
] as const;

export const WEDDING_FILM_CONFIG = {
  title: 'AN EVENING TO REMEMBER — THE SAMBODHI WEDDING FILM',
  eyebrow: 'Signature Wedding Film · Visual Concept',
  finalFrameMessage: 'MAKE YOUR MOST BEAUTIFUL MOMENTS TIMELESS.',
  /**
   * Replace this path with live on-property drone & reception video footage
   * at /public/assets/videos/sambodhi-wedding-film.mp4 anytime without changing component logic.
   */
  videoUrl: '/assets/videos/sambodhi-wedding-film.mp4',
  posterUrl: '/src/assets/images/wedding_aerial_dusk_film_1797243432116.jpg',
  posterAlt:
    'Aerial twilight view over illuminated resort wedding lawns, floral stage, and warm evening pathways at Sambodhi Retreat',
  durationSec: 17.29,
  honestyNotice:
    'This wedding film presents a curated visual mood concept — including evening aerial ambiance and celebratory fireworks. Outdoor fireworks and pyrotechnics are not automatically included in wedding bookings and require explicit property permission and local regulatory approval.',
  scenes: [
    {
      id: 'scene-aerial',
      number: '01',
      title: 'Aerial Establishing',
      subtitle: 'Twilight over tranquil grounds',
      startSec: 0,
      endSec: 4.0,
      description:
        'A serene evening descent across glowing palm canopies and open-air reception lawns bathed in warm twilight.',
    },
    {
      id: 'scene-lawn-stage',
      number: '02',
      title: 'The Grand Lawn & Stage',
      subtitle: 'Floral arches & chandelier glow',
      startSec: 4.0,
      endSec: 8.0,
      description:
        'Sweeping floral mandap staging, draped fabric canopies, and candlelit tables arranged across landscaped resort greens.',
    },
    {
      id: 'scene-dusk-transition',
      number: '03',
      title: 'Golden Evening Transition',
      subtitle: 'Warm lights awakening',
      startSec: 8.0,
      endSec: 11.2,
      description:
        'As dusk deepens, chandeliers, pathway lanterns, and botanical uplighting bring intimacy and warmth to every table.',
    },
    {
      id: 'scene-fireworks-bloom',
      number: '04',
      title: 'Celebration Sky Bloom',
      subtitle: 'Visual concept · Subject to permission',
      startSec: 11.2,
      endSec: 14.2,
      description:
        'Soft champagne-gold sky blooms reflect across evening waters — shown here purely as an atmospheric visual inspiration.',
    },
    {
      id: 'scene-final-pullback',
      number: '05',
      title: 'The Quiet Promise',
      subtitle: 'Forever begins under open skies',
      startSec: 14.2,
      endSec: 17.29,
      description:
        'A slow outward pullback framing the illuminated celebration sanctuary in stillness beneath the night sky.',
    },
  ] as WeddingFilmScene[],
};

export const WEDDING_HERO_IMAGE = {
  src: '/src/assets/images/wedding_hero_night_venue_1797243432218.jpg',
  alt: 'Luxury outdoor evening wedding reception at Sambodhi Retreat featuring chandelier floral arches, illuminated mandap stage, and candlelit dinner tables',
};

export const WEDDING_STORY_SETTING_IMAGE = {
  src: '/src/assets/images/wedding_grand_lawn_stage_1797243433480.jpg',
  alt: 'Golden-hour landscaped resort wedding lawn featuring floral wedding stage, champagne fairy lights, and round banquet tables',
};

export const WEDDING_NIGHT_FEATURE_IMAGE = {
  src: '/src/assets/images/wedding_aerial_dusk_film_1797243432116.jpg',
  alt: 'Wide twilight aerial panorama of Sambodhi Retreat illuminated wedding lawns, central pavilion stage, and warm string-lit pathways',
};

export const WEDDING_MOMENTS: WeddingMomentItem[] = [
  {
    id: 'moment-ceremony',
    index: '01',
    label: 'Sacred Vows',
    title: 'The Ceremony',
    subtitle: 'Architectural Mandap & Garden Pheras',
    description:
      'Set beneath sculpted floral arches, ivory silk drapery, and warm brass diyas, sacred rituals unfold in unhurried serenity surrounded by mature trees and open sky.',
    conceptNote: 'Mandap florals & ceremonial layouts arranged per consultation',
    src: '/src/assets/images/wedding_royal_mandap_1797243432835.jpg',
    alt: 'Royal carved wooden mandap decorated with ivory roses, blush peonies, silk drapes, and warm brass lamps at dusk',
  },
  {
    id: 'moment-celebration',
    index: '02',
    label: 'Evening Joy',
    title: 'The Celebration',
    subtitle: 'Sangeet Nights & Luminous Gatherings',
    description:
      'As twilight turns to velvet night, music, laughter, and warm lantern light transform open-air lawns into a vibrant gathering of family and friends.',
    conceptNote: 'Visual celebration concept · Fireworks require property & statutory approval',
    src: '/src/assets/images/wedding_fireworks_celebration_1797243434282.jpg',
    alt: 'Grand evening outdoor wedding celebration beneath blooming champagne fireworks reflected across tranquil resort lawns',
  },
  {
    id: 'moment-reception',
    index: '03',
    label: 'Candlelit Toast',
    title: 'The Reception',
    subtitle: 'Crystal Chandeliers & Curated Banquets',
    description:
      'Crisp ivory linen, brushed champagne gold cutlery, soft floral runners, and attentive multi-cuisine banquet hospitality honor every toast and shared meal.',
    conceptNote: 'Custom banquet menus & table styling coordinated with culinary team',
    src: '/src/assets/images/wedding_reception_dinner_1797243433971.jpg',
    alt: 'Candlelit luxury wedding reception banquet table beneath crystal chandeliers with blush rose centerpieces and gold tableware',
  },
];

export const WEDDING_EXPERIENCE_PILLARS: WeddingExperiencePillar[] = [
  {
    number: '01',
    title: 'Venue & Event Setup',
    arrangementStatus: 'Verified Property Venues · Custom Layouts on Enquiry',
    summary:
      'Seamless transitions between sunlit garden ceremonies, open-air evening lawns, and indoor hospitality.',
    details: [
      'Manicured open-air wedding lawns tailored for pheras, sangeet stages, and open-sky dining.',
      'Air-conditioned soundproof Conference Hall (~3,500 sq. ft., 100–400 guests) ideal for intimate ceremonies or indoor backup.',
      'Dedicated guest arrival coordination and on-site parking convenience off NH-2, Dhanbad.',
    ],
  },
  {
    number: '02',
    title: 'Wedding Decoration Concepts',
    arrangementStatus: 'Bespoke Visual Concepts · Arranged via Property Consultation',
    summary:
      'Refined botanical installations, architectural mandaps, and warm lighting tailored to your aesthetic.',
    details: [
      'Floral mandap concepts, draped evening canopies, and warm brass candle pathways.',
      'Coordinated colour direction spanning deep wine, champagne gold, muted rose, and soft ivory.',
      'Custom décor themes curated with approved decorators upon prior enquiry.',
    ],
  },
  {
    number: '03',
    title: 'Guest Hospitality',
    arrangementStatus: 'On-Site Residences · Subject to Date Availability',
    summary:
      'Keep close family and wedding guests comfortably nestled together in serene natural surroundings.',
    details: [
      'Group room blocks across Tree Cottages, Honeymoon Cottage, Gol Building, Sweets Rooms, and Buddha Heights.',
      'Unhurried access to our palm-fringed outdoor swimming pool and tranquil garden walkways.',
      'Warm welcome coordination from arrival through farewell brunch.',
    ],
  },
  {
    number: '04',
    title: 'Dining & Reception Arrangements',
    arrangementStatus: 'Multi-Cuisine Banquet Planning · Bespoke Menus',
    summary:
      'Thoughtfully crafted Indian, Continental, and Oriental culinary service worthy of the occasion.',
    details: [
      'Customized wedding lunch, cocktail snack counters, and candlelit reception banquet menus.',
      'Daytime relaxation and casual guest meetups at Bit & Bits Café and the resort Restaurant.',
      'Dedicated service pacing tailored for multi-generational family dining.',
    ],
  },
  {
    number: '05',
    title: 'Event Coordination',
    arrangementStatus: 'Enquiry-Based · All Permissions & Schedules Confirmed Together',
    summary:
      'Attentive on-property consultation so families remain present in every emotion while logistics stay calm.',
    details: [
      'Single-point Dhanbad events desk aligning room blocks, banquet timings, and stage layouts.',
      'Clear vendor, sound timing, and outdoor celebration guidelines confirmed prior to booking.',
      'Any fireworks, pyrotechnics, or special outdoor installations strictly require explicit property & local authority permission.',
    ],
  },
];
