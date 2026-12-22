export type DiningCollectionKey = 'restaurant' | 'cafe' | 'table-scenes';

export type DiningGalleryFilter = 'all' | DiningCollectionKey;

export interface DiningCollectionMeta {
  key: DiningCollectionKey;
  indexLabel: string;
  label: string;
  heading: string;
  subtitle: string;
  theme: 'ivory' | 'linen' | 'forest';
}

export interface DiningGalleryPlate {
  id: string;
  plateNumber: string;
  collection: DiningCollectionKey;
  collectionLabel: string;
  title: string;
  caption: string;
  detailNote: string;
  src: string;
  alt: string;
  naturalWidth: number;
  naturalHeight: number;
  orientation: 'wide' | 'landscape' | 'portrait';
  layoutClass: string;
  aspectClass: string;
  isPlaceholderNote?: string;
}

export const DINING_GALLERY_HERO = {
  src: '/src/assets/images/dining_exp_romantic_hero_1797241095213.jpg',
  alt: 'Candlelit timber garden pavilion dining table overlooking twilight greenery',
  naturalWidth: 1376,
  naturalHeight: 768,
  note: 'Illustrative Dining Concept · Pavilion & Twilight Table Setting',
};

export const DINING_COLLECTIONS: DiningCollectionMeta[] = [
  {
    key: 'restaurant',
    indexLabel: 'A',
    label: 'Restaurant',
    heading: 'The Restaurant & Culinary Craft',
    subtitle:
      'Warm ambient dining interiors and illustrative culinary presentations photographed for texture, natural light, and generous hospitality.',
    theme: 'ivory',
  },
  {
    key: 'cafe',
    indexLabel: 'B',
    label: 'Bit & Bits Café',
    heading: 'Bit & Bits Café & Lounge',
    subtitle:
      'Teakwood surfaces, indoor greenery, espresso craft, chilled pours, pastry moments, and inviting corners built for lingering conversation.',
    theme: 'linen',
  },
  {
    key: 'table-scenes',
    indexLabel: 'C',
    label: 'Dining & Table Scenes',
    heading: 'Dining & Table Scenes',
    subtitle:
      'Garden terraces, floral settings for two, brushed brass cutlery, and evening glassware illuminated by soft candlelight.',
    theme: 'forest',
  },
];

export const DINING_FILTER_OPTIONS: Array<{
  key: DiningGalleryFilter;
  label: string;
  shortLabel: string;
}> = [
  { key: 'all', label: 'All Collections', shortLabel: 'All' },
  { key: 'restaurant', label: 'Restaurant', shortLabel: 'Restaurant' },
  { key: 'cafe', label: 'Bit & Bits Café', shortLabel: 'Bit & Bits Café' },
  { key: 'table-scenes', label: 'Dining & Table Scenes', shortLabel: 'Table Scenes' },
];

/**
 * 15 distinct photographic plates exclusive to /gallery/dining.
 * Zero overlap with /gallery/resort, /gallery/accommodation, or /events/*.
 * Food & buffet plates are explicitly treated as illustrative visual placeholders
 * until actual Sambodhi Retreat menus and service setups are confirmed.
 */
