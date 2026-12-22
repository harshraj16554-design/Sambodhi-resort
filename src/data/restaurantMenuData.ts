export type DietaryLabel = 'veg' | 'non-veg' | 'unspecified';

export type RestaurantMenuCategoryId =
  | 'starters'
  | 'soups'
  | 'main-course'
  | 'indian'
  | 'continental'
  | 'chinese'
  | 'rice-breads'
  | 'desserts'
  | 'beverages';

export interface RestaurantMenuCategoryMeta {
  id: RestaurantMenuCategoryId;
  label: string;
  editorialNote: string;
}

export interface RestaurantMenuItem {
  id: string;
  categoryId: RestaurantMenuCategoryId;
  name: string;
  description: string;
  price: string | null;
  dietary: DietaryLabel;
  available: boolean;
  isSignature: boolean;
  isPlaceholder: boolean;
  imageSrc?: string;
  imageAlt: string;
  uploadSlotLabel: string;
  allergens?: string[];
}

/**
 * Authoritative configuration for the Restaurant digital menu.
 * Set `downloadableMenuUrl` only when an official Sambodhi Retreat Restaurant PDF
 * is hosted in /public/assets/ (for example, '/assets/sambodhi-restaurant-menu.pdf').
 */
export const RESTAURANT_MENU_CONFIG = {
  isMenuPublished: false,
  downloadableMenuUrl: '',
  downloadableMenuLabel: 'Download Restaurant Menu (PDF)',
  statusMessage:
    'Sample culinary descriptions are shown below alongside each dish photograph. Use Manage Menu & Dishes or click Edit on any card anytime to customise official names, descriptions, dietary labels, and ₹ tariffs.',
} as const;

export const RESTAURANT_MENU_CATEGORIES: RestaurantMenuCategoryMeta[] = [
  {
    id: 'starters',
    label: 'Starters',
    editorialNote: 'Appetizers and light bites prepared to open the meal.',
  },
  {
    id: 'soups',
    label: 'Soups',
    editorialNote: 'Warm broths and seasonal kitchen pours.',
  },
  {
    id: 'main-course',
    label: 'Main Course',
    editorialNote: 'Centerpiece plated entrées from the main kitchen.',
  },
  {
    id: 'indian',
    label: 'Indian Cuisine',
    editorialNote: 'Traditional regional and North Indian kitchen classics.',
  },
  {
    id: 'continental',
    label: 'Continental Cuisine',
    editorialNote: 'Contemporary European-inspired comfort plates.',
  },
  {
    id: 'chinese',
    label: 'Chinese Cuisine',
    editorialNote: 'Wok-tossed favourites and aromatic Asian selections.',
  },
  {
    id: 'rice-breads',
    label: 'Rice & Breads',
    editorialNote: 'Tandoor breads and fragrant rice accompaniments.',
  },
  {
    id: 'desserts',
    label: 'Desserts',
    editorialNote: 'Sweet finales plated for unhurried evenings.',
  },
  {
    id: 'beverages',
    label: 'Beverages',
    editorialNote: 'Refreshing non-alcoholic pours and table accompaniments.',
  },
];

/**
 * Editable restaurant menu entries with sample meal titles & culinary descriptions
 * matching each dish photograph so guests see rich menu detail while staff can update
 * official names, descriptions, and ₹ tariffs directly from the Menu Manager.
 */
