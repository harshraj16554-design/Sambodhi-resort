export interface CelebrationCategoryCard {
  id: string;
  index: string;
  occasionValue: string;
  title: string;
  kicker: string;
  description: string;
  availabilityNote: string;
  src: string;
  alt: string;
}

export interface CelebrationDetailConcept {
  id: string;
  number: string;
  title: string;
  kicker: string;
  description: string;
  conceptNote: string;
  src: string;
  alt: string;
}

export interface CelebrationGallerySpread {
  id: string;
  eyebrow: string;
  title: string;
  caption: string;
  src: string;
  alt: string;
  layoutClass: string;
  aspectClass: string;
}

export const CELEBRATION_OCCASION_TYPES = [
  'Birthdays',
  'Anniversaries',
  'Family Milestones',
  'Special Occasions',
  'Custom Family Celebration',
] as const;

export const CELEBRATIONS_HERO_IMAGE = {
  src: '/src/assets/images/celebration_hero_gathering_1797261916815.jpg',
  alt: 'Family gathered around a warm linen-dressed dining table inside a timber resort veranda with terracotta florals and candlelight at golden dusk',
};

export const CELEBRATIONS_CTA_IMAGE = {
  src: '/src/assets/images/celebration_memorable_twilight_1797261917932.jpg',
  alt: 'Twilight garden courtyard celebration table aglow with hurricane lanterns and raised glasses beneath palm foliage',
};

export const CELEBRATION_WAY_CARDS: CelebrationCategoryCard[] = [
  {
    id: 'way-birthdays',
    index: '01',
    occasionValue: 'Birthdays',
    title: 'Birthdays',
    kicker: 'Candles, Conversation & Joyful Tables',
    description:
      'From intimate twenty-person twilight dinners to multi-generational milestone birthdays, celebrate another year with custom dessert presentation and relaxed garden views.',
    availabilityNote: 'Subject to date, space & custom dining confirmation upon enquiry',
    src: '/src/assets/images/celebration_birthday_table_1797261915363.jpg',
    alt: 'Minimalist tiered birthday cake garnished with fresh figs and olive sprigs beside warm taper candles and terracotta roses',
  },
  {
    id: 'way-anniversaries',
    index: '02',
    occasionValue: 'Anniversaries',
    title: 'Anniversaries',
    kicker: 'Quiet Toasts for Two or Closest Kin',
    description:
      'Mark cherished years together beside glowing brass lanterns, floral runners, and thoughtfully paced evening dining in serene surroundings.',
    availabilityNote: 'Bespoke table setting arrangements confirmed upon prior enquiry',
    src: '/src/assets/images/celebration_anniversary_dinner_1797261916025.jpg',
    alt: 'Intimate anniversary dinner table for two set on a stone terrace amidst palms with ivory linen, brass candle lanterns, and soft rose florals',
  },
  {
    id: 'way-family-milestones',
    index: '03',
    occasionValue: 'Family Milestones',
    title: 'Family Milestones',
    kicker: 'Generations Around One Warm Table',
    description:
      'Retirements, homecomings, naming ceremonies, and treasured family reunions brought to life over unhurried shared meals and warm Indian hospitality.',
    availabilityNote: 'Group dining & stay coordination reviewed per enquiry',
    src: '/src/assets/images/celebration_family_table_1797261918076.jpg',
    alt: 'Multi-generational family smiling together along a warmly lit teakwood dining table framed by amber pendant lamps',
  },
  {
    id: 'way-special-occasions',
    index: '04',
    occasionValue: 'Special Occasions',
    title: 'Special Occasions',
    kicker: 'Personal Gatherings Shaped to Measure',
    description:
      'Engagements, graduations, or meaningful life announcements curated with calm elegance, botanical accents, and tailored hospitality.',
    availabilityNote: 'Venue suitability & styling preferences arranged via consultation',
    src: '/src/assets/images/celebration_milestone_setup_1797261917270.jpg',
    alt: 'Courtyard milestone banquet table dressed in champagne linen, terracotta botanical garlands, and overhead string illumination',
  },
];