export const DINING_GALLERY_PLATES: DiningGalleryPlate[] = [
  // =========================================================================
  // COLLECTION A — RESTAURANT (5 plates: Subjects 1, 2, 3, 4, 13)
  // =========================================================================
  {
    id: 'dg-04',
    plateNumber: '01',
    collection: 'restaurant',
    collectionLabel: 'Restaurant',
    title: 'Warm Timber Pavilion Dining',
    caption:
      'Vaulted timber ceilings, amber blown-glass pendants, and potted palms framing an inviting indoor dining table.',
    detailNote: 'Illustrative Restaurant Interior',
    src: '/src/assets/images/dining_exp_family_indoor_1797241097429.jpg',
    alt: 'Warm ambient resort restaurant interior with vaulted timber beams, amber glass pendant lamps, lush indoor palms, and guests seated at a long wooden dining table',
    naturalWidth: 1200,
    naturalHeight: 896,
    orientation: 'landscape',
    layoutClass: 'lg:col-span-7',
    aspectClass: 'aspect-[4/3]',
  },
  {
    id: 'dg-01',
    plateNumber: '02',
    collection: 'restaurant',
    collectionLabel: 'Restaurant',
    title: 'Classic Indian Course Study',
    caption:
      'Close-up study of rich gravy in hammered brass, fragrant rice, toasted flatbread, and chilled accompaniments by candlelight.',
    detailNote: 'Illustrative Food Placeholder · Confirm Actual Menu With Property',
    src: '/src/assets/images/restaurant_indian_course_1797239142410.jpg',
    alt: 'Close-up photograph of an illustrative Indian meal served in a hammered brass bowl alongside saffron rice, flatbread, raita, and pickled red onion on dark wood',
    naturalWidth: 1200,
    naturalHeight: 896,
    orientation: 'landscape',
    layoutClass: 'lg:col-span-5 lg:mt-16',
    aspectClass: 'aspect-[4/3]',
  },
  {
    id: 'dg-02',
    plateNumber: '03',
    collection: 'restaurant',
    collectionLabel: 'Restaurant',
    title: 'Multi-Cuisine Terrace Spread',
    caption:
      'A curated table perspective uniting warm spiced curries, freshly blistered flatbread, herb chutney, and grilled plates beside garden light.',
    detailNote: 'Illustrative Food Placeholder · Confirm Actual Menu With Property',
    src: '/src/assets/images/dining_restaurant_card_1797241570818.jpg',
    alt: 'Illustrative multi-cuisine meal spread on a dark wooden terrace table with flatbread in a brass bowl, spiced curry, green chutney, and grilled dish overlooking garden greenery',
    naturalWidth: 1200,
    naturalHeight: 896,
    orientation: 'landscape',
    layoutClass: 'lg:col-span-6',
    aspectClass: 'aspect-[4/3]',
  },
  {
    id: 'dg-03',
    plateNumber: '04',
    collection: 'restaurant',
    collectionLabel: 'Restaurant',
    title: 'Sunlit Morning Breakfast Table',
    caption:
      'Golden morning daylight across flaky pastries, seasonal fruit bowls, eggs, flatbread, freshly pressed juice, and hot coffee beside green lawns.',
    detailNote: 'Illustrative Breakfast Placeholder',
    src: '/src/assets/images/dining_gal_breakfast_spread_1797934709268.jpg',
    alt: 'Morning breakfast table styled on warm teak wood beside floor-to-ceiling windows overlooking lush green gardens, featuring pastries, sliced fruit, eggs, juice, and steaming coffee',
    naturalWidth: 1200,
    naturalHeight: 896,
    orientation: 'landscape',
    layoutClass: 'lg:col-span-6 lg:mt-10',
    aspectClass: 'aspect-[4/3]',
  },
  {
    id: 'dg-13',
    plateNumber: '05',
    collection: 'restaurant',
    collectionLabel: 'Restaurant',
    title: 'Garden-Side Buffet Presentation',
    caption:
      'Long travertine and teak counter styled with hammered brass chafing vessels, stoneware salad bowls, and woven bread baskets.',
    detailNote: 'Visual Placeholder Until Actual Buffet Arrangements Are Verified',
    isPlaceholderNote: 'Visual placeholder only — confirm live buffet service directly',
    src: '/src/assets/images/dining_gal_buffet_display_1797934711449.jpg',
    alt: 'Wide view of an illustrative luxury resort buffet counter crafted from honed travertine and teak, lined with brass chafing dishes, bread baskets, and stoneware salad bowls beside garden glass walls',
    naturalWidth: 1376,
    naturalHeight: 768,
    orientation: 'wide',
    layoutClass: 'lg:col-span-12',
    aspectClass: 'aspect-[16/9] lg:aspect-[21/9]',
  },

  // =========================================================================
  // COLLECTION B — BIT & BITS CAFÉ (6 plates: Subjects 5, 6, 7, 8, 9, 15)
  // =========================================================================
  {
    id: 'dg-05',
    plateNumber: '06',
    collection: 'cafe',
    collectionLabel: 'Bit & Bits Café',
    title: 'Teakwood & Palms Lounge',
    caption:
      'Warm slatted timber walls, lush indoor palms, travertine tables, and amber pendant lighting shaping the calm character of Bit & Bits Café.',
    detailNote: 'Illustrative Café Interior',
    src: '/src/assets/images/bit_bits_cafe_dining_1797081513613.jpg',
    alt: 'Bit & Bits Café concept interior showing warm wooden slatted panelling, potted indoor palms, pendant amber glass lamps, and travertine seating tables',
    naturalWidth: 1200,
    naturalHeight: 896,
    orientation: 'landscape',
    layoutClass: 'lg:col-span-7',
    aspectClass: 'aspect-[4/3]',
  },
  {
    id: 'dg-15',
    plateNumber: '07',
    collection: 'cafe',
    collectionLabel: 'Bit & Bits Café',
    title: 'Quiet Reading & Coffee Corner',
    caption:
      'Woven rattan seating, olive linen cushions, slatted teak shutters, and soft morning daylight filtering through sheer curtains.',
    detailNote: 'Illustrative Café Seating Study',
    src: '/src/assets/images/dining_gal_cafe_seating_1797934710539.jpg',
    alt: 'Vertical interior view of a quiet café seating nook with woven rattan armchair, olive-linen sofa, slatted teak wood wall, indoor palms, and morning window light',
    naturalWidth: 896,
    naturalHeight: 1200,
    orientation: 'portrait',
    layoutClass: 'lg:col-span-5 lg:row-span-2',
    aspectClass: 'aspect-[3/4]',
  },
  {
    id: 'dg-06',
    plateNumber: '08',
    collection: 'cafe',
    collectionLabel: 'Bit & Bits Café',
    title: 'Espresso Counter & Bar',
    caption:
      'Brushed brass back-panelling, solid timber joinery, and glowing pendant globes framing a welcoming barista counter.',
    detailNote: 'Illustrative Café Bar Area',
    src: '/src/assets/images/cafe_bar_counter_lounge_1797239930341.jpg',
    alt: 'Wide photograph of a luxury timber and brushed brass café counter with an espresso machine, amber pendant globes, potted palms, and sunlit lounge seating',
    naturalWidth: 1376,
    naturalHeight: 768,
    orientation: 'wide',
    layoutClass: 'lg:col-span-7',
    aspectClass: 'aspect-[16/9]',
  },
  {
    id: 'dg-07',
    plateNumber: '09',
    collection: 'cafe',
    collectionLabel: 'Bit & Bits Café',
    title: 'Artisanal Latte Pour',
    caption:
      'Speckled stoneware cup resting on aged timber with delicate layered microfoam art and a brushed brass spoon.',
    detailNote: 'Illustrative Beverage Placeholder',
    src: '/src/assets/images/cafe_hot_espresso_1797239930444.jpg',
    alt: 'Close-up photograph of a speckled ceramic cup with latte art and a brass spoon on a rustic wooden café table with blurred indoor plants and warm globe light behind',
    naturalWidth: 1200,
    naturalHeight: 896,
    orientation: 'landscape',
    layoutClass: 'lg:col-span-4',
    aspectClass: 'aspect-[4/3]',
  },
  {
    id: 'dg-08',
    plateNumber: '10',
    collection: 'cafe',
    collectionLabel: 'Bit & Bits Café',
    title: 'Chilled Coffee & Citrus Cooler',
    caption:
      'Freshly poured iced coffee beside a bright citrus-and-mint cooler presented on a natural wood tray surrounded by tropical foliage.',
    detailNote: 'Illustrative Beverage Placeholder',
    src: '/src/assets/images/cafe_cold_coffee_mocktail_1797239930112.jpg',
    alt: 'Layered iced coffee and sparkling citrus mint cooler served side by side on a wooden tray with lush green resort foliage in the background',
    naturalWidth: 1200,
    naturalHeight: 896,
    orientation: 'landscape',
    layoutClass: 'lg:col-span-4 lg:mt-8',
    aspectClass: 'aspect-[4/3]',
  },
  {
    id: 'dg-09',
    plateNumber: '11',
    collection: 'cafe',
    collectionLabel: 'Bit & Bits Café',
    title: 'Afternoon Pastry & Dessert Plate',
    caption:
      'Flaky laminated pastries paired with a rich chocolate dessert slice and freshly brewed coffee beside soft natural window light.',
    detailNote: 'Illustrative Dessert Placeholder',
    src: '/src/assets/images/cafe_bakery_desserts_1797239931422.jpg',
    alt: 'Close-up of croissants, chocolate cake slice, and speckled ceramic coffee cup resting on dark wood beside potted green window plants',
    naturalWidth: 1200,
    naturalHeight: 896,
    orientation: 'landscape',
    layoutClass: 'lg:col-span-4',
    aspectClass: 'aspect-[4/3]',
  },

  // =========================================================================
  // COLLECTION C — DINING & TABLE SCENES (4 plates: Subjects 10, 11, 12, 14)
  // =========================================================================
  {
    id: 'dg-10',
    plateNumber: '12',
    collection: 'table-scenes',
    collectionLabel: 'Dining & Table Scenes',
    title: 'Garden Canopy Gathering Table',
    caption:
      'A long natural teak table dressed with oatmeal linen, white florals, and brass candle lanterns beneath mature green garden trees.',
    detailNote: 'Illustrative Outdoor Dining Scene',
    src: '/src/assets/images/dining_gal_outdoor_garden_table_1797934708596.jpg',
    alt: 'Wide outdoor dining table set beneath lush canopy trees on a stone terrace surrounded by manicured resort gardens at golden hour, softly lit with hurricane candles and white flowers',
    naturalWidth: 1376,
    naturalHeight: 768,
    orientation: 'wide',
    layoutClass: 'lg:col-span-12',
    aspectClass: 'aspect-[16/9] lg:aspect-[21/9]',
  },
  {
    id: 'dg-12',
    plateNumber: '13',
    collection: 'table-scenes',
    collectionLabel: 'Dining & Table Scenes',
    title: 'Ceramic, Linen & Brass Detail',
    caption:
      'Tactile study of speckled handmade stoneware, tied oatmeal linen with eucalyptus, crystal glass, and brushed champagne-gold cutlery.',
    detailNote: 'Illustrative Tableware Study',
    src: '/src/assets/images/dining_gal_tableware_cutlery_1797934708505.jpg',
    alt: 'Vertical macro photograph of stacked speckled ivory ceramic plates, folded linen napkin with eucalyptus sprig, aligned brushed brass cutlery, and crystal water glass on dark oiled teak wood',
    naturalWidth: 896,
    naturalHeight: 1200,
    orientation: 'portrait',
    layoutClass: 'lg:col-span-4',
    aspectClass: 'aspect-[3/4]',
  },
  {
    id: 'dg-11',
    plateNumber: '14',
    collection: 'table-scenes',
    collectionLabel: 'Dining & Table Scenes',
    title: 'Intimate Table for Two',
    caption:
      'A quiet evening setting dressed in warm linen, ceramic stoneware, delicate white florals, and glowing taper candles at dusk.',
    detailNote: 'Illustrative Romantic Dining Concept',
    src: '/src/assets/images/dining_exp_intimate_two_1797241095909.jpg',
    alt: 'Romantic two-person dining table dressed with linen runner, ceramic plates, white floral vase, stemmed glassware, and lit taper candles at twilight',
    naturalWidth: 1200,
    naturalHeight: 896,
    orientation: 'landscape',
    layoutClass: 'lg:col-span-4 lg:mt-16',
    aspectClass: 'aspect-[4/3]',
  },
  {
    id: 'dg-14',
    plateNumber: '15',
    collection: 'table-scenes',
    collectionLabel: 'Dining & Table Scenes',
    title: 'Glassware & Evening Amber Glow',
    caption:
      'Stemmed crystal glasses and cut-water tumblers catching the quiet flicker of brass hurricane candles and suspended glass pendants.',
    detailNote: 'Illustrative Evening Ambience',
    src: '/src/assets/images/dining_gal_glassware_lighting_1797934711573.jpg',
    alt: 'Vertical evening dining photograph of stemmed wine glasses, cut-crystal water tumbler, brass hurricane candle, cream linen, and white roses inside a warm timber restaurant',
    naturalWidth: 896,
    naturalHeight: 1200,
    orientation: 'portrait',
    layoutClass: 'lg:col-span-4',
    aspectClass: 'aspect-[3/4]',
  },
];
