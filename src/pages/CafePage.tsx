import { ChangeEvent, FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Coffee,
  Edit3,
  Expand,
  MapPin,
  Maximize2,
  Phone,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  Upload,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'motion/react';
import { MEDIA_REGISTRY } from '../data/mediaRegistry';
import { VERIFIED_CONTACT } from '../data/resortData';
import {
  CAFE_MENU_CATEGORIES,
  CAFE_MENU_CONFIG,
  DEFAULT_CAFE_MENU_ITEMS,
  type CafeDietaryLabel,
  type CafeMenuCategoryId,
  type CafeMenuItem,
} from '../data/cafeMenuData';
import { ResilientImage } from '../components/ResilientImage';
import {
  ClipRevealFrame,
  EditorialReveal,
  LineReveal,
  MagneticCTA,
  ParallaxFrame,
  WordReveal,
} from '../components/MotionPrimitives';

type CategoryFilter = 'all' | CafeMenuCategoryId;
type DietaryFilter = 'all' | CafeDietaryLabel;

interface CafeGalleryItem {
  id: string;
  eyebrow: string;
  title: string;
  caption: string;
  src: string;
  alt: string;
  layoutClass: string;
}

const CAFE_STORAGE_KEY = 'sambodhi_bit_bits_cafe_menu_v1';

const CAFE_GALLERY_ITEMS: CafeGalleryItem[] = [
  {
    id: 'gallery-bar-lounge',
    eyebrow: 'Bar Counter & Lounge',
    title: 'Handcrafted Teak Espresso Counter & Pendant Glow',
    caption:
      'Rich wooden counter framing espresso service, soft amber glass lighting, indoor potted palms, and comfortable lounge seating.',
    src: '/src/assets/images/cafe_bar_counter_lounge_1797239930341.jpg',
    alt: 'Bit & Bits Café teakwood espresso counter with warm pendant lamps, indoor palms, and relaxed table seating',
    layoutClass: 'lg:col-span-7 aspect-[16/10]',
  },
  {
    id: 'gallery-cappuccino',
    eyebrow: 'Hot Coffee',
    title: 'Speckled Ceramic Cappuccino & Walnut Grain',
    caption:
      'Velvety micro-foam rosetta latte art poured fresh into speckled stoneware over warm walnut wood.',
    src: '/src/assets/images/cafe_hot_espresso_1797239930444.jpg',
    alt: 'Freshly poured cappuccino with rosetta latte art on wooden table at Bit & Bits Café',
    layoutClass: 'lg:col-span-5 aspect-[4/3] lg:aspect-[10/9]',
  },
  {
    id: 'gallery-iced-coolers',
    eyebrow: 'Cold Brew & Coolers',
    title: 'Layered Iced Espresso & Sparkling Botanicals',
    caption:
      'Cold coffee over crystal ice paired with bright sparkling citrus coolers garnished with fresh mint leaves.',
    src: '/src/assets/images/cafe_cold_coffee_mocktail_1797239930112.jpg',
    alt: 'Iced espresso latte and citrus mint cooler on wooden tray beside indoor tropical greenery',
    layoutClass: 'lg:col-span-4 aspect-[4/3]',
  },
  {
    id: 'gallery-sandwiches',
    eyebrow: 'Sandwiches & Burgers',
    title: 'Pressed Sourdough Panini & Brioche Burger',
    caption:
      'Grilled sourdough sandwiches filled with roasted peppers and herbs served alongside toasted brioche burgers.',
    src: '/src/assets/images/cafe_gourmet_sandwich_burger_1797239930877.jpg',
    alt: 'Toasted sourdough panini sandwich and brioche burger served on ceramic plates over walnut table',
    layoutClass: 'lg:col-span-4 aspect-[4/3]',
  },
  {
    id: 'gallery-quick-bites',
    eyebrow: 'Quick Bites & Snacks',
    title: 'Teakwood Sharing Board & House Dips',
    caption:
      'Crisp herb-seasoned potato wedges and golden croquettes accompanied by three house-crafted dips.',
    src: '/src/assets/images/cafe_quick_bites_platter_1797239931436.jpg',
    alt: 'Warm teak serving board with crispy herb wedges, croquettes, and dipping sauces',
    layoutClass: 'lg:col-span-4 aspect-[4/3]',
  },
  {
    id: 'gallery-bakery-pastries',
    eyebrow: 'Bakery & Desserts',
    title: 'Flaky Croissants & Espresso Chocolate Pastry',
    caption:
      'Golden laminated butter croissants, toasted almond bakes, and rich espresso-glazed chocolate sponge.',
    src: '/src/assets/images/cafe_bakery_desserts_1797239931422.jpg',
    alt: 'Butter and almond croissants with espresso chocolate cake slice beside coffee mug and indoor plants',
    layoutClass: 'lg:col-span-6 aspect-[16/10]',
  },
  {
    id: 'gallery-teak-interior',
    eyebrow: 'Wood & Greenery',
    title: 'Timber Rafters, Cushioned Seating & Indoor Plants',
    caption:
      'The signature Bit & Bits Café atmosphere pairing warm natural timber textures, ambient pendants, and lush foliage.',
    src: MEDIA_REGISTRY.bitBitsCafe.src,
    alt: MEDIA_REGISTRY.bitBitsCafe.alt,
    layoutClass: 'lg:col-span-6 aspect-[16/10]',
  },
];

function CafeDietaryMark({ dietary }: { dietary: CafeDietaryLabel }) {
  if (dietary === 'veg') {
    return (
      <span
        className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.14em] text-[#285E3A] font-medium"
        title="Vegetarian"
      >
        <span
          aria-hidden="true"
          className="w-3.5 h-3.5 border border-[#285E3A] inline-flex items-center justify-center shrink-0"
        >
          <span className="w-1.5 h-1.5 bg-[#285E3A]" />
        </span>
        <span>Veg</span>
      </span>
    );
  }
  if (dietary === 'non-veg') {
    return (
      <span
        className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.14em] text-[#8E352E] font-medium"
        title="Non-Vegetarian"
      >
        <span
          aria-hidden="true"
          className="w-3.5 h-3.5 border border-[#8E352E] inline-flex items-center justify-center shrink-0"
        >
          <span className="w-1.5 h-1.5 bg-[#8E352E]" />
        </span>
        <span>Non-Veg</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.14em] text-[#5B4738]">
      <span
        aria-hidden="true"
        className="w-3.5 h-3.5 border border-[#5B4738]/40 inline-flex items-center justify-center shrink-0"
      />
      <span>Chef Note</span>
    </span>
  );
}

function loadStoredCafeMenu(): CafeMenuItem[] {
  if (typeof window === 'undefined') return DEFAULT_CAFE_MENU_ITEMS;
  try {
    const raw = window.localStorage.getItem(CAFE_STORAGE_KEY);
    if (!raw) return DEFAULT_CAFE_MENU_ITEMS;
    const parsed = JSON.parse(raw) as unknown;
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed as CafeMenuItem[];
    }
  } catch {
    // Graceful fallback if localStorage is unavailable or invalid
  }
  return DEFAULT_CAFE_MENU_ITEMS;
}

export function CafePage() {
  const reduceMotion = useReducedMotion();

  // Parallax hero motion (compositor properties only)
  const { scrollY } = useScroll();
  const heroBgY = useTransform(scrollY, [0, 800], reduceMotion ? ['0%', '0%'] : ['0%', '14%']);
  const heroScale = useTransform(scrollY, [0, 800], reduceMotion ? [1, 1] : [1.02, 1.09]);

  // Menu state
  const [cafeItems, setCafeItems] = useState<CafeMenuItem[]>(() => loadStoredCafeMenu());
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>('all');
  const [dietaryFilter, setDietaryFilter] = useState<DietaryFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [fullScreenMenuOpen, setFullScreenMenuOpen] = useState(false);

  // Menu Management state
  const [showManager, setShowManager] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formCategory, setFormCategory] = useState<CafeMenuCategoryId>('hot-coffee');
  const [formName, setFormName] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formPrice, setFormPrice] = useState('');
  const [formDietary, setFormDietary] = useState<CafeDietaryLabel>('veg');
  const [formAllergens, setFormAllergens] = useState('');
  const [formImageSrc, setFormImageSrc] = useState('');
  const [formImageAlt, setFormImageAlt] = useState('');
  const [formIsSignature, setFormIsSignature] = useState(false);
  const [formAvailable, setFormAvailable] = useState(true);
  const [managerMessage, setManagerMessage] = useState<string | null>(null);

  // Gallery Lightbox state
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const touchStartXRef = useRef<number | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(CAFE_STORAGE_KEY, JSON.stringify(cafeItems));
    } catch {
      // Ignore storage failures gracefully
    }
  }, [cafeItems]);

  const signatureItems = useMemo(() => {
    const marked = cafeItems.filter((item) => item.isSignature && item.available);
    return marked.length > 0 ? marked.slice(0, 6) : cafeItems.slice(0, 6);
  }, [cafeItems]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return cafeItems.filter((item) => {
      if (activeCategory !== 'all' && item.categoryId !== activeCategory) return false;
      if (dietaryFilter !== 'all' && item.dietary !== dietaryFilter) return false;
      if (q) {
        const catMeta = CAFE_MENU_CATEGORIES.find((c) => c.id === item.categoryId);
        const haystack = `${item.name} ${item.description} ${catMeta?.label ?? ''} ${(item.allergens ?? []).join(' ')}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [cafeItems, activeCategory, dietaryFilter, searchQuery]);

  const groupedCategories = useMemo(() => {
    return CAFE_MENU_CATEGORIES.map((category) => ({
      ...category,
      items: filteredItems.filter((item) => item.categoryId === category.id),
    })).filter((group) => group.items.length > 0);
  }, [filteredItems]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { all: cafeItems.length };
    for (const cat of CAFE_MENU_CATEGORIES) {
      counts[cat.id] = cafeItems.filter((item) => item.categoryId === cat.id).length;
    }
    return counts;
  }, [cafeItems]);

  const activeLightboxItem =
    lightboxIdx !== null ? CAFE_GALLERY_ITEMS[lightboxIdx] ?? null : null;

  useEffect(() => {
    if (lightboxIdx === null && !fullScreenMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxIdx(null);
        setFullScreenMenuOpen(false);
      } else if (lightboxIdx !== null && e.key === 'ArrowRight') {
        setLightboxIdx((i) =>
          i === null ? null : (i + 1) % CAFE_GALLERY_ITEMS.length
        );
      } else if (lightboxIdx !== null && e.key === 'ArrowLeft') {
        setLightboxIdx((i) =>
          i === null
            ? null
            : (i - 1 + CAFE_GALLERY_ITEMS.length) % CAFE_GALLERY_ITEMS.length
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxIdx, fullScreenMenuOpen]);

  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  };

  const resetForm = () => {
    setEditingId(null);
    setFormCategory(activeCategory === 'all' ? 'hot-coffee' : activeCategory);
    setFormName('');
    setFormDescription('');
    setFormPrice('');
    setFormDietary('veg');
    setFormAllergens('');
    setFormImageSrc('');
    setFormImageAlt('');
    setFormIsSignature(false);
    setFormAvailable(true);
  };

  const startEditingItem = (item: CafeMenuItem) => {
    setShowManager(true);
    setEditingId(item.id);
    setFormCategory(item.categoryId);
    setFormName(item.name);
    setFormDescription(item.description);
    setFormPrice(item.price ?? '');
    setFormDietary(item.dietary);
    setFormAllergens((item.allergens ?? []).join(', '));
    setFormImageSrc(item.imageSrc);
    setFormImageAlt(item.imageAlt);
    setFormIsSignature(item.isSignature);
    setFormAvailable(item.available);
    setManagerMessage(`Editing "${item.name}".`);
    scrollToSection('cafe-manager-panel');
  };

  const handleImageUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      setManagerMessage('Please upload an image under 2 MB or paste an image URL.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setFormImageSrc(reader.result);
        if (!formImageAlt && formName) {
          setFormImageAlt(`${formName} · Bit & Bits Café`);
        }
        setManagerMessage('Café product photograph loaded for preview.');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveItem = (e: FormEvent) => {
    e.preventDefault();
    const trimmedName = formName.trim();
    const trimmedDesc = formDescription.trim();
    if (!trimmedName || !trimmedDesc) {
      setManagerMessage('Please provide both an item name and description.');
      return;
    }

    const parsedAllergens = formAllergens
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const fallbackImage = '/src/assets/images/cafe_hot_espresso_1797239930444.jpg';
    const resolvedImage = formImageSrc.trim() || fallbackImage;
    const categoryLabel =
      CAFE_MENU_CATEGORIES.find((c) => c.id === formCategory)?.label ?? 'Café Item';

    if (editingId) {
      setCafeItems((prev) =>
        prev.map((item) =>
          item.id === editingId
            ? {
                ...item,
                categoryId: formCategory,
                name: trimmedName,
                description: trimmedDesc,
                price: formPrice.trim() || null,
                dietary: formDietary,
                available: formAvailable,
                isSignature: formIsSignature,
                imageSrc: resolvedImage,
                imageAlt: formImageAlt.trim() || `${trimmedName} at Bit & Bits Café`,
                allergens: parsedAllergens.length > 0 ? parsedAllergens : undefined,
              }
            : item
        )
      );
      setManagerMessage(`Updated "${trimmedName}" under ${categoryLabel}.`);
    } else {
      const newItem: CafeMenuItem = {
        id: `cafe-${Date.now().toString(36)}`,
        categoryId: formCategory,
        name: trimmedName,
        description: trimmedDesc,
        price: formPrice.trim() || null,
        dietary: formDietary,
        available: formAvailable,
        isSignature: formIsSignature,
        imageSrc: resolvedImage,
        imageAlt: formImageAlt.trim() || `${trimmedName} at Bit & Bits Café`,
        allergens: parsedAllergens.length > 0 ? parsedAllergens : undefined,
      };
      setCafeItems((prev) => [...prev, newItem]);
      setManagerMessage(`Added "${trimmedName}" to ${categoryLabel}.`);
    }

    resetForm();
  };

  const handleToggleAvailability = (id: string) => {
    setCafeItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, available: !item.available } : item
      )
    );
  };

  const handleDeleteItem = (id: string) => {
    setCafeItems((prev) => prev.filter((item) => item.id !== id));
    if (editingId === id) resetForm();
    setManagerMessage('Café item removed.');
  };

  const handleResetDefaults = () => {
    setCafeItems(DEFAULT_CAFE_MENU_ITEMS);
    resetForm();
    setManagerMessage('Restored default Bit & Bits Café items.');
  };

  return (
    <div className="bg-[#F5F1E8] text-[#292A25] overflow-x-clip">
      {/* =====================================================================
          1. CINEMATIC CAFÉ HERO
         ===================================================================== */}
      <section className="relative min-h-[94svh] flex flex-col justify-end pt-28 pb-12 sm:pb-16 overflow-hidden bg-[#1D1813] text-[#F5F1E8]">
        <motion.div
          style={reduceMotion ? undefined : { y: heroBgY, scale: heroScale }}
          className="absolute inset-[-3%] w-[106%] h-[108%] pointer-events-none"
        >
          <ResilientImage
            src="/src/assets/images/cafe_bar_counter_lounge_1797239930341.jpg"
            alt="Bit & Bits Café teakwood espresso bar counter, warm amber pendant lights, indoor greenery, and lounge seating"
            priority
            className="w-full h-full object-cover"
          />
        </motion.div>

        {/* Warm Wood & Forest Contrast Scrims */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#101E19] via-[#1D1813]/62 to-[#101E19]/45" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#101E19]/90 via-[#1D1813]/45 to-transparent" />

        <div className="relative z-10 max-w-[1440px] w-full mx-auto px-4 sm:px-8 space-y-8">
          {/* Breadcrumb */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#C6A66A]/22 pb-4">
            <nav
              aria-label="Breadcrumb"
              className="flex flex-wrap items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-[#D9D0BD]/85"
            >
              <Link to="/" className="hover:text-[#C6A66A] transition-colors">
                Home
              </Link>
              <ChevronRight
                className="w-3.5 h-3.5 text-[#C6A66A]/70 shrink-0"
                aria-hidden="true"
              />
              <Link
                to="/dining"
                className="hover:text-[#C6A66A] transition-colors"
              >
                Dining
              </Link>
              <ChevronRight
                className="w-3.5 h-3.5 text-[#C6A66A]/70 shrink-0"
                aria-hidden="true"
              />
              <span className="text-[#C6A66A]" aria-current="page">
                Bit &amp; Bits Café
              </span>
            </nav>

            <Link
              to="/dining"
              className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-[#D9D0BD]/85 hover:text-[#C6A66A] transition-colors whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Dining</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-end">
            <div className="lg:col-span-8 space-y-5">
              <div className="flex items-center gap-3">
                <span className="h-[1px] w-10 bg-[#C6A66A]" />
                <p className="text-[11px] uppercase tracking-[0.28em] text-[#C6A66A] font-medium">
                  BIT &amp; BITS CAFÉ
                </p>
              </div>

              <h1 className="font-editorial text-4xl sm:text-6xl lg:text-[4.5rem] text-[#F5F1E8] leading-[1.03] uppercase">
                <LineReveal
                  lines={['GOOD COFFEE.', 'GREAT CONVERSATIONS.']}
                />
              </h1>

              <EditorialReveal delay={0.14}>
                <p className="text-base sm:text-lg text-[#D9D0BD] max-w-2xl leading-relaxed">
                  A warm and welcoming café lounge for coffee, conversations and moments worth slowing down for.
                </p>
              </EditorialReveal>

              <EditorialReveal delay={0.22}>
                <div className="pt-2 flex flex-wrap items-center gap-4">
                  <MagneticCTA>
                    <button
                      type="button"
                      onClick={() => scrollToSection('cafe-menu')}
                      className="inline-flex items-center gap-3 px-7 py-4 bg-[#C6A66A] text-[#101E19] text-xs font-semibold uppercase tracking-[0.2em] hover:bg-[#d7ba84] transition-colors cursor-pointer"
                    >
                      <span>Explore Café Menu</span>
                      <ArrowDown className="w-4 h-4" />
                    </button>
                  </MagneticCTA>

                  <button
                    type="button"
                    onClick={() => scrollToSection('cafe-story')}
                    className="inline-flex items-center gap-2.5 px-6 py-4 border border-[#C6A66A]/55 text-[#F5F1E8] text-xs uppercase tracking-[0.18em] hover:border-[#C6A66A] hover:bg-[#172B22] transition-colors cursor-pointer"
                  >
                    <span>Discover the Café</span>
                    <ArrowRight className="w-4 h-4 text-[#C6A66A]" />
                  </button>
                </div>
              </EditorialReveal>
            </div>

            {/* Warm Wood Lounge Overview Box */}
            <div className="lg:col-span-4">
              <EditorialReveal delay={0.26}>
                <div className="bg-[#1D1813]/84 backdrop-blur-md border border-[#C6A66A]/40 p-6 sm:p-7 space-y-4">
                  <div className="flex items-center justify-between gap-4 border-b border-[#C6A66A]/25 pb-3">
                    <span className="text-[11px] uppercase tracking-[0.22em] text-[#C6A66A]">
                      Café Lounge · Dhanbad
                    </span>
                    <Coffee className="w-4 h-4 text-[#C6A66A]" />
                  </div>
                  <p className="font-editorial text-2xl sm:text-3xl text-[#F5F1E8] leading-snug">
                    Bit &amp; Bits Café
                  </p>
                  <p className="text-xs text-[#D9D0BD]/88 leading-relaxed">
                    Rich wooden textures, soft amber pendant lighting, lush indoor greenery, and a welcoming bar counter crafted for slow coffee breaks and unhurried conversation.
                  </p>
                  <p className="pt-1 border-t border-[#C6A66A]/20 text-[11px] uppercase tracking-[0.16em] text-[#D9D0BD]/75">
                    Coffee · Coolers · Bakery · Lounge Bites
                  </p>
                </div>
              </EditorialReveal>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          2. CAFÉ STORY SECTION
         ===================================================================== */}
      <section
        id="cafe-story"
        className="py-20 sm:py-28 bg-[#F5F1E8] text-[#292A25] scroll-mt-20"
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            <div className="lg:col-span-5 space-y-7">
              <EditorialReveal>
                <div className="flex items-center gap-3">
                  <span className="h-[1px] w-8 bg-[#C6A66A]" />
                  <p className="text-[11px] uppercase tracking-[0.26em] text-[#8E6F36] font-medium">
                    01 · Café Atmosphere
                  </p>
                </div>
              </EditorialReveal>

              <h2 className="font-editorial text-4xl sm:text-5xl text-[#101E19] leading-[1.06] uppercase">
                <WordReveal text="A LITTLE PAUSE, BEAUTIFULLY SERVED." />
              </h2>

              <EditorialReveal delay={0.1}>
                <div className="space-y-4 text-sm sm:text-base text-[#3A352E] leading-relaxed">
                  <p>
                    Inside Bit &amp; Bits Café, time slows down around rich natural timber textures, soft amber pendant glow, and lush indoor plants overlooking quiet resort paths. Designed as an inviting contemporary café lounge within Sambodhi Retreat, it bridges relaxed afternoon ease with warm, unhurried hospitality.
                  </p>
                  <p>
                    Whether stepping in for an espresso beside the wooden bar counter, catching up over cold brews and crisp café sandwiches, or settling into a quiet corner with fresh bakery treats, every detail encourages lingering a little longer.
                  </p>
                </div>
              </EditorialReveal>

              <EditorialReveal delay={0.18}>
                <div className="border-t border-[#292A25]/15 pt-6 grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.2em] text-[#8E6F36]">
                      Design Character
                    </p>
                    <p className="mt-1.5 font-editorial text-xl text-[#101E19]">
                      Wood, Light &amp; Foliage
                    </p>
                    <p className="mt-1 text-xs text-[#3A352E] leading-relaxed">
                      Warm timber grain, calm pendant lamps, and indoor greenery woven throughout.
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.2em] text-[#8E6F36]">
                      Lounge Rhythm
                    </p>
                    <p className="mt-1.5 font-editorial text-xl text-[#101E19]">
                      Unhurried Conversations
                    </p>
                    <p className="mt-1 text-xs text-[#3A352E] leading-relaxed">
                      Welcoming coffee and light bite service for both resort guests and day visitors.
                    </p>
                  </div>
                </div>
              </EditorialReveal>
            </div>

            <div className="lg:col-span-7">
              <ClipRevealFrame className="border border-[#5A3D28]/20 bg-white p-3 sm:p-4">
                <ParallaxFrame className="aspect-[16/10]">
                  <ResilientImage
                    src={MEDIA_REGISTRY.bitBitsCafe.src}
                    alt="Warm teakwood interior, indoor greenery, and ambient pendant lights at Bit & Bits Café"
                    className="w-full h-full object-cover"
                  />
                </ParallaxFrame>
                <div className="pt-4 pb-1 px-1 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#3A352E]">
                  <span className="font-medium text-[#101E19]">
                    Bit &amp; Bits Café · Wooden Pavilion &amp; Indoor Greenery
                  </span>
                  <span className="text-[11px] uppercase tracking-[0.16em] text-[#8E6F36]">
                    Sambodhi Retreat · Dhanbad
                  </span>
                </div>
              </ClipRevealFrame>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          3. SIGNATURE COFFEE & FOOD SHOWCASE
         ===================================================================== */}
      <section className="py-20 sm:py-28 bg-[#1F1A15] text-[#F5F1E8] border-y border-[#C6A66A]/20">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end border-b border-[#C6A66A]/20 pb-10">
            <div className="lg:col-span-7 space-y-4">
              <div className="flex items-center gap-3">
                <span className="h-[1px] w-8 bg-[#C6A66A]" />
                <p className="text-[11px] uppercase tracking-[0.26em] text-[#C6A66A] font-medium">
                  02 · Signature Coffee &amp; Plates
                </p>
              </div>
              <h2 className="font-editorial text-4xl sm:text-5xl text-[#F5F1E8] leading-[1.06] uppercase">
                <WordReveal text="MADE FOR THE MOMENTS BETWEEN EVERYTHING." />
              </h2>
            </div>

            <div className="lg:col-span-5">
              <EditorialReveal>
                <p className="text-sm sm:text-base text-[#D9D0BD]/88 leading-relaxed">
                  Warm espresso pours, iced botanical coolers, toasted sourdough paninis, crisp café sharing boards, and flaky oven-baked pastries—all customisable from the Café Menu editor below.
                </p>
              </EditorialReveal>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {signatureItems.map((item) => {
              const catLabel =
                CAFE_MENU_CATEGORIES.find((c) => c.id === item.categoryId)?.label ??
                'Café Selection';

              return (
                <article
                  key={item.id}
                  className="border border-[#C6A66A]/25 bg-[#2A221A] flex flex-col justify-between"
                >
                  <div>
                    <div className="aspect-[4/3] border-b border-[#C6A66A]/20 overflow-hidden bg-[#181410]">
                      <ResilientImage
                        src={item.imageSrc}
                        alt={item.imageAlt}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="p-6 space-y-3">
                      <div className="flex items-center justify-between gap-2 text-[11px] uppercase tracking-[0.18em] text-[#C6A66A]">
                        <span>{catLabel}</span>
                        <span className="tabular-nums text-[#F5F1E8]">
                          {item.price ? item.price : 'Lounge Menu'}
                        </span>
                      </div>

                      <h3 className="font-editorial text-2xl text-[#F5F1E8] leading-snug">
                        {item.name}
                      </h3>

                      <p className="text-xs sm:text-sm text-[#D9D0BD]/82 leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  </div>

                  <div className="px-6 py-4 border-t border-[#C6A66A]/20 flex items-center justify-between gap-3">
                    <span className="text-[11px] uppercase tracking-[0.14em] text-[#D9D0BD]/80">
                      {item.dietary === 'veg'
                        ? 'Vegetarian'
                        : item.dietary === 'non-veg'
                          ? 'Non-Vegetarian'
                          : 'Café Selection'}
                    </span>

                    <button
                      type="button"
                      onClick={() => startEditingItem(item)}
                      className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.16em] text-[#C6A66A] hover:text-[#F5F1E8] transition-colors cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Edit Item</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* =====================================================================
          4. COMPLETE INTERACTIVE CAFÉ MENU
         ===================================================================== */}
      <section
        id="cafe-menu"
        className="py-20 sm:py-28 bg-[#F5F1E8] text-[#292A25] scroll-mt-20"
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-10">
          {/* Header */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-[#292A25]/15 pb-8">
            <div className="space-y-3 max-w-2xl">
              <div className="flex items-center gap-3">
                <span className="h-[1px] w-8 bg-[#C6A66A]" />
                <p className="text-[11px] uppercase tracking-[0.26em] text-[#8E6F36] font-medium">
                  03 · Digital Café Menu
                </p>
              </div>
              <h2 className="font-editorial text-4xl sm:text-5xl text-[#101E19] leading-[1.06] uppercase">
                <WordReveal text="THE CAFÉ MENU" />
              </h2>
              <p className="text-sm text-[#3A352E] leading-relaxed">
                Dedicated strictly to Bit &amp; Bits Café beverages, espresso pours, refreshing coolers, sandwiches, burgers, snacks, desserts, and baked goods.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setFullScreenMenuOpen(true)}
                className="inline-flex items-center gap-2 px-5 py-3 border border-[#101E19] text-[#101E19] text-[11px] uppercase tracking-[0.18em] hover:bg-[#101E19] hover:text-[#F5F1E8] transition-colors cursor-pointer"
              >
                <Maximize2 className="w-3.5 h-3.5" />
                <span>Full-Screen Menu View</span>
              </button>

              <button
                type="button"
                onClick={() => setShowManager((prev) => !prev)}
                aria-expanded={showManager}
                className={`inline-flex items-center gap-2 px-5 py-3 text-[11px] uppercase tracking-[0.18em] transition-colors cursor-pointer ${
                  showManager
                    ? 'bg-[#1F1A15] text-[#F5F1E8]'
                    : 'border border-[#5A3D28]/30 bg-white text-[#101E19] hover:border-[#101E19]'
                }`}
              >
                <Plus className="w-3.5 h-3.5 text-[#8E6F36]" />
                <span>{showManager ? 'Close Menu Editor' : 'Manage Café Menu'}</span>
              </button>
            </div>
          </div>

          {/* Editable Workspace Banner */}
          {!CAFE_MENU_CONFIG.isMenuPublished && (
            <div className="border border-[#C6A66A]/45 bg-[#EFE9DC] p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1 max-w-3xl">
                <p className="text-[11px] uppercase tracking-[0.2em] text-[#8E6F36] font-medium">
                  Sample Café Descriptions · Editable Menu Workspace
                </p>
                <p className="text-xs sm:text-sm text-[#3A352E] leading-relaxed">
                  {CAFE_MENU_CONFIG.statusMessage}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowManager(true);
                  scrollToSection('cafe-manager-panel');
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#1F1A15] text-[#F5F1E8] text-[11px] uppercase tracking-[0.18em] hover:bg-[#332920] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5 text-[#C6A66A]" />
                <span>Customise Café Menu</span>
              </button>
            </div>
          )}

          {/* Search & Dietary Controls */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="relative flex-1 max-w-md">
              <Search
                className="w-4 h-4 text-[#5B4738]/75 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search coffee, coolers, snacks, bakery..."
                aria-label="Search café menu items"
                className="w-full pl-10 pr-4 py-3 bg-white border border-[#292A25]/18 text-sm text-[#101E19] placeholder:text-[#5B4738]/55 focus:outline-none focus:border-[#C6A66A]"
              />
            </div>

            <div
              role="group"
              aria-label="Filter café items by dietary label"
              className="flex flex-wrap items-center gap-1.5 border border-[#292A25]/15 bg-white p-1"
            >
              {(
                [
                  { id: 'all', label: 'All Items' },
                  { id: 'veg', label: 'Vegetarian' },
                  { id: 'non-veg', label: 'Non-Vegetarian' },
                ] as const
              ).map((option) => {
                const active = dietaryFilter === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setDietaryFilter(option.id)}
                    className={`px-3.5 py-2 text-[11px] uppercase tracking-[0.15em] transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-[#1F1A15] text-[#F5F1E8]'
                        : 'text-[#3A352E] hover:text-[#101E19]'
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Mobile-Friendly Horizontal Scroll / Desktop Wrap Category Tabs */}
          <div
            role="tablist"
            aria-label="Bit & Bits Café menu categories"
            className="flex items-center gap-2 overflow-x-auto pb-3 border-b border-[#292A25]/15 lg:flex-wrap"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeCategory === 'all'}
              onClick={() => setActiveCategory('all')}
              className={`px-4 py-2.5 text-[11px] uppercase tracking-[0.16em] border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                activeCategory === 'all'
                  ? 'bg-[#1F1A15] text-[#F5F1E8] border-[#1F1A15]'
                  : 'bg-white text-[#3A352E] border-[#292A25]/15 hover:border-[#101E19] hover:text-[#101E19]'
              }`}
            >
              <span>All Categories</span>
              <span className="ml-2 opacity-70 tabular-nums">({categoryCounts.all ?? 0})</span>
            </button>

            {CAFE_MENU_CATEGORIES.map((category) => {
              const active = activeCategory === category.id;
              return (
                <button
                  key={category.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveCategory(category.id)}
                  className={`px-4 py-2.5 text-[11px] uppercase tracking-[0.16em] border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#1F1A15] text-[#F5F1E8] border-[#1F1A15]'
                      : 'bg-white text-[#3A352E] border-[#292A25]/15 hover:border-[#101E19] hover:text-[#101E19]'
                  }`}
                >
                  <span>{category.label}</span>
                  <span className="ml-2 opacity-70 tabular-nums">
                    ({categoryCounts[category.id] ?? 0})
                  </span>
                </button>
              );
            })}
          </div>

          {/* Interactive Café Menu Manager */}
          {showManager && (
            <div
              id="cafe-manager-panel"
              className="bg-[#1F1A15] text-[#F5F1E8] border border-[#C6A66A]/40 p-6 sm:p-8 space-y-6 scroll-mt-24"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#C6A66A]/20 pb-4">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.22em] text-[#C6A66A]">
                    Bit &amp; Bits Café Editor · Saved Locally in Browser
                  </p>
                  <h3 className="font-editorial text-2xl sm:text-3xl text-[#F5F1E8] mt-1">
                    {editingId ? 'Edit Café Item' : 'Add New Café Beverage or Dish'}
                  </h3>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={handleResetDefaults}
                    className="inline-flex items-center gap-1.5 px-4 py-2 border border-[#C6A66A]/40 text-[11px] uppercase tracking-[0.15em] text-[#D9D0BD] hover:border-[#C6A66A] hover:text-[#F5F1E8] transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset Café Defaults</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowManager(false)}
                    aria-label="Close Café Menu Manager"
                    className="w-9 h-9 border border-[#C6A66A]/40 inline-flex items-center justify-center text-[#F5F1E8] hover:border-[#C6A66A] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {managerMessage && (
                <p className="text-xs text-[#C6A66A] bg-[#2A221A] border border-[#C6A66A]/30 px-4 py-2.5">
                  {managerMessage}
                </p>
              )}

              <form onSubmit={handleSaveItem} className="grid grid-cols-1 md:grid-cols-12 gap-5">
                <div className="md:col-span-4 space-y-1.5">
                  <label
                    htmlFor="cafe-category"
                    className="block text-[11px] uppercase tracking-[0.16em] text-[#D9D0BD]"
                  >
                    Category
                  </label>
                  <select
                    id="cafe-category"
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value as CafeMenuCategoryId)}
                    className="w-full px-3.5 py-2.5 bg-[#2A221A] border border-[#C6A66A]/35 text-sm text-[#F5F1E8] focus:outline-none focus:border-[#C6A66A]"
                  >
                    {CAFE_MENU_CATEGORIES.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="md:col-span-5 space-y-1.5">
                  <label
                    htmlFor="cafe-item-name"
                    className="block text-[11px] uppercase tracking-[0.16em] text-[#D9D0BD]"
                  >
                    Item Name *
                  </label>
                  <input
                    id="cafe-item-name"
                    type="text"
                    required
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="Enter café drink or snack title"
                    className="w-full px-3.5 py-2.5 bg-[#2A221A] border border-[#C6A66A]/35 text-sm text-[#F5F1E8] placeholder:text-[#D9D0BD]/45 focus:outline-none focus:border-[#C6A66A]"
                  />
                </div>

                <div className="md:col-span-3 space-y-1.5">
                  <label
                    htmlFor="cafe-item-price"
                    className="block text-[11px] uppercase tracking-[0.16em] text-[#D9D0BD]"
                  >
                    Price (Optional)
                  </label>
                  <input
                    id="cafe-item-price"
                    type="text"
                    value={formPrice}
                    onChange={(e) => setFormPrice(e.target.value)}
                    placeholder="e.g. ₹240"
                    className="w-full px-3.5 py-2.5 bg-[#2A221A] border border-[#C6A66A]/35 text-sm text-[#F5F1E8] placeholder:text-[#D9D0BD]/45 focus:outline-none focus:border-[#C6A66A]"
                  />
                </div>

                <div className="md:col-span-8 space-y-1.5">
                  <label
                    htmlFor="cafe-item-desc"
                    className="block text-[11px] uppercase tracking-[0.16em] text-[#D9D0BD]"
                  >
                    Description *
                  </label>
                  <textarea
                    id="cafe-item-desc"
                    rows={2}
                    required
                    value={formDescription}
                    onChange={(e) => setFormDescription(e.target.value)}
                    placeholder="Brew style, flavour notes, or ingredients..."
                    className="w-full px-3.5 py-2.5 bg-[#2A221A] border border-[#C6A66A]/35 text-sm text-[#F5F1E8] placeholder:text-[#D9D0BD]/45 focus:outline-none focus:border-[#C6A66A]"
                  />
                </div>

                <div className="md:col-span-4 space-y-1.5">
                  <label
                    htmlFor="cafe-dietary"
                    className="block text-[11px] uppercase tracking-[0.16em] text-[#D9D0BD]"
                  >
                    Dietary Indicator
                  </label>
                  <select
                    id="cafe-dietary"
                    value={formDietary}
                    onChange={(e) => setFormDietary(e.target.value as CafeDietaryLabel)}
                    className="w-full px-3.5 py-2.5 bg-[#2A221A] border border-[#C6A66A]/35 text-sm text-[#F5F1E8] focus:outline-none focus:border-[#C6A66A]"
                  >
                    <option value="veg">Vegetarian</option>
                    <option value="non-veg">Non-Vegetarian</option>
                    <option value="unspecified">Unspecified</option>
                  </select>
                </div>

                <div className="md:col-span-4 space-y-1.5">
                  <label
                    htmlFor="cafe-allergens"
                    className="block text-[11px] uppercase tracking-[0.16em] text-[#D9D0BD]"
                  >
                    Optional Allergen Notes
                  </label>
                  <input
                    id="cafe-allergens"
                    type="text"
                    value={formAllergens}
                    onChange={(e) => setFormAllergens(e.target.value)}
                    placeholder="e.g. Dairy, Gluten, Tree Nuts"
                    className="w-full px-3.5 py-2.5 bg-[#2A221A] border border-[#C6A66A]/35 text-sm text-[#F5F1E8] placeholder:text-[#D9D0BD]/45 focus:outline-none focus:border-[#C6A66A]"
                  />
                </div>

                <div className="md:col-span-4 space-y-1.5">
                  <label
                    htmlFor="cafe-image-url"
                    className="block text-[11px] uppercase tracking-[0.16em] text-[#D9D0BD]"
                  >
                    Product Photo Path / URL
                  </label>
                  <input
                    id="cafe-image-url"
                    type="text"
                    value={formImageSrc}
                    onChange={(e) => setFormImageSrc(e.target.value)}
                    placeholder="/src/assets/images/... or upload"
                    className="w-full px-3.5 py-2.5 bg-[#2A221A] border border-[#C6A66A]/35 text-sm text-[#F5F1E8] placeholder:text-[#D9D0BD]/45 focus:outline-none focus:border-[#C6A66A]"
                  />
                </div>

                <div className="md:col-span-4 space-y-1.5">
                  <span className="block text-[11px] uppercase tracking-[0.16em] text-[#D9D0BD]">
                    Or Upload Product Image
                  </span>
                  <label className="w-full px-3.5 py-2.5 bg-[#2A221A] border border-dashed border-[#C6A66A]/55 text-xs text-[#C6A66A] inline-flex items-center justify-center gap-2 cursor-pointer hover:border-[#C6A66A]">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Choose Photo (&lt; 2 MB)</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="sr-only"
                    />
                  </label>
                </div>

                <div className="md:col-span-12 flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-[#C6A66A]/20">
                  <div className="flex flex-wrap items-center gap-6 text-xs text-[#D9D0BD]">
                    <label className="inline-flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formIsSignature}
                        onChange={(e) => setFormIsSignature(e.target.checked)}
                        className="accent-[#C6A66A]"
                      />
                      <span>Feature in Signature Café Showcase</span>
                    </label>

                    <label className="inline-flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formAvailable}
                        onChange={(e) => setFormAvailable(e.target.checked)}
                        className="accent-[#C6A66A]"
                      />
                      <span>Currently Available</span>
                    </label>
                  </div>

                  <div className="flex items-center gap-3">
                    {editingId && (
                      <button
                        type="button"
                        onClick={resetForm}
                        className="px-5 py-2.5 border border-[#C6A66A]/40 text-xs uppercase tracking-[0.16em] text-[#D9D0BD] hover:text-[#F5F1E8] cursor-pointer"
                      >
                        Cancel Edit
                      </button>
                    )}
                    <button
                      type="submit"
                      className="px-6 py-2.5 bg-[#C6A66A] text-[#101E19] text-xs font-semibold uppercase tracking-[0.18em] hover:bg-[#d7ba84] transition-colors cursor-pointer"
                    >
                      {editingId ? 'Save Changes' : 'Add to Café Menu'}
                    </button>
                  </div>
                </div>
              </form>
            </div>
          )}

          {/* Grouped Café Menu Cards */}
          {groupedCategories.length === 0 ? (
            <div className="border border-[#292A25]/15 bg-white p-10 text-center space-y-3">
              <p className="font-editorial text-2xl text-[#101E19]">
                No café items match your current filter.
              </p>
              <p className="text-xs text-[#3A352E]">
                Clear your search or choose another category tab to browse Bit &amp; Bits Café selections.
              </p>
              <button
                type="button"
                onClick={() => {
                  setActiveCategory('all');
                  setDietaryFilter('all');
                  setSearchQuery('');
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#1F1A15] text-[#F5F1E8] text-[11px] uppercase tracking-[0.16em] cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="space-y-12">
              {groupedCategories.map((group) => (
                <div key={group.id} className="space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-[#292A25]/18 pb-3">
                    <div>
                      <h3 className="font-editorial text-2xl sm:text-3xl text-[#101E19]">
                        {group.label}
                      </h3>
                      <p className="text-xs text-[#3A352E] mt-0.5">
                        {group.editorialNote}
                      </p>
                    </div>
                    <span className="text-[11px] uppercase tracking-[0.18em] text-[#8E6F36] tabular-nums">
                      {group.items.length} {group.items.length === 1 ? 'Selection' : 'Selections'}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {group.items.map((item) => (
                      <article
                        key={item.id}
                        className={`border border-[#5A3D28]/16 bg-white p-5 sm:p-6 flex flex-col justify-between gap-4 transition-colors ${
                          !item.available ? 'opacity-65' : ''
                        }`}
                      >
                        <div className="flex items-start gap-4">
                          <div className="w-28 h-24 shrink-0 border border-[#5A3D28]/15 overflow-hidden bg-[#1F1A15]">
                            <ResilientImage
                              src={item.imageSrc}
                              alt={item.imageAlt}
                              className="w-full h-full object-cover"
                            />
                          </div>

                          <div className="flex-1 min-w-0 space-y-2">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <CafeDietaryMark dietary={item.dietary} />
                              <span className="text-sm font-medium text-[#101E19] tabular-nums">
                                {item.price ? item.price : 'Lounge Menu'}
                              </span>
                            </div>

                            <h4 className="font-editorial text-xl sm:text-2xl text-[#101E19] leading-snug">
                              {item.name}
                            </h4>

                            <p className="text-xs sm:text-sm text-[#3A352E] leading-relaxed">
                              {item.description}
                            </p>

                            {item.allergens && item.allergens.length > 0 && (
                              <p className="text-[11px] text-[#8E6F36]">
                                Allergen Note: {item.allergens.join(', ')}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="pt-3 border-t border-[#292A25]/10 flex flex-wrap items-center justify-between gap-2 text-[11px] uppercase tracking-[0.15em]">
                          <div className="flex items-center gap-3 text-[#3A352E]">
                            <span>
                              {item.available ? 'Available' : 'Currently Unavailable'}
                            </span>
                            {item.isSignature && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="text-[#8E6F36]">Signature Favourite</span>
                              </>
                            )}
                          </div>

                          <div className="flex items-center gap-3">
                            <button
                              type="button"
                              onClick={() => handleToggleAvailability(item.id)}
                              className="text-[#3A352E] hover:text-[#101E19] cursor-pointer"
                            >
                              {item.available ? 'Mark Off' : 'Mark On'}
                            </button>
                            <button
                              type="button"
                              onClick={() => startEditingItem(item)}
                              className="inline-flex items-center gap-1 text-[#8E6F36] hover:text-[#101E19] cursor-pointer"
                            >
                              <Edit3 className="w-3 h-3" />
                              <span>Edit</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteItem(item.id)}
                              aria-label={`Delete ${item.name}`}
                              className="text-[#8E352E] hover:opacity-80 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* =====================================================================
          5. CAFÉ SEATING & LOUNGE (IMAGE-LED INTERIOR COMPOSITION)
         ===================================================================== */}
      <section className="py-20 sm:py-28 bg-[#EFE9DC] text-[#292A25] border-t border-[#292A25]/10">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end border-b border-[#292A25]/15 pb-10">
            <div className="lg:col-span-7 space-y-4">
              <div className="flex items-center gap-3">
                <span className="h-[1px] w-8 bg-[#C6A66A]" />
                <p className="text-[11px] uppercase tracking-[0.26em] text-[#8E6F36] font-medium">
                  04 · Interiors &amp; Seating
                </p>
              </div>
              <h2 className="font-editorial text-4xl sm:text-5xl text-[#101E19] leading-[1.06] uppercase">
                <WordReveal text="SETTLE IN. STAY A LITTLE LONGER." />
              </h2>
            </div>

            <div className="lg:col-span-5">
              <EditorialReveal>
                <p className="text-sm sm:text-base text-[#3A352E] leading-relaxed">
                  Crafted around a polished teak bar counter, cushioned wooden lounge chairs, soft pendant lights, and lush potted greenery—Bit &amp; Bits Café invites easy afternoon pauses and natural conversation.
                </p>
              </EditorialReveal>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* Large Primary Lounge Frame */}
            <div className="lg:col-span-7 space-y-6">
              <ClipRevealFrame className="border border-[#5A3D28]/18 bg-white p-3 sm:p-4">
                <div className="aspect-[16/10] overflow-hidden">
                  <ResilientImage
                    src="/src/assets/images/cafe_bar_counter_lounge_1797239930341.jpg"
                    alt="Warm teakwood café bar counter, cushioned wooden seating, and sunlit tropical plant views"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="pt-4 px-2 pb-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.2em] text-[#8E6F36]">
                      Espresso Bar Counter &amp; Lounge
                    </p>
                    <h3 className="font-editorial text-2xl text-[#101E19] mt-0.5">
                      Warm Wooden Counter &amp; Sunlit Garden Windows
                    </h3>
                  </div>
                </div>
              </ClipRevealFrame>
            </div>

            {/* Supporting Close-Ups & Editorial Details */}
            <div className="lg:col-span-5 space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-6">
                <ClipRevealFrame delay={0.1} className="border border-[#5A3D28]/18 bg-white p-3">
                  <div className="aspect-[16/10] overflow-hidden">
                    <ResilientImage
                      src={MEDIA_REGISTRY.bitBitsCafe.src}
                      alt="Bit & Bits Café table setting with timber rafters, amber lights, and greenery"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="pt-3 px-1 pb-1">
                    <p className="text-[11px] uppercase tracking-[0.18em] text-[#8E6F36]">
                      Soft Ambient Light &amp; Plants
                    </p>
                    <p className="font-editorial text-xl text-[#101E19] mt-0.5">
                      Stone Tables &amp; Teakwood Chairs
                    </p>
                  </div>
                </ClipRevealFrame>

                <ClipRevealFrame delay={0.18} className="border border-[#5A3D28]/18 bg-white p-3">
                  <div className="aspect-[16/10] overflow-hidden">
                    <ResilientImage
                      src="/src/assets/images/cafe_hot_espresso_1797239930444.jpg"
                      alt="Close-up espresso cup on dark wood café table with ambient indoor greenery"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="pt-3 px-1 pb-1">
                    <p className="text-[11px] uppercase tracking-[0.18em] text-[#8E6F36]">
                      Table Details
                    </p>
                    <p className="font-editorial text-xl text-[#101E19] mt-0.5">
                      Handcrafted Stoneware &amp; Warm Wood Textures
                    </p>
                  </div>
                </ClipRevealFrame>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          6. CAFÉ MOMENTS GALLERY & LIGHTBOX
         ===================================================================== */}
      <section className="py-20 sm:py-28 bg-[#F5F1E8] text-[#292A25] border-t border-[#292A25]/10">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-12">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-[#292A25]/15 pb-8">
            <div className="space-y-3 max-w-2xl">
              <div className="flex items-center gap-3">
                <span className="h-[1px] w-8 bg-[#C6A66A]" />
                <p className="text-[11px] uppercase tracking-[0.26em] text-[#8E6F36] font-medium">
                  05 · Café Moments Gallery
                </p>
              </div>
              <h2 className="font-editorial text-4xl sm:text-5xl text-[#101E19] leading-[1.06] uppercase">
                <WordReveal text="COFFEE, PASTRIES & WARM WOOD LIGHT." />
              </h2>
            </div>

            <p className="text-xs sm:text-sm text-[#3A352E] max-w-md leading-relaxed">
              Click any café frame to explore high-resolution coffee, cold beverage, snack, pastry, and wooden lounge photography in fullscreen.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8">
            {CAFE_GALLERY_ITEMS.map((item, idx) => (
              <div
                key={item.id}
                className={`${item.layoutClass} group relative overflow-hidden border border-[#5A3D28]/15 bg-[#1F1A15]`}
              >
                <button
                  type="button"
                  onClick={() => setLightboxIdx(idx)}
                  aria-label={`Open fullscreen gallery view: ${item.title}`}
                  className="w-full h-full block text-left relative cursor-pointer focus-visible:outline-2 focus-visible:outline-[#C6A66A]"
                >
                  <ResilientImage
                    src={item.src}
                    alt={item.alt}
                    className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1D1813]/92 via-[#1D1813]/22 to-transparent" />

                  <div className="absolute top-4 right-4 w-10 h-10 bg-[#1D1813]/82 border border-[#C6A66A]/45 text-[#F5F1E8] inline-flex items-center justify-center opacity-90 group-hover:opacity-100 group-hover:border-[#C6A66A] transition-all">
                    <Expand className="w-4 h-4" />
                  </div>

                  <div className="absolute inset-x-0 bottom-0 p-5 sm:p-7">
                    <div className="space-y-1 max-w-xl">
                      <p className="text-[11px] uppercase tracking-[0.2em] text-[#C6A66A]">
                        {item.eyebrow}
                      </p>
                      <h3 className="font-editorial text-2xl sm:text-3xl text-[#F5F1E8]">
                        {item.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-[#D9D0BD]/85 leading-relaxed">
                        {item.caption}
                      </p>
                    </div>
                  </div>
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          7. CAFÉ EXPERIENCE SECTION
         ===================================================================== */}
      <section className="py-20 sm:py-28 bg-[#172B22] text-[#F5F1E8] border-t border-[#C6A66A]/20">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            <div className="lg:col-span-6">
              <ClipRevealFrame className="border border-[#C6A66A]/28 bg-[#101E19] p-3 sm:p-4">
                <div className="aspect-[4/3] overflow-hidden">
                  <ResilientImage
                    src="/src/assets/images/cafe_bakery_desserts_1797239931422.jpg"
                    alt="Warm coffee cup paired with butter and almond croissants beside indoor plants at Bit & Bits Café"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="pt-4 pb-1 px-1 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#D9D0BD]/80">
                  <span className="text-[#F5F1E8] font-medium">
                    Quiet Morning Pauses &amp; Afternoon Lounge Moments
                  </span>
                  <span className="text-[11px] uppercase tracking-[0.16em] text-[#C6A66A]">
                    Bit &amp; Bits Café · Dhanbad
                  </span>
                </div>
              </ClipRevealFrame>
            </div>

            <div className="lg:col-span-6 space-y-6">
              <EditorialReveal>
                <div className="flex items-center gap-3">
                  <span className="h-[1px] w-8 bg-[#C6A66A]" />
                  <p className="text-[11px] uppercase tracking-[0.26em] text-[#C6A66A] font-medium">
                    06 · Lounge Philosophy
                  </p>
                </div>
              </EditorialReveal>

              <h2 className="font-editorial text-4xl sm:text-5xl text-[#F5F1E8] leading-[1.06] uppercase">
                <WordReveal text="MORE THAN A CUP OF COFFEE." />
              </h2>

              <EditorialReveal delay={0.1}>
                <p className="text-base sm:text-lg text-[#D9D0BD] leading-relaxed max-w-xl">
                  From a quiet coffee break to a relaxed conversation, Bit &amp; Bits Café creates space for simple moments to become memorable.
                </p>
              </EditorialReveal>

              <EditorialReveal delay={0.18}>
                <div className="border-t border-[#C6A66A]/22 pt-6 grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs text-[#D9D0BD]/85">
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.18em] text-[#C6A66A]">
                      Resort Hospitality
                    </p>
                    <p className="mt-1.5 leading-relaxed">
                      Warm, attentive lounge service nestled alongside gardens and quiet cottages.
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.18em] text-[#C6A66A]">
                      Full Dining Next Door
                    </p>
                    <p className="mt-1.5 leading-relaxed">
                      Pair your afternoon café break with evening multi-cuisine dining at{' '}
                      <Link
                        to="/dining/restaurant"
                        className="underline underline-offset-4 text-[#F5F1E8] hover:text-[#C6A66A]"
                      >
                        The Restaurant
                      </Link>
                      .
                    </p>
                  </div>
                </div>
              </EditorialReveal>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          8. FINAL CTA SECTION
         ===================================================================== */}
      <section className="py-24 sm:py-32 bg-[#101E19] text-[#F5F1E8] border-t border-[#C6A66A]/20">
        <div className="max-w-[1140px] mx-auto px-4 sm:px-8 text-center space-y-7">
          <EditorialReveal>
            <div className="inline-flex items-center gap-3">
              <span className="h-[1px] w-8 bg-[#C6A66A]" />
              <span className="text-[11px] uppercase tracking-[0.28em] text-[#C6A66A]">
                Bit &amp; Bits Café · Sambodhi Retreat
              </span>
              <span className="h-[1px] w-8 bg-[#C6A66A]" />
            </div>
          </EditorialReveal>

          <h2 className="font-editorial text-4xl sm:text-6xl text-[#F5F1E8] leading-[1.05] uppercase">
            <WordReveal text="YOUR NEXT COFFEE MOMENT STARTS HERE." />
          </h2>

          <EditorialReveal delay={0.14}>
            <div className="pt-3 flex flex-wrap items-center justify-center gap-4">
              <MagneticCTA>
                <Link
                  to="/dining/restaurant"
                  className="inline-flex items-center gap-3 px-7 py-4 bg-[#C6A66A] text-[#101E19] text-xs font-semibold uppercase tracking-[0.2em] hover:bg-[#d7ba84] transition-colors"
                >
                  <UtensilsCrossed className="w-4 h-4" />
                  <span>Explore Restaurant</span>
                </Link>
              </MagneticCTA>

              <Link
                to="/dining/dining-experience"
                className="inline-flex items-center gap-2.5 px-7 py-4 border border-[#C6A66A]/55 text-[#F5F1E8] text-xs uppercase tracking-[0.18em] hover:border-[#C6A66A] hover:bg-[#172B22] transition-colors"
              >
                <span>Discover Dining Experiences</span>
                <ArrowRight className="w-4 h-4 text-[#C6A66A]" />
              </Link>

              <Link
                to="/contact"
                className="inline-flex items-center gap-2.5 px-7 py-4 border border-[#D9D0BD]/35 text-[#D9D0BD] text-xs uppercase tracking-[0.18em] hover:border-[#C6A66A] hover:text-[#F5F1E8] transition-colors"
              >
                <span>Contact Us</span>
                <ArrowRight className="w-4 h-4 text-[#C6A66A]" />
              </Link>
            </div>
          </EditorialReveal>

          <div className="pt-8 border-t border-[#C6A66A]/18 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-xs text-[#D9D0BD]/75">
            <span className="inline-flex items-center gap-2">
              <MapPin className="w-3.5 h-3.5 text-[#C6A66A]" />
              <span>{VERIFIED_CONTACT.dhanbad.address}</span>
            </span>
            <a
              href={VERIFIED_CONTACT.dhanbad.phoneHref}
              className="inline-flex items-center gap-2 hover:text-[#C6A66A] transition-colors tabular-nums"
            >
              <Phone className="w-3.5 h-3.5 text-[#C6A66A]" />
              <span>{VERIFIED_CONTACT.dhanbad.phone}</span>
            </a>
          </div>
        </div>
      </section>

      {/* =====================================================================
          OPTIONAL FULL-SCREEN MENU VIEW MODAL
         ===================================================================== */}
      {fullScreenMenuOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Bit & Bits Café Full-Screen Menu"
          className="fixed inset-0 z-50 bg-[#1D1813]/98 backdrop-blur-md text-[#F5F1E8] flex flex-col"
        >
          <div className="max-w-[1440px] w-full mx-auto px-4 sm:px-8 py-5 border-b border-[#C6A66A]/25 flex items-center justify-between gap-4">
            <div>
              <p className="text-[11px] uppercase tracking-[0.24em] text-[#C6A66A]">
                Bit &amp; Bits Café · Sambodhi Retreat
              </p>
              <h3 className="font-editorial text-2xl sm:text-3xl text-[#F5F1E8]">
                THE CAFÉ MENU BOARD
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setFullScreenMenuOpen(false)}
              aria-label="Close Full-Screen Menu View"
              className="w-11 h-11 border border-[#C6A66A]/45 inline-flex items-center justify-center text-[#F5F1E8] hover:border-[#C6A66A] hover:bg-[#2A221A] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-4 sm:px-8 py-8">
            <div className="max-w-[1440px] mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {CAFE_MENU_CATEGORIES.map((category) => {
                const itemsInCategory = cafeItems.filter(
                  (i) => i.categoryId === category.id && i.available
                );
                if (itemsInCategory.length === 0) return null;
                return (
                  <div
                    key={category.id}
                    className="border border-[#C6A66A]/25 bg-[#2A221A]/75 p-6 space-y-4"
                  >
                    <div className="border-b border-[#C6A66A]/20 pb-3">
                      <h4 className="font-editorial text-2xl text-[#C6A66A]">
                        {category.label}
                      </h4>
                      <p className="text-xs text-[#D9D0BD]/75 mt-0.5">
                        {category.editorialNote}
                      </p>
                    </div>
                    <ul className="space-y-4">
                      {itemsInCategory.map((item) => (
                        <li key={item.id} className="space-y-1">
                          <div className="flex items-baseline justify-between gap-3">
                            <span className="font-medium text-sm text-[#F5F1E8]">
                              {item.name}
                            </span>
                            <span className="text-xs text-[#C6A66A] tabular-nums shrink-0">
                              {item.price ? item.price : 'Lounge Menu'}
                            </span>
                          </div>
                          <p className="text-xs text-[#D9D0BD]/75 leading-relaxed">
                            {item.description}
                          </p>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          FULLSCREEN GALLERY LIGHTBOX (ESC / ARROWS / TOUCH SWIPE)
         ===================================================================== */}
      {activeLightboxItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeLightboxItem.title}
          onTouchStart={(e) => {
            touchStartXRef.current = e.touches[0]?.clientX ?? null;
          }}
          onTouchEnd={(e) => {
            if (touchStartXRef.current === null) return;
            const endX = e.changedTouches[0]?.clientX ?? touchStartXRef.current;
            const delta = endX - touchStartXRef.current;
            if (delta > 50) {
              setLightboxIdx((i) =>
                i === null
                  ? null
                  : (i - 1 + CAFE_GALLERY_ITEMS.length) % CAFE_GALLERY_ITEMS.length
              );
            } else if (delta < -50) {
              setLightboxIdx((i) =>
                i === null ? null : (i + 1) % CAFE_GALLERY_ITEMS.length
              );
            }
            touchStartXRef.current = null;
          }}
          className="fixed inset-0 z-50 bg-[#0B1410]/96 backdrop-blur-md flex flex-col justify-between p-4 sm:p-8 text-[#F5F1E8]"
        >
          <div className="max-w-[1440px] w-full mx-auto flex items-center justify-between gap-4">
            <div className="space-y-0.5">
              <p className="text-[11px] uppercase tracking-[0.22em] text-[#C6A66A]">
                {activeLightboxItem.eyebrow} ·{' '}
                <span className="tabular-nums">
                  {(lightboxIdx ?? 0) + 1} / {CAFE_GALLERY_ITEMS.length}
                </span>
              </p>
              <h3 className="font-editorial text-xl sm:text-2xl text-[#F5F1E8]">
                {activeLightboxItem.title}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setLightboxIdx(null)}
              aria-label="Close fullscreen gallery"
              className="w-11 h-11 border border-[#C6A66A]/45 inline-flex items-center justify-center text-[#F5F1E8] hover:border-[#C6A66A] hover:bg-[#172B22] transition-colors cursor-pointer shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="max-w-[1280px] w-full mx-auto my-auto py-4 flex items-center justify-center">
            <div className="relative w-full max-h-[72vh] aspect-[16/10] overflow-hidden border border-[#C6A66A]/25 bg-[#101E19]">
              <ResilientImage
                src={activeLightboxItem.src}
                alt={activeLightboxItem.alt}
                priority
                className="w-full h-full object-contain bg-[#0B1410]"
              />
            </div>
          </div>

          <div className="max-w-[1440px] w-full mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-[#C6A66A]/20 pt-4">
            <p className="text-xs sm:text-sm text-[#D9D0BD] max-w-2xl">
              {activeLightboxItem.caption}
            </p>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() =>
                  setLightboxIdx((i) =>
                    i === null
                      ? null
                      : (i - 1 + CAFE_GALLERY_ITEMS.length) % CAFE_GALLERY_ITEMS.length
                  )
                }
                aria-label="Previous café photograph"
                className="w-10 h-10 border border-[#C6A66A]/40 inline-flex items-center justify-center text-[#F5F1E8] hover:border-[#C6A66A] cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() =>
                  setLightboxIdx((i) =>
                    i === null ? null : (i + 1) % CAFE_GALLERY_ITEMS.length
                  )
                }
                aria-label="Next café photograph"
                className="w-10 h-10 border border-[#C6A66A]/40 inline-flex items-center justify-center text-[#F5F1E8] hover:border-[#C6A66A] cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