export const CELEBRATION_DETAILS_CONCEPTS: CelebrationDetailConcept[] = [
  {
    id: 'detail-table-styling',
    number: '01',
    title: 'Elegant Table Styling',
    kicker: 'Natural Linen, Stoneware & Thoughtful Proportion',
    description:
      'Layered soft ivory table runners, tailored fabric napkins, brushed brass flatware, and tactile ceramic plates set a calm visual foundation for unhurried conversation.',
    conceptNote: 'Visual inspiration concept — custom linen & tableware curated per enquiry.',
    src: '/src/assets/images/celebration_milestone_setup_1797261917270.jpg',
    alt: 'Curated wooden celebration table with soft champagne linen runner and stoneware tableware',
  },
  {
    id: 'detail-floral-decoration',
    number: '02',
    title: 'Floral Decoration',
    kicker: 'Dusty Terracotta Blooms & Muted Olive Greenery',
    description:
      'Low organic seasonal arrangements blending dusty terracotta roses, soft ivory lisianthus, and olive sprigs allow guests across the table to connect effortlessly.',
    conceptNote: 'Visual inspiration concept — floral palettes & arrangements optional on consultation.',
    src: '/src/assets/images/celebration_birthday_table_1797261915363.jpg',
    alt: 'Floral table styling with terracotta roses, cream blooms, and olive sprigs beside warm candles',
  },
  {
    id: 'detail-thoughtful-lighting',
    number: '03',
    title: 'Thoughtful Lighting',
    kicker: 'Taper Candles, Hurricane Glass & Soft Dusk Glow',
    description:
      'From warm overhead courtyard string illumination to low hurricane glass lanterns and tapered beeswax candles, lighting transitions gently with the evening.',
    conceptNote: 'Visual inspiration concept — lighting mood tailored to indoor or lawn spaces.',
    src: '/src/assets/images/celebration_anniversary_dinner_1797261916025.jpg',
    alt: 'Warm twilight terrace table illuminated by brass hurricane lanterns and soft taper candles',
  },
  {
    id: 'detail-dining-presentation',
    number: '04',
    title: 'Dining Presentation',
    kicker: 'Shared Courses & Milestone Toast Moments',
    description:
      'Multi-cuisine culinary service paced around conversation, celebratory toasts, and personalized cake moments so families stay present at the table.',
    conceptNote: 'Visual inspiration concept — bespoke celebration menus planned with our kitchen team.',
    src: '/src/assets/images/celebration_family_table_1797261918076.jpg',
    alt: 'Warm multi-course family celebration meal illuminated by timber pavilion pendant lighting',
  },
  {
    id: 'detail-personal-touches',
    number: '05',
    title: 'Personal Touches',
    kicker: 'Thoughtful Keepsakes & Intimate Pacing',
    description:
      'Handwritten place accents, botanical sprigs tucked onto folded napkins, and calm seating arrangements crafted around the guests you cherish most.',
    conceptNote: 'Visual inspiration concept — personalized details coordinated upon advance request.',
    src: '/src/assets/images/celebration_hero_gathering_1797261916815.jpg',
    alt: 'Intimate celebration place settings with pressed botanical accents and warm candlelit glassware',
  },
];

export const CELEBRATION_SHARED_GALLERY: CelebrationGallerySpread[] = [
  {
    id: 'gal-family-pavilion',
    eyebrow: 'Shared Tables',
    title: 'Three Generations Around Warm Timber',
    caption: 'Unhurried family milestones hosted beneath glowing amber pavilion lights.',
    src: '/src/assets/images/celebration_family_table_1797261918076.jpg',
    alt: 'Multi-generational Indian family sharing a warm milestone dinner together',
    layoutClass: 'lg:col-span-7',
    aspectClass: 'aspect-[4/3] lg:aspect-[16/11]',
  },
  {
    id: 'gal-anniversary-terrace',
    eyebrow: 'Quiet Milestones',
    title: 'Twilight Terrace for Two',
    caption: 'Soft brass lanterns and terracotta florals beside tranquil evening palms.',
    src: '/src/assets/images/celebration_anniversary_dinner_1797261916025.jpg',
    alt: 'Intimate anniversary table set with champagne glasses and glowing lanterns at dusk',
    layoutClass: 'lg:col-span-5 lg:mt-12',
    aspectClass: 'aspect-[4/3]',
  },
  {
    id: 'gal-birthday-styling',
    eyebrow: 'Artisan Details',
    title: 'Tabletop Cake & Botanical Styling',
    caption: 'Subtle candlelit textures created for heartfelt birthday evenings.',
    src: '/src/assets/images/celebration_birthday_table_1797261915363.jpg',
    alt: 'Minimalist buttercream birthday cake styled with figs, taper candles, and terracotta blooms',
    layoutClass: 'lg:col-span-4',
    aspectClass: 'aspect-[4/3]',
  },
  {
    id: 'gal-courtyard-garland',
    eyebrow: 'Open-Air Gatherings',
    title: 'Lantern-Lit Garden Long Table',
    caption: 'Tailored floral runners and champagne linen stretched across calm stone pathways.',
    src: '/src/assets/images/celebration_milestone_setup_1797261917270.jpg',
    alt: 'Long outdoor celebration banquet table dressed with linen runner and floral garlands under string lights',
    layoutClass: 'lg:col-span-8',
    aspectClass: 'aspect-[4/3] lg:aspect-[16/10]',
  },
  {
    id: 'gal-dusk-toast',
    eyebrow: 'Evening Hospitality',
    title: 'A Toast Beneath the Palms',
    caption: 'When twilight settles softly and glasses rise around friends and family.',
    src: '/src/assets/images/celebration_memorable_twilight_1797261917932.jpg',
    alt: 'Friends and family raising champagne glasses around a candlelit courtyard table at twilight',
    layoutClass: 'lg:col-span-12',
    aspectClass: 'aspect-[16/9] max-h-[540px]',
  },
];
