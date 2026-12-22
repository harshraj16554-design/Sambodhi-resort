export type EventGalleryCategory =
  | 'Weddings'
  | 'Celebrations'
  | 'Corporate Events'
  | 'Private Gatherings';

export type EventGalleryFilter = 'All' | EventGalleryCategory;

export type EventStudyMotif =
  | 'lawn-plan'
  | 'banquet-grid'
  | 'anniversary-arch'
  | 'courtyard-lights'
  | 'seminar-hall'
  | 'private-salon'
  | 'entrance-portal'
  | 'twilight-canopy'
  | 'aerial-site-plan';

export interface EventPaletteSwatch {
  name: string;
  hex: string;
}

export interface EventGalleryPlate {
  id: string;
  plateNumber: string;
  kind: 'photo' | 'study-plate';
  category: EventGalleryCategory;
  title: string;
  caption: string;
  detailNote: string;
  assetSlot: string;
  src?: string;
  alt?: string;
  naturalWidth?: number;
  naturalHeight?: number;
  orientation: 'wide' | 'landscape' | 'portrait';
  layoutClass: string;
  aspectClass: string;
  motif?: EventStudyMotif;
  lightingNote?: string;
  swatches?: EventPaletteSwatch[];
}

export const EVENTS_GALLERY_HERO = {
  src: '/src/assets/images/events_gal_hero_twilight_lawn_1797945642196.jpg',
  alt: 'Cinematic evening celebration across a manicured resort lawn draped with champagne-gold fairy lights and candlelit round tables beneath mature trees',
  naturalWidth: 1376,
  naturalHeight: 768,
  note: 'Creative Event Concept · Twilight Lawn Celebration',
};

export const EVENTS_CINEMATIC_MOMENT = {
  src: '/src/assets/images/events_gal_reception_stage_1797945646379.jpg',
  alt: 'Grand evening reception stage framed by tall trees, curved ivory floral backdrop, chandeliers, and warm champagne-gold uplighting',
  naturalWidth: 1376,
  naturalHeight: 768,
};

export const EVENTS_FILTER_OPTIONS: EventGalleryFilter[] = [
  'All',
  'Weddings',
  'Celebrations',
  'Corporate Events',
  'Private Gatherings',
];

/**
 * 15 distinct plates exclusive to /gallery/events.
 * - Plates 01–06 are newly generated creative photography placeholders with zero overlap
 *   against /gallery/resort, /gallery/accommodation, /gallery/dining, or /events/*.
 * - Plates 07–15 are intentional event production monograph study plates reserving
 *   dedicated slots for verified on-property Sambodhi Retreat event photography.
 * None of these images represent actual past Sambodhi Retreat events.
 */
