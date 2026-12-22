import { MEDIA_REGISTRY } from './mediaRegistry';
import { ACCOMMODATIONS } from './resortData';
import type { PanoramaSourceSet } from '../utils/panorama2DEngine';

export interface RoomMediaAsset {
  src: string;
  alt: string;
  caption: string;
}

export const HONEYMOON_SUITE_MEDIA = {
  interior: {
    src: MEDIA_REGISTRY.honeymoonCottage.src,
    alt: MEDIA_REGISTRY.honeymoonCottage.alt,
    caption: 'Honeymoon Cottage · Pinewood Suite Interior',
  },
  grounds: {
    src: MEDIA_REGISTRY.heroMain.src,
    alt: MEDIA_REGISTRY.heroMain.alt,
    caption: 'Sambodhi Retreat · Landscaped Poolside Courtyard',
  },
} as const;

export const SWEETS_ROOM_MEDIA = {
  interior: {
    src: '/src/assets/images/sweets_rooms_hero_1797176605188.jpg',
    alt: 'Sweets Rooms interior featuring king platform bed, warm teakwood lounge sofa, and garden balcony doors',
    caption: 'Sweets Rooms · Garden Wing Interior & Lounge',
  },
  lounge: {
    src: '/src/assets/images/sweets_rooms_lounge_1797176606096.jpg',
    alt: 'Spacious Sweets Rooms lounge alcove with upholstered sofa, teakwood armchairs, and tea table',
    caption: 'Sweets Rooms · Family Seating & Tea Corner',
  },
  bath: {
    src: '/src/assets/images/sweets_rooms_bath_1797176606330.jpg',
    alt: 'Contemporary Sweets Rooms en-suite bathroom with sandstone vanity, backlit mirror, and glass rain shower',
    caption: 'Sweets Rooms · En-Suite Sandstone Bath Sanctuary',
  },
} as const;

export const TREE_COTTAGE_MEDIA = {
  exterior: {
    src: MEDIA_REGISTRY.treeCottage.src,
    alt: MEDIA_REGISTRY.treeCottage.alt,
    caption: 'Tree Cottages · Elevated Timber Woodland Exterior',
  },
  interior: {
    src: '/src/assets/images/tree_cottage_interior_1797176778211.jpg',
    alt: 'Inside an elevated Sambodhi Tree Cottage with timber-plank walls, pitched wood rafters, king bed, and veranda doors',
    caption: 'Tree Cottages · Natural Timber Sanctuary & Canopy Doors',
  },
  veranda: {
    src: '/src/assets/images/tree_cottage_veranda_1797176779440.jpg',
    alt: 'Elevated wooden Tree Cottage verandah deck with lounge armchairs overlooking woodland pathways',
    caption: 'Tree Cottages · Private Elevated Canopy Verandah',
  },
} as const;

export const GOL_BUILDING_MEDIA = {
  exterior: {
    src: MEDIA_REGISTRY.golBuilding.src,
    alt: MEDIA_REGISTRY.golBuilding.alt,
    caption: 'Gol Building · Signature Domed Shell Architecture & Stone Terrace',
  },
  interior: {
    src: '/src/assets/images/gol_building_interior_1797176967769.jpg',
    alt: 'Inside Sambodhi Retreat Gol Building showing curved whitewashed dome ceiling, golden cove lighting, king bed, and terrace view',
    caption: 'Gol Building · Curved Thermal-Shell Suite Interior',
  },
  dipPool: {
    src: '/src/assets/images/gol_building_dip_pool_1797176967627.jpg',
    alt: 'Select Gol Building residence opening onto a private turquoise splash dip pool and shaded palm courtyard lounge',
    caption: 'Gol Building · Private Splash Dip Pool Terrace (Select Units)',
  },
} as const;

export interface UniversalTourHotspot {
  id: string;
  label: string;
  detail: string;
  targetViewpointId?: string;
  /** Spherical placement in 2:1 equirectangular mode (-180..180 deg, -88..88 deg) */
  yawDeg: number;
  pitchDeg: number;
  /** Restrict hotspot to dip-pool unit variant only */
  dipPoolOnly?: boolean;
}

export interface UniversalTourGalleryPhoto {
  id: string;
  title: string;
  caption: string;
  src?: string;
  alt: string;
  isUploadReady?: boolean;
  /** When defined, scopes photo strictly to matching variant IDs (e.g. Gol Building dip-pool vs standard) */
  variantIds?: string[];
}