export const DEFAULT_RESTAURANT_MENU_ITEMS: RestaurantMenuItem[] = [
  {
    id: 'dish-starter-1',
    categoryId: 'starters',
    name: 'Charred Tandoori Paneer Tikka',
    description:
      'Cottage cheese medallions marinated in hung curd, roasted cumin, and Kashmiri spices, char-grilled on skewers with sweet bell peppers and served with fresh mint-coriander chutney and pickled red shallots.',
    price: null,
    dietary: 'veg',
    available: true,
    isSignature: true,
    isPlaceholder: false,
    imageSrc: '/src/assets/images/restaurant_tandoor_starters_1797239142709.jpg',
    imageAlt: 'Charred tandoori skewers on matte charcoal ceramic with fresh mint chutney and pickled shallots',
    uploadSlotLabel: 'Starter Dish Photo · Culinary Preview',
    allergens: ['Dairy'],
  },
  {
    id: 'dish-soup-1',
    categoryId: 'soups',
    name: 'Roasted Tomato & Basil Velouté',
    description:
      'Slow-roasted vine tomatoes simmered gently with fresh garden basil and light cream, finished with a swirl of cold-pressed herb oil and warm toasted sourdough crostini.',
    price: null,
    dietary: 'veg',
    available: true,
    isSignature: false,
    isPlaceholder: false,
    imageSrc: '/src/assets/images/restaurant_artisan_soup_1797239143435.jpg',
    imageAlt: 'Warm roasted soup in speckled stoneware bowl with herb oil drizzle and toasted sourdough crostini',
    uploadSlotLabel: 'Soup Bowl Photo · Culinary Preview',
    allergens: ['Dairy', 'Gluten'],
  },
  {
    id: 'dish-main-1',
    categoryId: 'main-course',
    name: 'Herb-Crusted Grill with Velvety Jus',
    description:
      'Pan-seared herb-crusted entrée served over a smooth saffron-infused reduction, accompanied by charred broccolini, honey-roasted baby carrots, and blistered heirloom cherry tomatoes.',
    price: null,
    dietary: 'non-veg',
    available: true,
    isSignature: true,
    isPlaceholder: false,
    imageSrc: '/src/assets/images/restaurant_continental_plate_1797239143318.jpg',
    imageAlt: 'Plated multi-cuisine main course medallion with velvety herb sauce and roasted baby vegetables',
    uploadSlotLabel: 'Main Course Plate · Culinary Preview',
    allergens: ['Dairy', 'Gluten'],
  },
  {
    id: 'dish-indian-1',
    categoryId: 'indian',
    name: 'Slow-Simmered Royal Handi Curry',
    description:
      'Tender morsels slow-cooked in a rich, aromatic tomato and roasted spice gravy finished with julienned ginger, light cream, and fresh coriander—served alongside pomegranate raita and crisp pickled onions.',
    price: null,
    dietary: 'non-veg',
    available: true,
    isSignature: true,
    isPlaceholder: false,
    imageSrc: '/src/assets/images/restaurant_indian_course_1797239142410.jpg',
    imageAlt: 'North Indian slow-simmered curry in hammered brass bowl with saffron pulao and garlic butter naan',
    uploadSlotLabel: 'Indian Cuisine Dish · Culinary Preview',
    allergens: ['Dairy', 'Tree Nuts'],
  },
  {
    id: 'dish-continental-1',
    categoryId: 'continental',
    name: 'Thyme-Seared Medallion & Roasted Roots',
    description:
      'Contemporary European-style preparation seared with cracked pepper and fresh thyme, plated beside crisp seasonal greens, slow-roasted root vegetables, and warm herb butter sauce.',
    price: null,
    dietary: 'non-veg',
    available: true,
    isSignature: false,
    isPlaceholder: false,
    imageSrc: '/src/assets/images/restaurant_continental_plate_1797239143318.jpg',
    imageAlt: 'Contemporary Continental entrée served on ivory porcelain over warm walnut wood',
    uploadSlotLabel: 'Continental Plate · Culinary Preview',
    allergens: ['Dairy', 'Gluten'],
  },
  {
    id: 'dish-chinese-1',
    categoryId: 'chinese',
    name: 'Wok-Tossed Sesame Tofu & Greens',
    description:
      'Crisp golden tofu tossed over high flame with shiitake mushrooms, snow peas, tender broccoli florets, and toasted sesame seeds in a savoury garlic-soy glaze, paired with steamed fragrant rice.',
    price: null,
    dietary: 'veg',
    available: true,
    isSignature: true,
    isPlaceholder: false,
    imageSrc: '/src/assets/images/restaurant_chinese_wok_1797239144005.jpg',
    imageAlt: 'Wok-tossed gourmet Asian vegetables and sesame tofu in stoneware bowl alongside steamed rice',
    uploadSlotLabel: 'Chinese Dish Photo · Culinary Preview',
    allergens: ['Soy', 'Sesame'],
  },
  {
    id: 'dish-rice-breads-1',
    categoryId: 'rice-breads',
    name: 'Saffron Cashew Pulao & Garlic Butter Naan',
    description:
      'Long-grain aged basmati rice steamed with saffron strands, toasted cashews, and whole spices, served beside clay-oven blistered naan brushed with roasted garlic butter and fresh coriander.',
    price: null,
    dietary: 'veg',
    available: true,
    isSignature: false,
    isPlaceholder: false,
    imageSrc: '/src/assets/images/restaurant_indian_course_1797239142410.jpg',
    imageAlt: 'Fragrant saffron basmati pulao and warm blistered garlic naan served on teakwood',
    uploadSlotLabel: 'Rice & Breads Photo · Culinary Preview',
    allergens: ['Gluten', 'Dairy', 'Tree Nuts'],
  },
  {
    id: 'dish-desserts-1',
    categoryId: 'desserts',
    name: 'Dark Chocolate Tart & Saffron Cream',
    description:
      'Silky dark chocolate ganache tart edged with roasted pistachio crumble and crisp candied citrus, plated alongside a delicate saffron-infused cream quenelle.',
    price: null,
    dietary: 'veg',
    available: true,
    isSignature: false,
    isPlaceholder: false,
    imageSrc: '/src/assets/images/restaurant_dessert_beverage_1797239146107.jpg',
    imageAlt: 'Plated dark chocolate ganache tart with pistachio crumble and saffron cream quenelle',
    uploadSlotLabel: 'Dessert Plate Photo · Culinary Preview',
    allergens: ['Dairy', 'Gluten', 'Tree Nuts'],
  },
  {
    id: 'dish-beverages-1',
    categoryId: 'beverages',
    name: 'Spiced Citrus & Rosemary Cooler',
    description:
      'Refreshing hand-pressed citrus botanical cooler layered over crushed ice with a gentle infusion of warming spice and garnished with fresh garden rosemary.',
    price: null,
    dietary: 'veg',
    available: true,
    isSignature: false,
    isPlaceholder: false,
    imageSrc: '/src/assets/images/restaurant_dessert_beverage_1797239146107.jpg',
    imageAlt: 'Chilled citrus botanical mocktail with rosemary sprig in cut crystal glass at twilight',
    uploadSlotLabel: 'Table Beverage Photo · Culinary Preview',
  },
];
