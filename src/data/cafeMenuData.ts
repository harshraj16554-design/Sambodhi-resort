export type CafeDietaryLabel = 'veg' | 'non-veg' | 'unspecified';

export type CafeMenuCategoryId =
  | 'hot-coffee'
  | 'cold-coffee'
  | 'tea'
  | 'refreshing-beverages'
  | 'mocktails'
  | 'fresh-juices'
  | 'sandwiches'
  | 'burgers'
  | 'quick-bites'
  | 'snacks'
  | 'desserts'
  | 'bakery';

export interface CafeMenuCategoryMeta {
  id: CafeMenuCategoryId;
  label: string;
  editorialNote: string;
}

export interface CafeMenuItem {
  id: string;
  categoryId: CafeMenuCategoryId;
  name: string;
  description: string;
  price: string | null;
  dietary: CafeDietaryLabel;
  available: boolean;
  isSignature: boolean;
  imageSrc: string;
  imageAlt: string;
  allergens?: string[];
}

export const CAFE_MENU_CONFIG = {
  isMenuPublished: false,
  statusMessage:
    'Sample café descriptions accompany each beverage and plate photograph below. Click Edit on any item or open Manage Café Menu to update official names, descriptions, dietary indicators, and ₹ prices anytime.',
} as const;

export const CAFE_MENU_CATEGORIES: CafeMenuCategoryMeta[] = [
  {
    id: 'hot-coffee',
    label: 'Hot Coffee',
    editorialNote: 'Freshly pulled espresso classics and velvety steamed milk pours.',
  },
  {
    id: 'cold-coffee',
    label: 'Cold Coffee',
    editorialNote: 'Chilled espresso blends layered over ice for warm resort afternoons.',
  },
  {
    id: 'tea',
    label: 'Tea',
    editorialNote: 'Aromatic steeped leaves and warm spiced infusions.',
  },
  {
    id: 'refreshing-beverages',
    label: 'Refreshing Beverages',
    editorialNote: 'Crisp sparkling botanicals and cool thirst-quenchers.',
  },
  {
    id: 'mocktails',
    label: 'Mocktails',
    editorialNote: 'Crafted zero-proof coolers muddled with fresh herbs and citrus.',
  },
  {
    id: 'fresh-juices',
    label: 'Fresh Juices',
    editorialNote: 'Pressed seasonal fruit pours served cold without artificial heaviness.',
  },
  {
    id: 'sandwiches',
    label: 'Sandwiches',
    editorialNote: 'Warm toasted sourdough and grilled panini fillings crafted to order.',
  },
  {
    id: 'burgers',
    label: 'Burgers',
    editorialNote: 'Hearty toasted brioche burgers layered with crisp greens and house sauces.',
  },
  {
    id: 'quick-bites',
    label: 'Quick Bites',
    editorialNote: 'Warm lounge plates meant for effortless afternoon sharing.',
  },
  {
    id: 'snacks',
    label: 'Snacks',
    editorialNote: 'Crisp golden bites paired cleanly with coffee or iced coolers.',
  },
  {
    id: 'desserts',
    label: 'Desserts',
    editorialNote: 'Rich chocolate pastries and sweet lounge treats.',
  },
  {
    id: 'bakery',
    label: 'Bakery Items',
    editorialNote: 'Flaky laminated butter croissants and warm oven-baked bakes.',
  },
];

/**
 * Independent Bit & Bits Café menu collection (strictly separate from the formal Restaurant menu).
 * Pre-populated with cohesive culinary photography and editable café descriptions.
 */