export const EVENTS_GALLERY_PLATES: EventGalleryPlate[] = [
  // =========================================================================
  // SIX EXCLUSIVE EVENT PHOTOGRAPHS (Plates 01–06)
  // =========================================================================
  {
    id: 'ev-03',
    plateNumber: '01',
    kind: 'photo',
    category: 'Weddings',
    title: 'Illuminated Twilight Lawn',
    caption:
      'Canopy strands of warm fairy lights arching across manicured lawns, brass hurricane lanterns, and an open-air glowing pavilion at blue hour.',
    detailNote: 'Replaceable Creative Concept · Evening Lawn',
    assetSlot: 'events-gallery-01-twilight-lawn',
    src: '/src/assets/images/events_gal_hero_twilight_lawn_1797945642196.jpg',
    alt: 'Wide twilight celebration across a resort lawn under draped champagne-gold string lights, candlelit ivory banquet tables, and a softly lit timber pavilion',
    naturalWidth: 1376,
    naturalHeight: 768,
    orientation: 'wide',
    layoutClass: 'lg:col-span-12',
    aspectClass: 'aspect-[16/9] lg:aspect-[21/9]',
  },
  {
    id: 'ev-01',
    plateNumber: '02',
    kind: 'photo',
    category: 'Weddings',
    title: 'Floral Canopy Mandap',
    caption:
      'Carved timber pillars draped in flowing ivory silk with cascading cream and muted-rose blooms beside a petal-lined dusk aisle.',
    detailNote: 'Replaceable Creative Concept · Wedding Mandap',
    assetSlot: 'events-gallery-02-wedding-mandap',
    src: '/src/assets/images/events_gal_wedding_mandap_1797945645181.jpg',
    alt: 'Vertical photograph of a contemporary outdoor Indian wedding mandap on green lawn at dusk with carved wooden pillars, ivory drapes, cream and dusty-rose florals, and brass diya lamps',
    naturalWidth: 896,
    naturalHeight: 1200,
    orientation: 'portrait',
    layoutClass: 'lg:col-span-5',
    aspectClass: 'aspect-[3/4]',
  },
  {
    id: 'ev-02',
    plateNumber: '03',
    kind: 'photo',
    category: 'Weddings',
    title: 'Grand Reception Stage',
    caption:
      'Sculptural ivory floral backdrop, suspended brass chandeliers, and warm champagne uplighting set within a dark timber frame under night skies.',
    detailNote: 'Replaceable Creative Concept · Reception Stage',
    assetSlot: 'events-gallery-03-reception-stage',
    src: '/src/assets/images/events_gal_reception_stage_1797945646379.jpg',
    alt: 'Grand outdoor evening reception stage framed by tall green trees under twilight sky with sculptural ivory plaster waves, muted blush flowers, and three chandeliers',
    naturalWidth: 1376,
    naturalHeight: 768,
    orientation: 'wide',
    layoutClass: 'lg:col-span-7 lg:mt-16',
    aspectClass: 'aspect-[16/9]',
  },
  {
    id: 'ev-04',
    plateNumber: '04',
    kind: 'photo',
    category: 'Celebrations',
    title: 'Milestone Family Courtyard',
    caption:
      'Generations gathered along a long natural teak table beneath warm Edison bulbs, sharing evening toasts amidst garden foliage.',
    detailNote: 'Replaceable Creative Concept · Family Gathering',
    assetSlot: 'events-gallery-04-family-celebration',
    src: '/src/assets/images/events_gal_family_celebration_1797945648094.jpg',
    alt: 'Multi-generational Indian family seated at a long teak courtyard table under glowing string lights surrounded by lush green garden trees, raising glasses in celebration',
    naturalWidth: 1200,
    naturalHeight: 896,
    orientation: 'landscape',
    layoutClass: 'lg:col-span-7',
    aspectClass: 'aspect-[4/3]',
  },
  {
    id: 'ev-05',
    plateNumber: '05',
    kind: 'photo',
    category: 'Private Gatherings',
    title: 'Candlelit Banquet Table Detail',
    caption:
      'Pleated ivory linen, gold-rimmed stoneware, cut-crystal glassware, muted-rose florals, and glass taper candles glowing against twilight bokeh.',
    detailNote: 'Replaceable Creative Concept · Banquet Styling',
    assetSlot: 'events-gallery-05-banquet-detail',
    src: '/src/assets/images/events_gal_banquet_table_detail_1797945644764.jpg',
    alt: 'Vertical close-up of a luxury evening banquet table with ivory linen, stoneware plates, brushed gold cutlery, crystal glasses, white and blush roses, and cylinder candles',
    naturalWidth: 896,
    naturalHeight: 1200,
    orientation: 'portrait',
    layoutClass: 'lg:col-span-5 lg:mt-12',
    aspectClass: 'aspect-[3/4]',
  },
  {
    id: 'ev-06',
    plateNumber: '06',
    kind: 'photo',
    category: 'Corporate Events',
    title: 'Executive Conference Hall',
    caption:
      'Acoustic timber-slat architecture, champagne-gold recessed cove lighting, and symmetrical seminar seating facing a streamlined stage lectern.',
    detailNote: 'Replaceable Creative Concept · Conference Setup',
    assetSlot: 'events-gallery-06-corporate-conference',
    src: '/src/assets/images/events_gal_corporate_conference_1797945649156.jpg',
    alt: 'Wide architectural view of a modern soundproof resort conference hall featuring acoustic dark timber slats, recessed warm lighting, olive-charcoal seating, and walnut stage lectern',
    naturalWidth: 1376,
    naturalHeight: 768,
    orientation: 'wide',
    layoutClass: 'lg:col-span-12',
    aspectClass: 'aspect-[16/9] lg:aspect-[21/9]',
  },

  // =========================================================================
  // NINE PRODUCTION MONOGRAPH STUDY PLATES (Plates 07–15)
  // =========================================================================
  {
    id: 'ev-07',
    plateNumber: '07',
    kind: 'study-plate',
    category: 'Weddings',
    title: 'Decorated Outdoor Wedding Lawn',
    caption:
      'Spatial plan mapping central ceremony lawn, perimeter walkway lighting, and shaded seating pockets for day-to-dusk wedding hospitality.',
    detailNote: 'Event Monograph Study · Replace With Verified Photo',
    assetSlot: 'events-gallery-07-wedding-lawn',
    orientation: 'landscape',
    layoutClass: 'lg:col-span-6',
    aspectClass: 'aspect-[4/3]',
    motif: 'lawn-plan',
    lightingNote: 'Golden Hour to Blue Hour Canopy Wash',
    swatches: [
      { name: 'Lawn', hex: '#172B22' },
      { name: 'Ivory', hex: '#F5F1E8' },
      { name: 'Gold', hex: '#C6A66A' },
    ],
  },
  {
    id: 'ev-08',
    plateNumber: '08',
    kind: 'study-plate',
    category: 'Private Gatherings',
    title: 'Evening Banquet Seating Plan',
    caption:
      'Staggered round-table geometry designed to preserve clear sightlines, generous service aisles, and balanced acoustic warmth.',
    detailNote: 'Event Monograph Study · Replace With Verified Photo',
    assetSlot: 'events-gallery-08-banquet-setup',
    orientation: 'landscape',
    layoutClass: 'lg:col-span-6 lg:mt-8',
    aspectClass: 'aspect-[4/3]',
    motif: 'banquet-grid',
    lightingNote: 'Candlelight & Warm Overhead Pin-Spots',
    swatches: [
      { name: 'Forest', hex: '#172B22' },
      { name: 'Rose', hex: '#B98782' },
      { name: 'Gold', hex: '#C6A66A' },
    ],
  },
  {
    id: 'ev-09',
    plateNumber: '09',
    kind: 'study-plate',
    category: 'Celebrations',
    title: 'Anniversary Dining Elevation',
    caption:
      'Intimate draped archway concept framing an elevated dinner setting for two with soft blush florals and brass candle holders.',
    detailNote: 'Event Monograph Study · Replace With Verified Photo',
    assetSlot: 'events-gallery-09-anniversary-dining',
    orientation: 'portrait',
    layoutClass: 'lg:col-span-4',
    aspectClass: 'aspect-[3/4]',
    motif: 'anniversary-arch',
    lightingNote: 'Warm Taper Glow & Sheer Curtain Uplights',
    swatches: [
      { name: 'Rose', hex: '#B98782' },
      { name: 'Ivory', hex: '#F5F1E8' },
      { name: 'Brass', hex: '#C6A66A' },
    ],
  },
  {
    id: 'ev-10',
    plateNumber: '10',
    kind: 'study-plate',
    category: 'Celebrations',
    title: 'Milestone Birthday Courtyard',
    caption:
      'Overhead festoon grid arranged across an intimate courtyard garden with a dedicated cake table and acoustic lounge corner.',
    detailNote: 'Event Monograph Study · Replace With Verified Photo',
    assetSlot: 'events-gallery-10-birthday-setup',
    orientation: 'landscape',
    layoutClass: 'lg:col-span-4 lg:mt-12',
    aspectClass: 'aspect-[4/3]',
    motif: 'courtyard-lights',
    lightingNote: 'Warm 2400K Festoon Bulbs & Pathway Lanterns',
    swatches: [
      { name: 'Charcoal', hex: '#292A25' },
      { name: 'Gold', hex: '#C6A66A' },
      { name: 'Ivory', hex: '#F5F1E8' },
    ],
  },
  {
    id: 'ev-11',
    plateNumber: '11',
    kind: 'study-plate',
    category: 'Corporate Events',
    title: 'Seminar Stage & Seating Grid',
    caption:
      'Focused presentation geometry with clear central sightlines, elevated presenter platform, and controlled architectural light levels.',
    detailNote: 'Event Monograph Study · Replace With Verified Photo',
    assetSlot: 'events-gallery-11-seminar-stage',
    orientation: 'landscape',
    layoutClass: 'lg:col-span-4',
    aspectClass: 'aspect-[4/3]',
    motif: 'seminar-hall',
    lightingNote: 'Neutral Stage Wash & Soft Cove Perimeter',
    swatches: [
      { name: 'Charcoal', hex: '#292A25' },
      { name: 'Champagne', hex: '#C6A66A' },
      { name: 'Ivory', hex: '#F5F1E8' },
    ],
  },
  {
    id: 'ev-12',
    plateNumber: '12',
    kind: 'study-plate',
    category: 'Private Gatherings',
    title: 'Private Dining Salon Study',
    caption:
      'Single-table long-form hospitality configuration created for intimate executive dinners, engagements, and close family occasions.',
    detailNote: 'Event Monograph Study · Replace With Verified Photo',
    assetSlot: 'events-gallery-12-private-dining',
    orientation: 'landscape',
    layoutClass: 'lg:col-span-5',
    aspectClass: 'aspect-[4/3]',
    motif: 'private-salon',
    lightingNote: 'Low Amber Pendants & Candle Clusters',
    swatches: [
      { name: 'Forest', hex: '#172B22' },
      { name: 'Ivory', hex: '#F5F1E8' },
      { name: 'Rose', hex: '#B98782' },
    ],
  },
  {
    id: 'ev-13',
    plateNumber: '13',
    kind: 'study-plate',
    category: 'Weddings',
    title: 'Floral Processional Entrance',
    caption:
      'Architectural arrival portal study framed in layered ivory drapery, foliage garlands, and symmetric lantern markers welcoming evening guests.',
    detailNote: 'Event Monograph Study · Replace With Verified Photo',
    assetSlot: 'events-gallery-13-event-entrance',
    orientation: 'portrait',
    layoutClass: 'lg:col-span-3',
    aspectClass: 'aspect-[3/4]',
    motif: 'entrance-portal',
    lightingNote: 'Symmetrical Brass Lantern Framing',
    swatches: [
      { name: 'Gold', hex: '#C6A66A' },
      { name: 'Rose', hex: '#B98782' },
      { name: 'Forest', hex: '#172B22' },
    ],
  },
  {
    id: 'ev-14',
    plateNumber: '14',
    kind: 'study-plate',
    category: 'Celebrations',
    title: 'Twilight Canopy Panorama Study',
    caption:
      'Wide radial string-light composition uniting outdoor garden seating, musicians’ alcove, and glowing twilight horizon silhouettes.',
    detailNote: 'Event Monograph Study · Replace With Verified Photo',
    assetSlot: 'events-gallery-14-twilight-panorama',
    orientation: 'wide',
    layoutClass: 'lg:col-span-4 lg:mt-10',
    aspectClass: 'aspect-[4/3]',
    motif: 'twilight-canopy',
    lightingNote: 'Deep Twilight Sky & Radial Fairy Canopy',
    swatches: [
      { name: 'Forest', hex: '#172B22' },
      { name: 'Gold', hex: '#C6A66A' },
      { name: 'Charcoal', hex: '#292A25' },
    ],
  },
  {
    id: 'ev-15',
    plateNumber: '15',
    kind: 'study-plate',
    category: 'Weddings',
    title: 'Elevated Aerial Lawn Site Plan',
    caption:
      'Overhead architectural schematic reserving a future drone photograph showcasing the full illuminated event estate after dusk.',
    detailNote: 'Event Monograph Study · Replace With Verified Aerial Photo',
    assetSlot: 'events-gallery-15-aerial-lawn',
    orientation: 'wide',
    layoutClass: 'lg:col-span-12',
    aspectClass: 'aspect-[21/9]',
    motif: 'aerial-site-plan',
    lightingNote: 'Estate Perimeter Glow & Central Pavilion Axis',
    swatches: [
      { name: 'Forest', hex: '#172B22' },
      { name: 'Gold', hex: '#C6A66A' },
      { name: 'Rose', hex: '#B98782' },
      { name: 'Ivory', hex: '#F5F1E8' },
    ],
  },
];
