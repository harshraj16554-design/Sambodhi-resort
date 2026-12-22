import { MEDIA_REGISTRY, type MediaAsset } from './mediaRegistry';
import { ACCOMMODATIONS, type AccommodationItem } from './resortData';

export interface PanoramaHotspot {
  id: string;
  label: string;
  detail: string;
  targetViewpointId?: string;
  yawDeg: number;
  pitchDeg: number;
}

export interface RoomViewpoint {
  id: string;
  label: string;
  roomLabel: string;
  imageSrc?: string;
  caption: string;
  isPlaceholder?: boolean;
  hotspots: PanoramaHotspot[];
}

export interface StayCategoryVariant {
  id: string;
  name: string;
  note: string;
  viewpointId: string;
}

export interface StayCategorySpec {
  slug: string;
  order: string;
  name: string;
  descriptor: string;
  startingRate: string;
  rateNote: string;
  occupancy: string;
  architectureNote: string;
  shortDescription: string;
  amenities: string[];
  features: string[];
  hasVerifiedPhoto: boolean;
  hasPanoramaTour: boolean;
  tourStatusLabel: string;
  primaryMedia?: MediaAsset;
  placeholderTitle?: string;
  placeholderNote?: string;
  variants: StayCategoryVariant[];
  viewpoints: RoomViewpoint[];
  accommodation: AccommodationItem;
}

const bySlug = (slug: string): AccommodationItem =>
  ACCOMMODATIONS.find((a) => a.slug === slug) ?? ACCOMMODATIONS[0];

