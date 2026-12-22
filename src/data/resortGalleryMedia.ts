export interface ResortGalleryPlate {
  id: string;
  plateNumber: string;
  assetSlot: string;
  chapter:
    | 'Overview & Grounds'
    | 'Architecture & Arrival'
    | 'Water & Gardens'
    | 'Interiors & Detail'
    | 'Dusk & Evening';
  title: string;
  caption: string;
  src: string;
  alt: string;
  naturalWidth: number;
  naturalHeight: number;
  aspectClass: string;
  layoutClass: string;
  isTemporaryConcept: true;
}

export const RESORT_GALLERY_HERO = {
  src: '/src/assets/images/resort_gal_evening_panorama_1797933283401.jpg',
  alt: 'Wide twilight architectural view of illuminated timber resort pavilions reflecting across a calm swimming pool surrounded by palms',
  caption: 'Evening Sanctuary · Concept Preview (Replace with verified property shoot)',
};

/**
 * 15 distinct, zero-duplicate resort visual concept plates.
 * Every image file below is independently replaceable when verified
 * high-resolution on-property photography (4K/8K source originals) is provided.
 * None of these 15 files repeat on the main /gallery page.
 */
export const RESORT_GALLERY_PLATES: ResortGalleryPlate[] = [
  {
    id: 'rg-01',
    plateNumber: '01',
    assetSlot: 'RESORT_AERIAL_OVERVIEW',
    chapter: 'Overview & Grounds',
    title: 'Aerial Sanctuary Overview',
    caption:
      'Elevated perspective of clustered timber pavilions, winding stone walkways, emerald lawns, and a freeform pool wrapped in lush canopy.',
    src: '/src/assets/images/resort_gal_aerial_overview_1797933282935.jpg',
    alt: 'Aerial drone view of a boutique nature resort surrounded by dense tropical greenery, palm groves, winding pathways, and a turquoise freeform swimming pool',
    naturalWidth: 1376,
    naturalHeight: 768,
    aspectClass: 'aspect-[16/9]',
    layoutClass: 'lg:col-span-12',
    isTemporaryConcept: true,
  },
  {
    id: 'rg-02',
    plateNumber: '02',
    assetSlot: 'RESORT_MAIN_FACADE',
    chapter: 'Architecture & Arrival',
    title: 'Main Pavilion Exterior',
    caption:
      'Carved warm sandstone walls and deep timber overhangs mirrored across a calm stone arrival walkway and lily pond.',
    src: '/src/assets/images/resort_gal_main_facade_1797933281534.jpg',
    alt: 'Wide exterior architectural view of a main resort pavilion with carved sandstone walls, deep timber eaves, lily pond, and reflective stone walkway',
    naturalWidth: 1376,
    naturalHeight: 768,
    aspectClass: 'aspect-[16/9]',
    layoutClass: 'lg:col-span-8',
    isTemporaryConcept: true,
  },
  {
    id: 'rg-03',
    plateNumber: '03',
    assetSlot: 'RESORT_ENTRANCE_APPROACH',
    chapter: 'Architecture & Arrival',
    title: 'Palm-Lined Arrival Approach',
    caption:
      'Symmetrical royal palms and low brass bollard lanterns guiding guests toward the softly illuminated timber porte-cochère.',
    src: '/src/assets/images/resort_gal_entrance_approach_1797933282970.jpg',
    alt: 'Vertical architectural view of a stone resort entrance approach lined with tall palms, dark hedges, and warm brass bollard lanterns at dusk',
    naturalWidth: 896,
    naturalHeight: 1200,
    aspectClass: 'aspect-[3/4]',
    layoutClass: 'lg:col-span-4 lg:row-span-2',
    isTemporaryConcept: true,
  },
  {
    id: 'rg-04',
    plateNumber: '04',
    assetSlot: 'RESORT_GARDENS_LAWNS',
    chapter: 'Water & Gardens',
    title: 'Manicured Gardens & Lawns',
    caption:
      'Sweeping stone footpaths curving beside flowering tropical borders, mature palms, and open emerald lawns in late afternoon sun.',
    src: '/src/assets/images/resort_gal_gardens_lawns_1797933283796.jpg',
    alt: 'Elevated landscape photograph of manicured green resort lawns, stone garden walkways, flowering shrubs, and reflecting water in afternoon sunlight',
    naturalWidth: 1200,
    naturalHeight: 896,
    aspectClass: 'aspect-[4/3]',
    layoutClass: 'lg:col-span-4',
    isTemporaryConcept: true,
  },
  {
    id: 'rg-05',
    plateNumber: '05',
    assetSlot: 'RESORT_RECEPTION_LOBBY',
    chapter: 'Architecture & Arrival',
    title: 'Reception & Welcoming Lobby',
    caption:
      'Honed limestone check-in desk set beneath fluted teakwood wall paneling, tall courtyard glazing, and woven lounge seating.',
    src: '/src/assets/images/resort_gal_lobby_reception_1797933282871.jpg',
    alt: 'Refined boutique resort reception lobby with monolithic limestone desk, fluted teak wall, woven armchairs, and tall windows revealing tropical greenery',
    naturalWidth: 1200,
    naturalHeight: 896,
    aspectClass: 'aspect-[4/3]',
    layoutClass: 'lg:col-span-4',
    isTemporaryConcept: true,
  },
  {
    id: 'rg-06',
    plateNumber: '06',
    assetSlot: 'RESORT_COURTYARD_POOL',
    chapter: 'Water & Gardens',
    title: 'Courtyard Plunge Pool & Terrace',
    caption:
      'Sun-washed stone pavers framing cool turquoise water, whitewashed domed architecture, and a shaded timber pergola.',
    src: '/src/assets/images/gol_building_dip_pool_1797176967627.jpg',
    alt: 'Domed shell resort courtyard cottage overlooking a turquoise plunge pool, natural stone deck, shaded pergola lounge, and tropical palms',
    naturalWidth: 1200,
    naturalHeight: 896,
    aspectClass: 'aspect-[4/3]',
    layoutClass: 'lg:col-span-7',
    isTemporaryConcept: true,
  },
  {
    id: 'rg-07',
    plateNumber: '07',
    assetSlot: 'RESORT_POOL_GREENERY',
    chapter: 'Water & Gardens',
    title: 'Poolside Terrace & Greenery',
    caption:
      'Unhurried garden-edge seating looking out across manicured lawns, tall palms, and shimmering afternoon water.',
    src: '/src/assets/images/dining_exp_outdoor_garden_1797241094516.jpg',
    alt: 'Outdoor teakwood terrace seating looking across lush green resort lawns, tall palms, and a swimming pool under golden sunlight',
    naturalWidth: 1200,
    naturalHeight: 896,
    aspectClass: 'aspect-[4/3]',
    layoutClass: 'lg:col-span-5 lg:mt-10',
    isTemporaryConcept: true,
  },
  {
    id: 'rg-08',
    plateNumber: '08',
    assetSlot: 'RESORT_FOREST_PATHWAY',
    chapter: 'Overview & Grounds',
    title: 'Elevated Veranda & Forest Trail',
    caption:
      'Hand-turned timber balustrades opening above winding dirt pathways and dappled sunlight filtering through mature woodland canopy.',
    src: '/src/assets/images/tree_cottage_veranda_1797176779440.jpg',
    alt: 'Elevated wooden veranda deck with cushioned chairs overlooking a winding forest pathway surrounded by tall trees in golden light',
    naturalWidth: 1200,
    naturalHeight: 896,
    aspectClass: 'aspect-[4/3]',
    layoutClass: 'lg:col-span-5',
    isTemporaryConcept: true,
  },
  {
    id: 'rg-09',
    plateNumber: '09',
    assetSlot: 'RESORT_DAYLIGHT_LAWN_VIEW',
    chapter: 'Water & Gardens',
    title: 'Open-Door Garden Perspective',
    caption:
      'Tall teak-framed glass doors connecting calm interior shade directly to bright tropical lawns and outdoor greenery.',
    src: '/src/assets/images/dining_exp_daylight_afternoon_1797241096961.jpg',
    alt: 'Sunlight streaming across a natural wood interior table with tall open glass doors overlooking green resort lawns and tropical plants',
    naturalWidth: 1200,
    naturalHeight: 896,
    aspectClass: 'aspect-[4/3]',
    layoutClass: 'lg:col-span-7',
    isTemporaryConcept: true,
  },
  {
    id: 'rg-10',
    plateNumber: '10',
    assetSlot: 'RESORT_SUITE_ARCHITECTURE',
    chapter: 'Interiors & Detail',
    title: 'Timber Suite & Canopy Balcony',
    caption:
      'Natural plaster walls, warm teak flooring, and full-height sliding doors extending effortlessly into sunlit palm fronds.',
    src: '/src/assets/images/sweets_rooms_hero_1797176605188.jpg',
    alt: 'Spacious contemporary resort suite with warm wood flooring, linen bedding, and wide sliding doors opening onto a palm-framed balcony',
    naturalWidth: 1376,
    naturalHeight: 768,
    aspectClass: 'aspect-[16/9]',
    layoutClass: 'lg:col-span-12',
    isTemporaryConcept: true,
  },
  {
    id: 'rg-11',
    plateNumber: '11',
    assetSlot: 'RESORT_TWILIGHT_PAVILION',
    chapter: 'Dusk & Evening',
    title: 'Amber-Lit Timber Pavilion at Dusk',
    caption:
      'Glass pendant warmth cascading across dark stone floors as folding wooden doors invite cool twilight garden air indoors.',
    src: '/src/assets/images/dining_overview_hero_1797241570921.jpg',
    alt: 'Wide evening view of a timber-roofed hospitality pavilion glowing with amber pendant lights and folding glass doors open to twilight gardens',
    naturalWidth: 1376,
    naturalHeight: 768,
    aspectClass: 'aspect-[16/9]',
    layoutClass: 'lg:col-span-7',
    isTemporaryConcept: true,
  },
  {
    id: 'rg-12',
    plateNumber: '12',
    assetSlot: 'RESORT_LOUNGE_CORNER',
    chapter: 'Interiors & Detail',
    title: 'Peaceful Garden Lounge Study',
    caption:
      'Tactile linen upholstery, carved stone table, and timber wainscoting framing quiet morning views of palms outside.',
    src: '/src/assets/images/sweets_rooms_lounge_1797176606096.jpg',
    alt: 'Calm wooden-paneled resort lounge room featuring linen sofa, carved stone coffee table, and a large window overlooking lush garden palms',
    naturalWidth: 1200,
    naturalHeight: 896,
    aspectClass: 'aspect-[4/3]',
    layoutClass: 'lg:col-span-5',
    isTemporaryConcept: true,
  },
  {
    id: 'rg-13',
    plateNumber: '13',
    assetSlot: 'RESORT_EVENING_TERRACE',
    chapter: 'Dusk & Evening',
    title: 'Lantern-Lit Evening Terrace',
    caption:
      'Warm candlelight and delicate string illumination woven softly beside tropical foliage and illuminated wings at blue hour.',
    src: '/src/assets/images/dining_exp_evening_ambience_1797241096300.jpg',
    alt: 'Candlelit outdoor resort terrace surrounded by lush tropical plants, hanging amber glass lamps, and glowing resort buildings at dusk',
    naturalWidth: 1200,
    naturalHeight: 896,
    aspectClass: 'aspect-[4/3]',
    layoutClass: 'lg:col-span-5',
    isTemporaryConcept: true,
  },
  {
    id: 'rg-14',
    plateNumber: '14',
    assetSlot: 'RESORT_ARCHITECTURAL_DETAIL',
    chapter: 'Interiors & Detail',
    title: 'Vaulted Arch & Plaster Light Detail',
    caption:
      'Curved hand-troweled lime plaster, recessed cove lighting, and arched timber glazing opening softly toward poolside palms.',
    src: '/src/assets/images/gol_building_interior_1797176967769.jpg',
    alt: 'Architectural interior detail of a sculpted lime-plastered vaulted arch suite with recessed warm lighting and arched glass doors opening to a pool and palms',
    naturalWidth: 1376,
    naturalHeight: 768,
    aspectClass: 'aspect-[16/9]',
    layoutClass: 'lg:col-span-7',
    isTemporaryConcept: true,
  },
  {
    id: 'rg-15',
    plateNumber: '15',
    assetSlot: 'RESORT_EVENING_PANORAMA',
    chapter: 'Dusk & Evening',
    title: 'Illuminated Property Panorama',
    caption:
      'Still water capturing warm architectural reflections beneath an indigo twilight sky, pathway lanterns, and quiet mountain silhouettes.',
    src: '/src/assets/images/resort_gal_evening_panorama_1797933283401.jpg',
    alt: 'Cinematic wide twilight photograph of an illuminated boutique nature resort reflecting smoothly in a still swimming pool framed by stone paths and palms',
    naturalWidth: 1376,
    naturalHeight: 768,
    aspectClass: 'aspect-[16/9]',
    layoutClass: 'lg:col-span-12',
    isTemporaryConcept: true,
  },
];

export const RESORT_GALLERY_CHAPTERS = [
  'All Plates',
  'Overview & Grounds',
  'Architecture & Arrival',
  'Water & Gardens',
  'Interiors & Detail',
  'Dusk & Evening',
] as const;