export interface UniversalTourViewpoint {
  id: string;
  label: string;
  eyebrow: string;
  caption: string;
  /** Initial spherical orientation for 2:1 equirectangular mode */
  initialYawDeg?: number;
  initialPitchDeg?: number;
  /**
   * Drop verified 2:1 equirectangular panorama assets here (e.g. 4096x2048 or 8192x4096).
   * When present, the pure 2D photographic 360°x180° panorama viewer activates automatically
   * without warping standard 16:9 / 4:3 room photographs.
   */
  panorama?: PanoramaSourceSet;
  /** Verified gallery photograph for this room angle (never stretched into a 360 sphere) */
  thumbnailSrc?: string;
  thumbnailAlt: string;
  isTrue360Capture: boolean;
  /** True only when the assigned photo genuinely captures this angle; otherwise renders upload slot */
  uploadSlotNote?: string;
  dipPoolOnly?: boolean;
}

export interface UniversalTourVariant {
  id: string;
  label: string;
  shortTag?: string;
  occupancyLabel: string;
  priceLabel: string;
  description: string;
  highlights: string[];
  hasDipPool?: boolean;
  defaultViewpointId: string;
  previewImageSrc?: string;
  previewImageAlt: string;
}

export interface UniversalTourCategory {
  slug:
    | 'honeymoon-cottage'
    | 'sweets-rooms'
    | 'tree-cottages'
    | 'gol-building'
    | 'buddha-heights';
  order: string;
  name: string;
  descriptor: string;
  startingRate: string;
  rateNote: string;
  occupancy: string;
  architectureNote: string;
  shortDescription: string;
  bookingRoomName: string;
  hasVerifiedPhotos: boolean;
  hasTrue360Capture: boolean;
  tourModeBadge: string;
  variants: UniversalTourVariant[];
  viewpoints: UniversalTourViewpoint[];
  hotspots: UniversalTourHotspot[];
  galleryPhotos: UniversalTourGalleryPhoto[];
}

const bySlug = (slug: string) =>
  ACCOMMODATIONS.find((a) => a.slug === slug) ?? ACCOMMODATIONS[0];