export const DEFAULT_CAFE_MENU_ITEMS: CafeMenuItem[] = [
  {
    id: 'cafe-hot-coffee-1',
    categoryId: 'hot-coffee',
    name: 'House Rosetta Cappuccino',
    description:
      'Double shot of freshly pulled espresso balanced under velvety micro-foamed milk and dusted lightly with cocoa—crafted for unhurried morning conversations.',
    price: null,
    dietary: 'veg',
    available: true,
    isSignature: true,
    imageSrc: '/src/assets/images/cafe_hot_espresso_1797239930444.jpg',
    imageAlt: 'Speckled ceramic cup of rosetta latte art cappuccino on warm walnut table at Bit & Bits Café',
    allergens: ['Dairy'],
  },
  {
    id: 'cafe-cold-coffee-1',
    categoryId: 'cold-coffee',
    name: 'Iced Layered Cold Brew Latte',
    description:
      'Slow-steeped dark roast espresso poured over crystal ice and chilled milk ribbons, delivering a smooth, refreshing finish for sunlit courtyard afternoons.',
    price: null,
    dietary: 'veg',
    available: true,
    isSignature: true,
    imageSrc: '/src/assets/images/cafe_cold_coffee_mocktail_1797239930112.jpg',
    imageAlt: 'Tall frosted glass of layered iced espresso latte on teakwood tray surrounded by indoor plants',
    allergens: ['Dairy'],
  },
  {
    id: 'cafe-tea-1',
    categoryId: 'tea',
    name: 'Whole-Leaf & Warm Spice Infusion',
    description:
      'Fragrant brewed tea leaves steeped gently to order and served hot in ceramic ware—comforting from early morning breezes through quiet twilight hours.',
    price: null,
    dietary: 'veg',
    available: true,
    isSignature: false,
    imageSrc: '/src/assets/images/cafe_hot_espresso_1797239930444.jpg',
    imageAlt: 'Warm stoneware cup served beside brass spoon on wooden café table',
  },
  {
    id: 'cafe-refreshing-1',
    categoryId: 'refreshing-beverages',
    name: 'Sparkling Citrus & Mint Cooler',
    description:
      'Chilled citrus wedges, garden mint leaves, and crisp sparkling water poured over ice for a bright, invigorating midday lift.',
    price: null,
    dietary: 'veg',
    available: true,
    isSignature: true,
    imageSrc: '/src/assets/images/cafe_cold_coffee_mocktail_1797239930112.jpg',
    imageAlt: 'Sparkling chilled citrus and fresh mint cooler in glass on teakwood tray',
  },
  {
    id: 'cafe-mocktail-1',
    categoryId: 'mocktails',
    name: 'Botanical Orchard Spritz',
    description:
      'Zero-proof lounge spritz blending fresh lime zest, crushed botanicals, and sparkling fizz over crushed ice with a fragrant mint crown.',
    price: null,
    dietary: 'veg',
    available: true,
    isSignature: false,
    imageSrc: '/src/assets/images/cafe_cold_coffee_mocktail_1797239930112.jpg',
    imageAlt: 'Chilled botanical mocktail garnished with orange slice and mint leaf',
  },
  {
    id: 'cafe-juice-1',
    categoryId: 'fresh-juices',
    name: 'Chilled Seasonal Citrus Press',
    description:
      'Cold-pressed seasonal fruit juice served crisp over ice with bright natural citrus notes and zero unnecessary heaviness.',
    price: null,
    dietary: 'veg',
    available: true,
    isSignature: false,
    imageSrc: '/src/assets/images/cafe_cold_coffee_mocktail_1797239930112.jpg',
    imageAlt: 'Fresh chilled citrus drink served on wooden café tray',
  },
  {
    id: 'cafe-sandwich-1',
    categoryId: 'sandwiches',
    name: 'Charred Sourdough Herb Panini',
    description:
      'Crusty artisan sourdough pressed golden with roasted bell peppers, tender spinach, and melted herbed cheese—lightly seasoned with cracked black pepper and sea salt.',
    price: null,
    dietary: 'veg',
    available: true,
    isSignature: true,
    imageSrc: '/src/assets/images/cafe_gourmet_sandwich_burger_1797239930877.jpg',
    imageAlt: 'Grilled sourdough panini with roasted peppers and melted cheese on stoneware plate',
    allergens: ['Gluten', 'Dairy'],
  },
  {
    id: 'cafe-burger-1',
    categoryId: 'burgers',
    name: 'Toasted Brioche Lounge Burger',
    description:
      'Glazed brioche bun layered with melted aged cheese, crisp garden greens, ripe tomato slices, and house relish—accompanied by crisp golden fries and creamy dip.',
    price: null,
    dietary: 'non-veg',
    available: true,
    isSignature: false,
    imageSrc: '/src/assets/images/cafe_gourmet_sandwich_burger_1797239930877.jpg',
    imageAlt: 'Brioche café burger with melted cheese and crisp fries on dark stoneware plate',
    allergens: ['Gluten', 'Dairy'],
  },
  {
    id: 'cafe-quick-bites-1',
    categoryId: 'quick-bites',
    name: 'Herbed Potato Wedges & Dip Board',
    description:
      'Hand-cut skin-on wedges tossed with fresh rosemary and sea salt, plated on a warm teak sharing board alongside garlic-herb aioli and spiced tomato chutney.',
    price: null,
    dietary: 'veg',
    available: true,
    isSignature: true,
    imageSrc: '/src/assets/images/cafe_quick_bites_platter_1797239931436.jpg',
    imageAlt: 'Herbed potato wedges and ceramic dip bowls on handcrafted teak serving board',
    allergens: ['Dairy'],
  },
  {
    id: 'cafe-snacks-1',
    categoryId: 'snacks',
    name: 'Crispy Golden Croquette Platter',
    description:
      'Light, crisp golden bites seasoned gently with garden herbs and served warm with three house-crafted dips for easy table sharing.',
    price: null,
    dietary: 'veg',
    available: true,
    isSignature: false,
    imageSrc: '/src/assets/images/cafe_quick_bites_platter_1797239931436.jpg',
    imageAlt: 'Crispy golden café croquettes served with house dips on wooden lounge table',
    allergens: ['Gluten', 'Dairy'],
  },
  {
    id: 'cafe-desserts-1',
    categoryId: 'desserts',
    name: 'Espresso Dark Chocolate Pastry Slice',
    description:
      'Rich layered dark chocolate sponge finished in glossy espresso-chocolate ganache and topped with whipped mocha cream—crafted to pair effortlessly with black coffee or cappuccino.',
    price: null,
    dietary: 'veg',
    available: true,
    isSignature: true,
    imageSrc: '/src/assets/images/cafe_bakery_desserts_1797239931422.jpg',
    imageAlt: 'Layered espresso dark chocolate pastry slice plated next to speckled ceramic coffee cup',
    allergens: ['Gluten', 'Dairy'],
  },
  {
    id: 'cafe-bakery-1',
    categoryId: 'bakery',
    name: 'Butter & Toasted Almond Croissants',
    description:
      'Golden laminated French-style butter croissants baked crisp and flaky—served classic or topped with toasted flaked almonds and light confectioners sugar.',
    price: null,
    dietary: 'veg',
    available: true,
    isSignature: true,
    imageSrc: '/src/assets/images/cafe_bakery_desserts_1797239931422.jpg',
    imageAlt: 'Flaky golden butter croissant and almond croissant on speckled ceramic plate',
    allergens: ['Gluten', 'Dairy', 'Tree Nuts'],
  },
];