export const STAY_COLLECTION_SPECS: StayCategorySpec[] = [
  {
    slug: 'honeymoon-cottage',
    order: '01',
    name: 'Honeymoon Cottage',
    descriptor: 'Pinewood suite',
    startingRate: '₹6,500 onwards',
    rateNote: bySlug('honeymoon-cottage').rateNote,
    occupancy: bySlug('honeymoon-cottage').occupancy,
    architectureNote: bySlug('honeymoon-cottage').architectureNote,
    shortDescription: bySlug('honeymoon-cottage').shortDescription,
    amenities: bySlug('honeymoon-cottage').amenities,
    features: bySlug('honeymoon-cottage').features,
    hasVerifiedPhoto: true,
    hasPanoramaTour: true,
    tourStatusLabel: '360° Interactive Suite & Grounds',
    primaryMedia: MEDIA_REGISTRY.honeymoonCottage,
    variants: [
      {
        id: 'hc-pinewood-suite',
        name: 'Pyramid Pinewood Suite',
        note: 'Steep pitched roof, brick-corbelled walls & warm pinewood panelling',
        viewpointId: 'hc-interior',
      },
    ],
    viewpoints: [
      {
        id: 'hc-interior',
        label: 'Pinewood Suite Interior',
        roomLabel: 'Honeymoon Cottage · Main Suite',
        imageSrc: MEDIA_REGISTRY.honeymoonCottage.src,
        caption: 'Warm pinewood interior with pitched ceiling and garden-facing glazing.',
        hotspots: [
          {
            id: 'hs-hc-roof',
            label: 'Pyramid Pine Ceiling',
            detail: 'Steep energy-efficient pitched roof finished in natural pine timber.',
            yawDeg: 22,
            pitchDeg: 18,
          },
          {
            id: 'hs-hc-grounds',
            label: 'Step Out to Poolside Courtyard',
            detail: 'Connected pathway leading toward the palm-bordered courtyard pool.',
            targetViewpointId: 'hc-courtyard',
            yawDeg: -52,
            pitchDeg: -6,
          },
        ],
      },
      {
        id: 'hc-courtyard',
        label: 'Garden & Pool Approach',
        roomLabel: 'Honeymoon Cottage · Outdoor Grounds',
        imageSrc: MEDIA_REGISTRY.heroMain.src,
        caption: 'Quiet landscaped garden walkways connecting cottages with the central pool.',
        hotspots: [
          {
            id: 'hs-hc-back',
            label: 'Return Inside Suite',
            detail: 'Re-enter the pinewood Honeymoon Cottage interior.',
            targetViewpointId: 'hc-interior',
            yawDeg: 45,
            pitchDeg: -4,
          },
        ],
      },
    ],
    accommodation: bySlug('honeymoon-cottage'),
  },
  {
    slug: 'sweets-rooms',
    order: '02',
    name: 'Sweets Rooms',
    descriptor: 'Family comfort',
    startingRate: '₹3,500–₹5,000',
    rateNote: bySlug('sweets-rooms').rateNote,
    occupancy: bySlug('sweets-rooms').occupancy,
    architectureNote: bySlug('sweets-rooms').architectureNote,
    shortDescription: bySlug('sweets-rooms').shortDescription,
    amenities: bySlug('sweets-rooms').amenities,
    features: bySlug('sweets-rooms').features,
    hasVerifiedPhoto: false,
    hasPanoramaTour: false,
    tourStatusLabel: 'Room Gallery · 2:1 360° Capture Pending Upload',
    placeholderTitle: 'Sweets Rooms · Upload-Ready Room Photography',
    placeholderNote:
      'Dedicated Sweets Rooms photographs have not been uploaded yet. Another room category image is intentionally not substituted.',
    variants: [
      {
        id: 'sr-garden-wing',
        name: 'Garden-Wing Family Room',
        note: 'Generous proportions near landscaped gardens, restaurant & pool',
        viewpointId: 'sr-spatial',
      },
    ],
    viewpoints: [
      {
        id: 'sr-spatial',
        label: 'Verified Room Gallery & 360° Slot',
        roomLabel: 'Sweets Rooms · Upload-Ready 360° Slot',
        isPlaceholder: true,
        caption:
          'Verified Garden-Wing family room gallery paired with a 2:1 equirectangular 360° capture upload slot.',
        hotspots: [
          {
            id: 'hs-sr-cafe',
            label: 'Walk to Bit & Bits Café',
            detail: 'Easy walking access to Bit & Bits Café and multi-cuisine dining.',
            targetViewpointId: 'sr-cafe',
            yawDeg: 38,
            pitchDeg: -4,
          },
        ],
      },
      {
        id: 'sr-cafe',
        label: 'Nearby Dining Pavilion',
        roomLabel: 'Bit & Bits Café · Resort Grounds',
        imageSrc: MEDIA_REGISTRY.bitBitsCafe.src,
        caption: 'Steps from Sweets Rooms inside the main garden wing.',
        hotspots: [
          {
            id: 'hs-sr-back',
            label: 'Return to Sweets Rooms Concept',
            detail: 'Return to the Sweets Rooms spatial viewpoint.',
            targetViewpointId: 'sr-spatial',
            yawDeg: -40,
            pitchDeg: -4,
          },
        ],
      },
    ],
    accommodation: bySlug('sweets-rooms'),
  },
  {
    slug: 'tree-cottages',
    order: '03',
    name: 'Tree Cottages',
    descriptor: 'Elevated woodland',
    startingRate: '₹5,000 onwards',
    rateNote: bySlug('tree-cottages').rateNote,
    occupancy: bySlug('tree-cottages').occupancy,
    architectureNote: bySlug('tree-cottages').architectureNote,
    shortDescription: bySlug('tree-cottages').shortDescription,
    amenities: bySlug('tree-cottages').amenities,
    features: bySlug('tree-cottages').features,
    hasVerifiedPhoto: true,
    hasPanoramaTour: true,
    tourStatusLabel: '360° Interactive Canopy & Deck',
    primaryMedia: MEDIA_REGISTRY.treeCottage,
    variants: [
      {
        id: 'tc-elevated',
        name: 'Elevated Woodland Cottage',
        note: 'Timber-crafted elevation amidst mature trees with private deck',
        viewpointId: 'tc-exterior',
      },
    ],
    viewpoints: [
      {
        id: 'tc-exterior',
        label: 'Elevated Canopy Veranda',
        roomLabel: 'Tree Cottages · Woodland Elevation',
        imageSrc: MEDIA_REGISTRY.treeCottage.src,
        caption: 'Elevated timber structure shaded by surrounding trees and foliage.',
        hotspots: [
          {
            id: 'hs-tc-deck',
            label: 'Private Veranda Seating',
            detail: 'Morning tea deck overlooking landscaped garden trails.',
            yawDeg: -26,
            pitchDeg: -8,
          },
          {
            id: 'hs-tc-pool',
            label: 'View Courtyard Pool',
            detail: 'Look toward the central resort pool surrounded by palms.',
            targetViewpointId: 'tc-courtyard',
            yawDeg: 48,
            pitchDeg: -5,
          },
        ],
      },
      {
        id: 'tc-courtyard',
        label: 'Poolside Canopy Surroundings',
        roomLabel: 'Tree Cottages · Resort Courtyard',
        imageSrc: MEDIA_REGISTRY.heroMain.src,
        caption: 'Lush green walkways connecting Tree Cottages to the courtyard pool.',
        hotspots: [
          {
            id: 'hs-tc-return',
            label: 'Return to Tree Cottage',
            detail: 'Return to the elevated Tree Cottage deck view.',
            targetViewpointId: 'tc-exterior',
            yawDeg: -42,
            pitchDeg: -4,
          },
        ],
      },
    ],
    accommodation: bySlug('tree-cottages'),
  },
  {
    slug: 'gol-building',
    order: '04',
    name: 'Gol Building',
    descriptor: 'Select dip pools',
    startingRate: '₹4,500 onwards',
    rateNote: bySlug('gol-building').rateNote,
    occupancy: bySlug('gol-building').occupancy,
    architectureNote: bySlug('gol-building').architectureNote,
    shortDescription: bySlug('gol-building').shortDescription,
    amenities: bySlug('gol-building').amenities,
    features: bySlug('gol-building').features,
    hasVerifiedPhoto: true,
    hasPanoramaTour: true,
    tourStatusLabel: '360° Interactive Shell & Dip Pool',
    primaryMedia: MEDIA_REGISTRY.golBuilding,
    variants: [
      {
        id: 'gb-dip-pool',
        name: 'Shell Villa with Select Splash Dip Pool',
        note: 'Passive thermal-shell geometry with stone terrace & plunge pool',
        viewpointId: 'gb-terrace',
      },
      {
        id: 'gb-standard',
        name: 'Standard Curved Thermal-Shell Residence',
        note: 'Igloo-inspired rounded shell architecture built for natural cooling',
        viewpointId: 'gb-terrace',
      },
    ],
    viewpoints: [
      {
        id: 'gb-terrace',
        label: 'Domed Shell & Dip Pool Deck',
        roomLabel: 'Gol Building · Private Terrace',
        imageSrc: MEDIA_REGISTRY.golBuilding.src,
        caption: 'Curved shell geometry with sunlit stone terrace and private dip pool.',
        hotspots: [
          {
            id: 'hs-gb-dome',
            label: 'Thermal Shell Geometry',
            detail: 'Curved architectural profile designed for passive indoor cooling.',
            yawDeg: -22,
            pitchDeg: 14,
          },
          {
            id: 'hs-gb-pool',
            label: 'Main Swimming Pool',
            detail: 'Transition to the main freeform resort swimming pool.',
            targetViewpointId: 'gb-main-pool',
            yawDeg: 50,
            pitchDeg: -6,
          },
        ],
      },
      {
        id: 'gb-main-pool',
        label: 'Main Freeform Poolside',
        roomLabel: 'Gol Building · Shared Grounds',
        imageSrc: MEDIA_REGISTRY.heroMain.src,
        caption: 'Easy access from Gol Building residences to the palm-bordered pool.',
        hotspots: [
          {
            id: 'hs-gb-return',
            label: 'Back to Gol Building Deck',
            detail: 'Return to the Gol Building shell and plunge pool deck.',
            targetViewpointId: 'gb-terrace',
            yawDeg: -44,
            pitchDeg: -4,
          },
        ],
      },
    ],
    accommodation: bySlug('gol-building'),
  },
  {
    slug: 'buddha-heights',
    order: '05',
    name: 'Buddha Heights',
    descriptor: 'Contemporary wing',
    startingRate: 'Price on request',
    rateNote: bySlug('buddha-heights').rateNote,
    occupancy: bySlug('buddha-heights').occupancy,
    architectureNote: bySlug('buddha-heights').architectureNote,
    shortDescription: bySlug('buddha-heights').shortDescription,
    amenities: bySlug('buddha-heights').amenities,
    features: bySlug('buddha-heights').features,
    hasVerifiedPhoto: false,
    hasPanoramaTour: false,
    tourStatusLabel: 'Wing Specs · 2:1 360° Capture Pending Upload',
    placeholderTitle: 'Buddha Heights · Upload-Ready Contemporary Wing Imagery',
    placeholderNote:
      'Dedicated Buddha Heights photography is pending upload. Existing courtyard or café assets are not substituted as wing interiors.',
    variants: [
      {
        id: 'bh-wing',
        name: 'Contemporary Architectural Wing',
        note: 'Spacious contemporary interiors overlooking resort greens; enquire for configuration',
        viewpointId: 'bh-spatial',
      },
    ],
    viewpoints: [
      {
        id: 'bh-spatial',
        label: 'Wing Photography & 360° Upload Slot',
        roomLabel: 'Buddha Heights · Upload-Ready 360° Slot',
        isPlaceholder: true,
        caption:
          'Upload-ready room photography and 2:1 equirectangular 360° slot reserved for verified Buddha Heights captures.',
        hotspots: [
          {
            id: 'hs-bh-lawn',
            label: 'View Event & Lawn Grounds',
            detail: 'Proximity to Conference Hall and open celebration lawns.',
            targetViewpointId: 'bh-lawns',
            yawDeg: 42,
            pitchDeg: -4,
          },
        ],
      },
      {
        id: 'bh-lawns',
        label: 'Resort Greens & Lawns',
        roomLabel: 'Buddha Heights · Resort Surroundings',
        imageSrc: MEDIA_REGISTRY.grandLawnEvents.src,
        caption: 'Manicured greens and event spaces adjacent to Buddha Heights.',
        hotspots: [
          {
            id: 'hs-bh-return',
            label: 'Return to Buddha Heights Concept',
            detail: 'Return to the Buddha Heights spatial preview.',
            targetViewpointId: 'bh-spatial',
            yawDeg: -38,
            pitchDeg: -5,
          },
        ],
      },
    ],
    accommodation: bySlug('buddha-heights'),
  },
];
