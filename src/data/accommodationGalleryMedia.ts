export type VerifiedAccommodationCategory =
  | 'All'
  | 'Honeymoon Cottage'
  | 'Sweets Rooms'
  | 'Tree Cottages'
  | 'Gol Building'
  | 'Buddha Heights'
  | 'Accommodation Gallery';

export type AccommodationPlateKind = 'photo' | 'monograph-study';

export interface AccommodationGalleryPlate {
  id: string;
  plateNumber: string;
  assetSlot: string;
  kind: AccommodationPlateKind;
  category: Exclude<VerifiedAccommodationCategory, 'All'>;
  categoryLabel: string;
  title: string;
  caption: string;
  detailNote: string;
  layoutClass: string;
  aspectClass: string;
  // Photo plate fields (absent on typographic monograph study plates)
  src?: string;
  alt?: string;
  naturalWidth?: number;
  naturalHeight?: number;
  // Typographic monograph study fields for awaiting property photography slots
  materialPalette?: Array<{ name: string; hex: string }>;
  elevationMotif?: 'corridor' | 'suite-plan' | 'golden-gable' | 'buddha-wing';
}

export const ACCOMMODATION_GALLERY_HERO = {
  src: '/src/assets/images/tree_cottage_interior_1797176778211.jpg',
  alt: 'Warm timber cottage bedroom interior opening straight onto lush green woodland canopy and private wooden balcony',
  naturalWidth: 1376,
  naturalHeight: 768,
};

/**
 * Verified website accommodation categories paired with a neutral
 * 'Accommodation Gallery' label for concept imagery not tied to a verified room.
 */
export const ACCOMMODATION_FILTER_CATEGORIES: VerifiedAccommodationCategory[] = [
  'All',
  'Honeymoon Cottage',
  'Sweets Rooms',
  'Tree Cottages',
  'Gol Building',
  'Buddha Heights',
  'Accommodation Gallery',
];

/**
 * 15 distinct plates for /gallery/accommodation:
 * - 11 unique, zero-duplicate photographic visual concept assets (ZERO overlap with /gallery/resort)
 * - 4 intentional architectural monograph study plates marking upcoming on-property photo slots
 *   so no image is ever duplicated, stretched, or misattributed.
 */