export const UNIVERSAL_TOUR_CATEGORIES: UniversalTourCategory[] = [
  // =========================================================================
  // 01. HONEYMOON COTTAGE
  // =========================================================================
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
    bookingRoomName: 'Honeymoon Cottage (Pinewood Suite)',
    hasVerifiedPhotos: true,
    hasTrue360Capture: false,
    tourModeBadge: 'Verified Room Photography · 2:1 Equirectangular Panorama Upload-Ready',
    variants: [
      {
        id: 'golden-daylight',
        label: 'Daylight Garden Suite',
        shortTag: 'Natural Pinewood & Daylight',
        occupancyLabel: '2 Adults · Private Garden Patio',
        priceLabel: '₹6,500 onwards',
        description:
          'Natural golden daylight flowing through full-height garden patio glazing across pinewood panelling and brick-corbelled walls.',
        highlights: [
          'Steep pyramid pine ceiling & warm timber panelling',
          'Plush king-size bed with morning garden orientation',
          'Private stone patio & seating tea nook',
        ],
        defaultViewpointId: 'overview',
        previewImageSrc: HONEYMOON_SUITE_MEDIA.interior.src,
        previewImageAlt: HONEYMOON_SUITE_MEDIA.interior.alt,
      },
      {
        id: 'evening-ambience',
        label: 'Evening Warmth Setup',
        shortTag: 'Warm Pendant & Brass Lamps',
        occupancyLabel: '2 Adults · Quiet Acoustic Sanctuary',
        priceLabel: '₹6,500 onwards',
        description:
          'Warm amber pendant and twin bedside brass lamp lighting tailored for unhurried evenings.',
        highlights: [
          'Warm ambient chandelier under vaulted pyramid apex',
          'Brick-corbelled masonry base with thermal comfort',
          'Private patio evenings surrounded by resort greenery',
        ],
        defaultViewpointId: 'overview',
        previewImageSrc: HONEYMOON_SUITE_MEDIA.interior.src,
        previewImageAlt: HONEYMOON_SUITE_MEDIA.interior.alt,
      },
    ],
    viewpoints: [
      {
        id: 'overview',
        label: 'Pinewood Suite Interior',
        eyebrow: 'Pinewood Suite · Verified Photograph & 360° Slot',
        caption:
          'Pyramid pinewood ceiling, brick-corbelled lower walls, king sleeping sanctuary, and garden glazing.',
        initialYawDeg: 0,
        initialPitchDeg: 0,
        thumbnailSrc: HONEYMOON_SUITE_MEDIA.interior.src,
        thumbnailAlt: HONEYMOON_SUITE_MEDIA.interior.alt,
        isTrue360Capture: false,
        uploadSlotNote:
          'Equirectangular 2:1 capture for Honeymoon Cottage Main Suite can be attached here to activate smooth 360° × 180° viewing.',
      },
      {
        id: 'patio',
        label: 'Garden Patio & En-Suite',
        eyebrow: 'Honeymoon Cottage · Upload-Ready 360° Angle',
        caption:
          'Private garden-facing patio & en-suite bathroom photography slots intentionally reserved for verified captures.',
        initialYawDeg: 25,
        initialPitchDeg: 0,
        isTrue360Capture: false,
        thumbnailAlt: 'Honeymoon Cottage patio & en-suite upload-ready slot',
        uploadSlotNote:
          'Upload a genuine 2:1 equirectangular patio or en-suite bathroom panorama here — other categories are never substituted.',
      },
    ],
    hotspots: [
      {
        id: 'hs-hc-roof',
        label: 'Pyramid Pine Ceiling',
        detail:
          'Steeply pitched roof framed in warm pine timber planks with brass pendant chandelier.',
        yawDeg: 10,
        pitchDeg: 58,
      },
      {
        id: 'hs-hc-bed',
        label: 'King Pinewood Bed',
        detail:
          'King-size platform bed dressed in soft ivory linens beneath twin brass bedside lamps.',
        yawDeg: -38,
        pitchDeg: -6,
      },
      {
        id: 'hs-hc-patio',
        label: 'Private Garden Patio',
        detail:
          'Quiet stone-paved garden veranda opening directly onto lush Dhanbad greenery.',
        targetViewpointId: 'patio',
        yawDeg: 95,
        pitchDeg: -6,
      },
    ],
    galleryPhotos: [
      {
        id: 'hc-g1',
        title: 'Pinewood Suite Interior',
        caption: MEDIA_REGISTRY.honeymoonCottage.caption,
        src: HONEYMOON_SUITE_MEDIA.interior.src,
        alt: HONEYMOON_SUITE_MEDIA.interior.alt,
      },
      {
        id: 'hc-g2',
        title: 'Patio & En-Suite · Upload-Ready Frame',
        caption:
          'Dedicated Honeymoon Cottage patio twilight & bathroom photos are reserved for verified property captures.',
        alt: 'Upload-ready slot for Honeymoon Cottage patio and bath photos',
        isUploadReady: true,
      },
    ],
  },

  // =========================================================================
  // 02. SWEETS ROOMS
  // =========================================================================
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
    bookingRoomName: 'Sweets Rooms (Family Comfort)',
    hasVerifiedPhotos: true,
    hasTrue360Capture: false,
    tourModeBadge: 'Verified Room Gallery · 2:1 Equirectangular Panorama Upload-Ready',
    variants: [
      {
        id: 'garden-daylight',
        label: 'Daylight Garden Wing',
        shortTag: 'Garden Access & Bright Proportions',
        occupancyLabel: '2–3 Guests · King Sleeping & Lounge Layout',
        priceLabel: '₹3,500–₹5,000',
        description:
          'Natural daylight flowing through garden terrace doors with bright openness across sleeping and lounge spaces.',
        highlights: [
          'Generously proportioned garden-wing bedroom',
          'Full-height sliding doors overlooking resort greenery',
          'Ground-level access near restaurant & swimming pool',
        ],
        defaultViewpointId: 'overall',
        previewImageSrc: SWEETS_ROOM_MEDIA.interior.src,
        previewImageAlt: SWEETS_ROOM_MEDIA.interior.alt,
      },
      {
        id: 'family-evening',
        label: 'Extended Family Comfort',
        shortTag: 'Sleeping & Sofa Lounge Setup',
        occupancyLabel: '2–3 Guests · Flexible Family Arrangement',
        priceLabel: '₹3,500–₹5,000',
        description:
          'Warm lighting across the sleeping area and spacious sofa lounge nook tailored for shared family stays.',
        highlights: [
          'Dedicated upholstered daybed sofa & lounge armchairs',
          'Sandstone en-suite bath with backlit vanity mirror',
          'Ideal for family stays and wedding guest blocks',
        ],
        defaultViewpointId: 'lounge',
        previewImageSrc: SWEETS_ROOM_MEDIA.lounge.src,
        previewImageAlt: SWEETS_ROOM_MEDIA.lounge.alt,
      },
    ],
    viewpoints: [
      {
        id: 'overall',
        label: 'Garden Wing Room View',
        eyebrow: 'Sweets Rooms · Verified Interior Photograph',
        caption:
          'Generously proportioned garden-wing suite combining king sleeping comfort, lounge alcove, and balcony doors.',
        initialYawDeg: 0,
        initialPitchDeg: 0,
        thumbnailSrc: SWEETS_ROOM_MEDIA.interior.src,
        thumbnailAlt: SWEETS_ROOM_MEDIA.interior.alt,
        isTrue360Capture: false,
        uploadSlotNote:
          'Upload a 2:1 equirectangular panorama taken from the center of Sweets Rooms to unlock 360° room viewing.',
      },
      {
        id: 'lounge',
        label: 'Lounge & Seating Corner',
        eyebrow: 'Family Comfort · Sofa & Tea Alcove',
        caption:
          'Upholstered daybed sofa, timber armchairs, and tea table positioned beside sunlit garden glazing.',
        initialYawDeg: -45,
        initialPitchDeg: 0,
        thumbnailSrc: SWEETS_ROOM_MEDIA.lounge.src,
        thumbnailAlt: SWEETS_ROOM_MEDIA.lounge.alt,
        isTrue360Capture: false,
        uploadSlotNote:
          '2:1 lounge nook equirectangular panorama capture pending upload.',
      },
      {
        id: 'bath',
        label: 'En-Suite Bathroom',
        eyebrow: 'Sandstone & Teak Bath Sanctuary',
        caption:
          'Walk-in glass rain shower, backlit circular mirror, and warm teakwood vanity cabinetry.',
        initialYawDeg: 135,
        initialPitchDeg: 0,
        thumbnailSrc: SWEETS_ROOM_MEDIA.bath.src,
        thumbnailAlt: SWEETS_ROOM_MEDIA.bath.alt,
        isTrue360Capture: false,
        uploadSlotNote:
          '2:1 en-suite bathroom equirectangular panorama capture pending upload.',
      },
    ],
    hotspots: [
      {
        id: 'hs-sr-bed',
        label: 'King Platform Bed',
        detail:
          'Teakwood frame dressed in warm ivory and sand linens with bedside reading lamps.',
        yawDeg: 65,
        pitchDeg: -8,
      },
      {
        id: 'hs-sr-lounge',
        label: 'Family Lounge Alcove',
        detail:
          'Spacious upholstered daybed sofa and armchairs ideal for shared morning tea or relaxed family time.',
        targetViewpointId: 'lounge',
        yawDeg: -65,
        pitchDeg: -6,
      },
      {
        id: 'hs-sr-bath',
        label: 'En-Suite Sandstone Bath',
        detail:
          'Modern en-suite bath sanctuary with illuminated mirror, teak vanity, and walk-in shower.',
        targetViewpointId: 'bath',
        yawDeg: -140,
        pitchDeg: -4,
      },
    ],
    galleryPhotos: [
      {
        id: 'sr-g1',
        title: 'Garden Wing Interior',
        caption: SWEETS_ROOM_MEDIA.interior.caption,
        src: SWEETS_ROOM_MEDIA.interior.src,
        alt: SWEETS_ROOM_MEDIA.interior.alt,
      },
      {
        id: 'sr-g2',
        title: 'Sofa & Tea Lounge Corner',
        caption: SWEETS_ROOM_MEDIA.lounge.caption,
        src: SWEETS_ROOM_MEDIA.lounge.src,
        alt: SWEETS_ROOM_MEDIA.lounge.alt,
      },
      {
        id: 'sr-g3',
        title: 'En-Suite Bath Sanctuary',
        caption: SWEETS_ROOM_MEDIA.bath.caption,
        src: SWEETS_ROOM_MEDIA.bath.src,
        alt: SWEETS_ROOM_MEDIA.bath.alt,
      },
    ],
  },

  // =========================================================================
  // 03. TREE COTTAGES
  // =========================================================================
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
    bookingRoomName: 'Tree Cottages (Elevated Woodland)',
    hasVerifiedPhotos: true,
    hasTrue360Capture: false,
    tourModeBadge: 'Verified Woodland Gallery · 2:1 Equirectangular Panorama Upload-Ready',
    variants: [
      {
        id: 'woodland-daylight',
        label: 'Elevated Canopy Sanctuary',
        shortTag: 'Private Canopy Verandah',
        occupancyLabel: '2 Adults · Elevated Timber Residence',
        priceLabel: '₹5,000 onwards',
        description:
          'Sunlit golden daylight filtering through mature trees onto the timber interior and wraparound deck.',
        highlights: [
          'Elevated timber column deck above garden trails',
          'Exposed pitched timber roof rafters & grass-clad eaves',
          'Private morning tea verandah amidst tree canopies',
        ],
        defaultViewpointId: 'overview',
        previewImageSrc: TREE_COTTAGE_MEDIA.exterior.src,
        previewImageAlt: TREE_COTTAGE_MEDIA.exterior.alt,
      },
      {
        id: 'woodland-evening',
        label: 'Woodland Evening Retreat',
        shortTag: 'Warm Timber & Brass Ambience',
        occupancyLabel: '2 Adults (Extra Bedding on Request)',
        priceLabel: '₹5,000 onwards',
        description:
          'Warm brass lamp ambience highlighting exposed timber planks and quiet woodland stillness.',
        highlights: [
          'Warm timber interior with soft ambient lighting',
          'Quiet acoustic sanctuary shaded by dense foliage',
          'Direct access to resort pool and trails below',
        ],
        defaultViewpointId: 'veranda',
        previewImageSrc: TREE_COTTAGE_MEDIA.interior.src,
        previewImageAlt: TREE_COTTAGE_MEDIA.interior.alt,
      },
    ],
    viewpoints: [
      {
        id: 'overview',
        label: 'Timber Interior',
        eyebrow: 'Woodland Sanctuary · Verified Interior Photograph',
        caption:
          'Elevated timber cottage interior uniting the king sleeping sanctuary, tea seating corner, and open verandah.',
        initialYawDeg: 0,
        initialPitchDeg: 0,
        thumbnailSrc: TREE_COTTAGE_MEDIA.interior.src,
        thumbnailAlt: TREE_COTTAGE_MEDIA.interior.alt,
        isTrue360Capture: false,
        uploadSlotNote:
          '2:1 equirectangular Tree Cottage interior capture pending upload for full 360° viewing.',
      },
      {
        id: 'veranda',
        label: 'Elevated Canopy Verandah',
        eyebrow: 'Private Canopy Deck · Outdoor Seating',
        caption:
          'Elevated wooden verandah suspended above mature trees and serene woodland paths.',
        initialYawDeg: -30,
        initialPitchDeg: 0,
        thumbnailSrc: TREE_COTTAGE_MEDIA.veranda.src,
        thumbnailAlt: TREE_COTTAGE_MEDIA.veranda.alt,
        isTrue360Capture: false,
        uploadSlotNote:
          '2:1 canopy verandah panorama capture pending upload.',
      },
      {
        id: 'exterior',
        label: 'Woodland Exterior',
        eyebrow: 'Elevated Structure · Mature Trees',
        caption:
          'Timber-crafted cottage raised amidst Dhanbad’s tranquil woodland foliage.',
        initialYawDeg: 20,
        initialPitchDeg: 0,
        thumbnailSrc: TREE_COTTAGE_MEDIA.exterior.src,
        thumbnailAlt: TREE_COTTAGE_MEDIA.exterior.alt,
        isTrue360Capture: false,
        uploadSlotNote:
          '2:1 exterior woodland panorama capture pending upload.',
      },
    ],
    hotspots: [
      {
        id: 'hs-tc-bed',
        label: 'King Timber Bed',
        detail:
          'Natural wood headboard and platform bed dressed in warm ivory linens beside sunlit windows.',
        yawDeg: 58,
        pitchDeg: -6,
      },
      {
        id: 'hs-tc-rafters',
        label: 'Timber Truss & Thatch',
        detail:
          'Grass-clad pitched roof construction and exposed wooden rafters offering cool natural insulation.',
        yawDeg: 0,
        pitchDeg: 55,
      },
      {
        id: 'hs-tc-veranda',
        label: 'Canopy Verandah Deck',
        detail:
          'Private elevated timber verandah overlooking landscaped pathways and resort greenery below.',
        targetViewpointId: 'veranda',
        yawDeg: 4,
        pitchDeg: -4,
      },
    ],
    galleryPhotos: [
      {
        id: 'tc-g1',
        title: 'Natural Timber Interior',
        caption: TREE_COTTAGE_MEDIA.interior.caption,
        src: TREE_COTTAGE_MEDIA.interior.src,
        alt: TREE_COTTAGE_MEDIA.interior.alt,
      },
      {
        id: 'tc-g2',
        title: 'Elevated Canopy Verandah',
        caption: TREE_COTTAGE_MEDIA.veranda.caption,
        src: TREE_COTTAGE_MEDIA.veranda.src,
        alt: TREE_COTTAGE_MEDIA.veranda.alt,
      },
      {
        id: 'tc-g3',
        title: 'Elevated Woodland Exterior',
        caption: TREE_COTTAGE_MEDIA.exterior.caption,
        src: TREE_COTTAGE_MEDIA.exterior.src,
        alt: TREE_COTTAGE_MEDIA.exterior.alt,
      },
    ],
  },

  // =========================================================================
  // 04. GOL BUILDING (WITH STRICT DIP POOL VS STANDARD ISOLATION)
  // =========================================================================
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
    bookingRoomName: 'Gol Building',
    hasVerifiedPhotos: true,
    hasTrue360Capture: false,
    tourModeBadge: 'Verified Shell & Dip-Pool Gallery · 2:1 Panorama Upload-Ready',
    variants: [
      {
        id: 'gb-dip-pool',
        label: 'Shell Villa with Private Dip Pool',
        shortTag: 'Private Dip Pool Included',
        hasDipPool: true,
        priceLabel: '₹4,500 onwards',
        occupancyLabel: '2–3 Guests · Select Private Dip Pool Suite',
        description:
          'Rounded thermal-shell cottage opening directly onto a private stone-rimmed plunge splash pool and shaded courtyard sit-out.',
        highlights: [
          'Private plunge splash pool on stone courtyard',
          'Curved thermal-shell cooling dome interior',
          'Shaded teak poolside sit-out & main pool access',
        ],
        defaultViewpointId: 'dip-pool',
        previewImageSrc: GOL_BUILDING_MEDIA.dipPool.src,
        previewImageAlt: GOL_BUILDING_MEDIA.dipPool.alt,
      },
      {
        id: 'gb-standard',
        label: 'Standard Curved Thermal-Shell Suite',
        shortTag: 'Stone Sit-Out (No Private Dip Pool)',
        hasDipPool: false,
        priceLabel: '₹4,500 onwards',
        occupancyLabel: '2–3 Guests · Main Swimming Pool Access',
        description:
          'Signature igloo-inspired domed residence opening onto a palm-shaded stone terrace with full access to the resort’s main pool.',
        highlights: [
          'Natural passive cooling domed architecture',
          'Private stone-paved palm sit-out (no private plunge pool)',
          'Complimentary access to main resort swimming pool',
        ],
        defaultViewpointId: 'main-room',
        previewImageSrc: GOL_BUILDING_MEDIA.interior.src,
        previewImageAlt: GOL_BUILDING_MEDIA.interior.alt,
      },
    ],
    viewpoints: [
      {
        id: 'dip-pool',
        label: 'Private Splash Dip Pool',
        eyebrow: 'Select Dip Pool Units · Courtyard Terrace',
        caption:
          'Private stone-rimmed plunge splash pool courtyard exclusive to Select Dip Pool Gol Building suites.',
        initialYawDeg: 0,
        initialPitchDeg: -5,
        thumbnailSrc: GOL_BUILDING_MEDIA.dipPool.src,
        thumbnailAlt: GOL_BUILDING_MEDIA.dipPool.alt,
        isTrue360Capture: false,
        dipPoolOnly: true,
        uploadSlotNote:
          '2:1 equirectangular capture of the Gol Dip Pool courtyard pending upload.',
      },
      {
        id: 'main-room',
        label: 'Thermal-Shell Interior',
        eyebrow: 'Gol Building · Domed Suite Interior',
        caption:
          'Smooth domed whitewashed shell walls engineered for natural passive cooling and acoustic serenity.',
        initialYawDeg: 0,
        initialPitchDeg: 5,
        thumbnailSrc: GOL_BUILDING_MEDIA.interior.src,
        thumbnailAlt: GOL_BUILDING_MEDIA.interior.alt,
        isTrue360Capture: false,
        uploadSlotNote:
          '2:1 equirectangular capture inside the Gol Building domed suite pending upload.',
      },
      {
        id: 'exterior',
        label: 'Shell Exterior & Sit-Out',
        eyebrow: 'Gol Building · Igloo-Inspired Form',
        caption:
          'Iconic curved shell exterior and palm-bordered stone courtyard at Sambodhi Retreat.',
        initialYawDeg: 15,
        initialPitchDeg: 0,
        thumbnailSrc: GOL_BUILDING_MEDIA.exterior.src,
        thumbnailAlt: GOL_BUILDING_MEDIA.exterior.alt,
        isTrue360Capture: false,
        uploadSlotNote:
          '2:1 exterior shell courtyard equirectangular capture pending upload.',
      },
    ],
    hotspots: [
      {
        id: 'hs-gol-bed',
        label: 'Vaulted Sleeping Alcove',
        detail:
          'King platform bed tucked beneath the cool curving plaster dome wall with warm brass reading lamps.',
        targetViewpointId: 'main-room',
        yawDeg: -68,
        pitchDeg: -6,
      },
      {
        id: 'hs-gol-dome',
        label: 'Thermal Shell Dome',
        detail:
          'Curved shell geometry engineered to keep interiors cooler than the outdoors with acoustic calm.',
        yawDeg: 0,
        pitchDeg: 62,
      },
      {
        id: 'hs-gol-pool',
        label: 'Private Splash Dip Pool',
        detail:
          'Private plunge splash pool set into the stone courtyard—included exclusively in Select Dip Pool units.',
        targetViewpointId: 'dip-pool',
        yawDeg: 5,
        pitchDeg: -16,
        dipPoolOnly: true,
      },
    ],
    galleryPhotos: [
      {
        id: 'gb-g-pool',
        title: 'Select Private Splash Dip Pool',
        caption: GOL_BUILDING_MEDIA.dipPool.caption,
        src: GOL_BUILDING_MEDIA.dipPool.src,
        alt: GOL_BUILDING_MEDIA.dipPool.alt,
        variantIds: ['gb-dip-pool'],
      },
      {
        id: 'gb-g-int',
        title: 'Thermal-Shell Suite Interior',
        caption: GOL_BUILDING_MEDIA.interior.caption,
        src: GOL_BUILDING_MEDIA.interior.src,
        alt: GOL_BUILDING_MEDIA.interior.alt,
        variantIds: ['gb-dip-pool', 'gb-standard'],
      },
      {
        id: 'gb-g-ext',
        title: 'Curved Shell Exterior',
        caption: GOL_BUILDING_MEDIA.exterior.caption,
        src: GOL_BUILDING_MEDIA.exterior.src,
        alt: GOL_BUILDING_MEDIA.exterior.alt,
        variantIds: ['gb-dip-pool', 'gb-standard'],
      },
    ],
  },

  // =========================================================================
  // 05. BUDDHA HEIGHTS (HONEST UPLOAD-READY WING SLOT)
  // =========================================================================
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
    bookingRoomName: 'Buddha Heights',
    hasVerifiedPhotos: false,
    hasTrue360Capture: false,
    tourModeBadge: 'Verified Wing Specifications · Room Photos & 2:1 Panorama Pending Upload',
    variants: [
      {
        id: 'bh-daylight',
        label: 'Contemporary Wing · Suite Overview',
        shortTag: 'Suite Configuration on Enquiry',
        occupancyLabel: 'Enquire for suite configuration',
        priceLabel: 'Price on request',
        description:
          'Modern Indian architectural wing overlooking resort greens with spacious rooms, workspace, and proximity to the Conference Hall.',
        highlights: [
          'Generous contemporary interiors overlooking resort greens',
          'Dedicated workspace and relaxed lounge seating',
          'Priority coordination for corporate retreats & VIP stays',
        ],
        defaultViewpointId: 'bh-interior-slot',
        previewImageAlt: 'Buddha Heights dedicated interior photography pending upload',
      },
      {
        id: 'bh-evening',
        label: 'Executive & Conference Wing',
        shortTag: 'Conference Hall Proximity',
        occupancyLabel: 'Enquire for suite configuration',
        priceLabel: 'Price on request',
        description:
          'Ideal for leadership stays, corporate events, and destination wedding families requesting direct wing block allocations.',
        highlights: [
          'Direct proximity to soundproof Conference Hall & banquet grounds',
          'Concierge & travel desk support with high-speed Wi-Fi',
          'Complimentary swimming pool access',
        ],
        defaultViewpointId: 'bh-lawns',
        previewImageAlt: 'Buddha Heights dedicated interior photography pending upload',
      },
    ],
    viewpoints: [
      {
        id: 'bh-interior-slot',
        label: 'Wing Suite (Upload-Ready)',
        eyebrow: 'Buddha Heights · Dedicated Interior Photography Slot',
        caption:
          'Verified Buddha Heights interior photographs and 2:1 equirectangular room panoramas have not yet been uploaded — other cottage rooms are never substituted.',
        initialYawDeg: 0,
        initialPitchDeg: 0,
        thumbnailAlt: 'Buddha Heights verified suite photo pending upload',
        isTrue360Capture: false,
        uploadSlotNote:
          'Upload genuine Buddha Heights suite photographs or a 2:1 equirectangular panorama directly in the viewer slot to preview it live.',
      },
      {
        id: 'bh-lawns',
        label: 'Adjacent Celebration Lawns',
        eyebrow: 'Buddha Heights · Resort Surroundings',
        caption:
          'Sambodhi Retreat’s manicured lawns and conference pavilion adjacent to Buddha Heights.',
        initialYawDeg: 0,
        initialPitchDeg: 0,
        thumbnailSrc: MEDIA_REGISTRY.grandLawnEvents.src,
        thumbnailAlt: MEDIA_REGISTRY.grandLawnEvents.alt,
        isTrue360Capture: false,
        uploadSlotNote:
          'This photograph depicts adjacent resort event lawns only — a dedicated 2:1 Buddha Heights balcony panorama can be uploaded here.',
      },
    ],
    hotspots: [],
    galleryPhotos: [
      {
        id: 'bh-g1-slot',
        title: 'Buddha Heights Interior · Upload-Ready Frame',
        caption:
          'Dedicated Buddha Heights interior photographs have not yet been supplied — photos from other categories are intentionally not substituted.',
        alt: 'Upload-ready slot for Buddha Heights interior photography',
        isUploadReady: true,
      },
      {
        id: 'bh-g2-grounds',
        title: 'Adjacent Resort Lawns & Event Grounds',
        caption: MEDIA_REGISTRY.grandLawnEvents.caption,
        src: MEDIA_REGISTRY.grandLawnEvents.src,
        alt: MEDIA_REGISTRY.grandLawnEvents.alt,
      },
    ],
  },
];

export function getUniversalTourCategory(slug: string): UniversalTourCategory {
  return (
    UNIVERSAL_TOUR_CATEGORIES.find((cat) => cat.slug === slug) ??
    UNIVERSAL_TOUR_CATEGORIES[0]
  );
}

// Slim exports for bespoke individual category pages (zero 3D / Three.js imports)
export const SUITE_VARIANTS = getUniversalTourCategory('honeymoon-cottage').variants;
export const SUITE_VIEWPOINTS = getUniversalTourCategory('honeymoon-cottage').viewpoints;

export const SWEETS_VARIANTS = getUniversalTourCategory('sweets-rooms').variants;
export const SWEETS_VIEWPOINTS = getUniversalTourCategory('sweets-rooms').viewpoints;

export const TREE_COTTAGE_VARIANTS = getUniversalTourCategory('tree-cottages').variants;
export const TREE_COTTAGE_VIEWPOINTS = getUniversalTourCategory('tree-cottages').viewpoints;

export const GOL_VARIANTS = getUniversalTourCategory('gol-building').variants;
export const GOL_VIEWPOINTS = getUniversalTourCategory('gol-building').viewpoints;