export const ACCOMMODATION_GALLERY_PLATES: AccommodationGalleryPlate[] = [
  {
    id: 'ag-01',
    plateNumber: '01',
    assetSlot: 'ACCOMM_BEDROOM_CANOPY_VIEW',
    kind: 'photo',
    category: 'Tree Cottages',
    categoryLabel: 'Accommodation Gallery · Concept Study',
    title: 'Timber Bedroom & Canopy Veranda',
    caption:
      'Gabled wooden ceiling beams, warm bedside lamps, and sliding glass framing shaded woodland greenery.',
    detailNote: 'Temporary interior concept · Replace with verified room photography',
    src: '/src/assets/images/tree_cottage_interior_1797176778211.jpg',
    alt: 'Luxury timber cottage bedroom with pitched roof beams, cane lounge chairs, warm lamps, and wide sliding doors opening onto trees',
    naturalWidth: 1376,
    naturalHeight: 768,
    aspectClass: 'aspect-[16/9]',
    layoutClass: 'lg:col-span-8',
  },
  {
    id: 'ag-02',
    plateNumber: '02',
    assetSlot: 'ACCOMM_WINDOW_SEATING_ALCOVE',
    kind: 'photo',
    category: 'Accommodation Gallery',
    categoryLabel: 'Accommodation Gallery',
    title: 'Window-Side Reading Daybed',
    caption:
      'Sheer linen drapery framing a cushioned teakwood alcove perched opposite dense palm foliage.',
    detailNote: 'Neutral interior concept · Natural light study',
    src: '/src/assets/images/accomm_gal_window_seating_view_1797933908702.jpg',
    alt: 'Vertical interior view of a cushioned window-side daybed with linen bolsters overlooking lush green palm fronds',
    naturalWidth: 896,
    naturalHeight: 1200,
    aspectClass: 'aspect-[3/4]',
    layoutClass: 'lg:col-span-4 lg:row-span-2',
  },
  {
    id: 'ag-03',
    plateNumber: '03',
    assetSlot: 'ACCOMM_BED_STYLING_LINEN',
    kind: 'photo',
    category: 'Accommodation Gallery',
    categoryLabel: 'Accommodation Gallery',
    title: 'Layered Linen & Bed Styling',
    caption:
      'Warm ivory sheets, woven olive throws, and stitched pillow textures bathed in quiet morning window light.',
    detailNote: 'Neutral interior concept · Textile detail study',
    src: '/src/assets/images/accomm_gal_bed_styling_detail_1797933910398.jpg',
    alt: 'Close interior view of layered ivory linen bedding, muted olive woven throw, plump pillows, and dark-framed green garden window',
    naturalWidth: 1200,
    naturalHeight: 896,
    aspectClass: 'aspect-[4/3]',
    layoutClass: 'lg:col-span-4',
  },
  {
    id: 'ag-04',
    plateNumber: '04',
    assetSlot: 'ACCOMM_BATHROOM_FINISHES',
    kind: 'photo',
    category: 'Sweets Rooms',
    categoryLabel: 'Accommodation Gallery · Concept Study',
    title: 'Stone Vanity & Bath Interior',
    caption:
      'Backlit circular mirror, warm limestone wall cladding, teak cabinetry, and sunlit garden window views.',
    detailNote: 'Temporary bath concept · Confirm exact finishes with reservations desk',
    src: '/src/assets/images/sweets_rooms_bath_1797176606330.jpg',
    alt: 'Refined resort bathroom interior featuring double stone vessel basins, circular backlit mirror, timber vanity, glass shower, and tropical window view',
    naturalWidth: 1200,
    naturalHeight: 896,
    aspectClass: 'aspect-[4/3]',
    layoutClass: 'lg:col-span-4',
  },
  {
    id: 'ag-05',
    plateNumber: '05',
    assetSlot: 'ACCOMM_BEDSIDE_LIGHTING',
    kind: 'photo',
    category: 'Accommodation Gallery',
    categoryLabel: 'Accommodation Gallery',
    title: 'Bedside Glow & Plaster Texture',
    caption:
      'Warm brushed brass and linen reading lamp casting soft evening shadows across hand-troweled lime plaster.',
    detailNote: 'Neutral interior concept · Ambient lighting study',
    src: '/src/assets/images/accomm_gal_bedside_lighting_1797933909113.jpg',
    alt: 'Vertical moody bedside detail with a glowing brass and linen lamp, textured lime plaster wall, ceramic carafe, and crisp white bedding',
    naturalWidth: 896,
    naturalHeight: 1200,
    aspectClass: 'aspect-[3/4]',
    layoutClass: 'lg:col-span-4',
  },
  {
    id: 'ag-06',
    plateNumber: '06',
    assetSlot: 'ACCOMM_WOOD_JOINERY_DETAIL',
    kind: 'photo',
    category: 'Accommodation Gallery',
    categoryLabel: 'Accommodation Gallery',
    title: 'Fluted Timber & Brass Joinery',
    caption:
      'Tactile dovetailed walnut cabinetry, honed travertine shelf, and brushed champagne brass hardware catching late light.',
    detailNote: 'Neutral interior concept · Architectural material study',
    src: '/src/assets/images/accomm_gal_wood_furniture_detail_1797933910708.jpg',
    alt: 'Architectural closeup of handcrafted dark walnut dovetail drawer, fluted timber wall paneling, travertine ledge, and brass wall sconce',
    naturalWidth: 1200,
    naturalHeight: 896,
    aspectClass: 'aspect-[4/3]',
    layoutClass: 'lg:col-span-8',
  },
  {
    id: 'ag-07',
    plateNumber: '07',
    assetSlot: 'ACCOMM_TREE_COTTAGE_EXTERIOR',
    kind: 'photo',
    category: 'Tree Cottages',
    categoryLabel: 'Tree Cottages · Illustrative Concept',
    title: 'Elevated Woodland Exterior',
    caption:
      'Timber-crafted sanctuary nestled amid mature foliage with sheltered veranda views across the resort canopy.',
    detailNote: 'Illustrative concept visual · Replace with actual property exterior',
    src: '/src/assets/images/dhanbad_tree_cottage_1797081512579.jpg',
    alt: 'Elevated timber Tree Cottage surrounded by lush green foliage with a private veranda deck',
    naturalWidth: 1200,
    naturalHeight: 896,
    aspectClass: 'aspect-[4/3]',
    layoutClass: 'lg:col-span-6',
  },
  {
    id: 'ag-08',
    plateNumber: '08',
    assetSlot: 'ACCOMM_HONEYMOON_INTERIOR',
    kind: 'photo',
    category: 'Honeymoon Cottage',
    categoryLabel: 'Honeymoon Cottage · Illustrative Concept',
    title: 'Pinewood-Panelled Suite',
    caption:
      'Intimate pitched-roof geometry lined in warm pinewood with calm garden-facing privacy and soft natural light.',
    detailNote: 'Illustrative concept visual · Replace with actual property interior',
    src: '/src/assets/images/honeymoon_cottage_suite_1797081513873.jpg',
    alt: 'Warm pinewood-panelled Honeymoon Cottage interior with steep pitched roof and serene garden veranda',
    naturalWidth: 1200,
    naturalHeight: 896,
    aspectClass: 'aspect-[4/3]',
    layoutClass: 'lg:col-span-6',
  },
  {
    id: 'ag-09',
    plateNumber: '09',
    assetSlot: 'ACCOMM_CORRIDOR_THRESHOLD',
    kind: 'photo',
    category: 'Accommodation Gallery',
    categoryLabel: 'Accommodation Gallery',
    title: 'Private Entrance & Timber Corridor',
    caption:
      'Honed limestone floors, fluted teak door panels, and soft vertical brass grazing light framing quiet guest privacy.',
    detailNote: 'Neutral interior concept · Arrival threshold study',
    src: '/src/assets/images/accomm_gal_corridor_entrance_1797933910537.jpg',
    alt: 'Calm luxury resort corridor lined with dark timber paneling, limestone flooring, recessed warm brass door lighting, and potted fern',
    naturalWidth: 1200,
    naturalHeight: 896,
    aspectClass: 'aspect-[4/3]',
    layoutClass: 'lg:col-span-5',
  },
  {
    id: 'ag-10',
    plateNumber: '10',
    assetSlot: 'ACCOMM_GOL_EXTERIOR_CONCEPT',
    kind: 'photo',
    category: 'Gol Building',
    categoryLabel: 'Gol Building · Illustrative Concept',
    title: 'Curved Shell Cottage Architecture',
    caption:
      'Signature domed exterior designed for passive thermal comfort alongside stone seating and select plunge pool terraces.',
    detailNote: 'Illustrative concept visual · Confirm unit amenities directly',
    src: '/src/assets/images/gol_igloo_pool_cottage_1797081513105.jpg',
    alt: 'Domed shell-style Gol Building cottage architecture with stone terrace and tropical greenery',
    naturalWidth: 1200,
    naturalHeight: 896,
    aspectClass: 'aspect-[4/3]',
    layoutClass: 'lg:col-span-7',
  },
  {
    id: 'ag-11',
    plateNumber: '11',
    assetSlot: 'ACCOMM_NIGHT_RETREAT_GLOW',
    kind: 'photo',
    category: 'Accommodation Gallery',
    categoryLabel: 'Accommodation Gallery',
    title: 'Nocturnal Cottage Atmosphere',
    caption:
      'Warm golden interiors glowing softly through full-height glass veranda doors onto stone terrace steps beneath evening skies.',
    detailNote: 'Neutral twilight concept · Replace with verified evening shoot',
    src: '/src/assets/images/accomm_gal_night_cottage_glow_1797933910624.jpg',
    alt: 'Secluded timber cottage glowing warmly at night with glass veranda doors opening onto stone steps and pathway lanterns',
    naturalWidth: 1376,
    naturalHeight: 768,
    aspectClass: 'aspect-[16/9]',
    layoutClass: 'lg:col-span-12',
  },
  {
    id: 'ag-12',
    plateNumber: '12',
    assetSlot: 'ACCOMM_BUDDHA_HEIGHTS_INTERIOR',
    kind: 'monograph-study',
    category: 'Buddha Heights',
    categoryLabel: 'Buddha Heights · Monograph Study',
    title: 'Contemporary Suite Layout Study',
    caption:
      'Architectural study plate reserved for verified Buddha Heights suite photography — highlighting quiet indoor-outdoor proportion and calm neutral tones.',
    detailNote: 'Awaiting verified on-property shoot · Replaceable slot',
    aspectClass: 'aspect-[4/3]',
    layoutClass: 'lg:col-span-6',
    elevationMotif: 'buddha-wing',
    materialPalette: [
      { name: 'Warm Ivory', hex: '#F5F1E8' },
      { name: 'Natural Olive', hex: '#344536' },
      { name: 'Champagne Gold', hex: '#C6A66A' },
    ],
  },
  {
    id: 'ag-13',
    plateNumber: '13',
    assetSlot: 'ACCOMM_SWEETS_ROOMS_LIVING',
    kind: 'monograph-study',
    category: 'Sweets Rooms',
    categoryLabel: 'Sweets Rooms · Monograph Study',
    title: 'Family Living & Seating Study',
    caption:
      'Editorial placeholder reserved for verified Sweets Rooms seating and layout imagery once photographed on-property.',
    detailNote: 'Awaiting verified on-property shoot · Replaceable slot',
    aspectClass: 'aspect-[4/3]',
    layoutClass: 'lg:col-span-6',
    elevationMotif: 'suite-plan',
    materialPalette: [
      { name: 'Soft Sand', hex: '#D9D0BD' },
      { name: 'Deep Forest', hex: '#172B22' },
      { name: 'Charcoal', hex: '#292A25' },
    ],
  },
  {
    id: 'ag-14',
    plateNumber: '14',
    assetSlot: 'ACCOMM_GOLDEN_HOUR_FACADE',
    kind: 'monograph-study',
    category: 'Accommodation Gallery',
    categoryLabel: 'Accommodation Gallery · Study Plate',
    title: 'Golden Hour Cottage Exterior Study',
    caption:
      'Reserved plate for late-afternoon exterior photography documenting natural roof geometry, shade overhangs, and garden transitions.',
    detailNote: 'Awaiting verified on-property shoot · Replaceable slot',
    aspectClass: 'aspect-[4/3]',
    layoutClass: 'lg:col-span-6',
    elevationMotif: 'golden-gable',
    materialPalette: [
      { name: 'Champagne Gold', hex: '#C6A66A' },
      { name: 'Natural Olive', hex: '#344536' },
      { name: 'Warm Ivory', hex: '#F5F1E8' },
    ],
  },
  {
    id: 'ag-15',
    plateNumber: '15',
    assetSlot: 'ACCOMM_ALT_BEDROOM_PERSPECTIVE',
    kind: 'monograph-study',
    category: 'Honeymoon Cottage',
    categoryLabel: 'Honeymoon Cottage · Monograph Study',
    title: 'Alternate Bedroom Perspective Study',
    caption:
      'Reserved plate for an opposing-angle bedroom photograph highlighting natural window orientation and suite circulation.',
    detailNote: 'Awaiting verified on-property shoot · Replaceable slot',
    aspectClass: 'aspect-[4/3]',
    layoutClass: 'lg:col-span-6',
    elevationMotif: 'corridor',
    materialPalette: [
      { name: 'Deep Forest', hex: '#172B22' },
      { name: 'Warm Sand', hex: '#D9D0BD' },
      { name: 'Champagne Gold', hex: '#C6A66A' },
    ],
  },
];
