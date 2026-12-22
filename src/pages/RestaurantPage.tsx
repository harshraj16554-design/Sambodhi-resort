import { ChangeEvent, FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Camera,
  ChevronLeft,
  ChevronRight,
  Coffee,
  Download,
  Edit3,
  Expand,
  MapPin,
  Phone,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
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
  DEFAULT_RESTAURANT_MENU_ITEMS,
  RESTAURANT_MENU_CATEGORIES,
  RESTAURANT_MENU_CONFIG,
  type DietaryLabel,
  type RestaurantMenuCategoryId,
  type RestaurantMenuItem,
} from '../data/restaurantMenuData';
import { ResilientImage } from '../components/ResilientImage';
import {
  ClipRevealFrame,
  EditorialReveal,
  LineReveal,
  MagneticCTA,
  ParallaxFrame,
  WordReveal,
} from '../components/MotionPrimitives';

interface RestaurantPageProps {
  onOpenBooking: (preselectedRoom?: string) => void;
}

type CategoryFilter = 'all' | RestaurantMenuCategoryId;
type DietaryFilter = 'all' | DietaryLabel;

interface GalleryPhotoItem {
  id: string;
  eyebrow: string;
  title: string;
  caption: string;
  src: string;
  alt: string;
  aspectClass: string;
}

const MENU_STORAGE_KEY = 'sambodhi_restaurant_menu_v3';

const VERIFIED_DINING_GALLERY: GalleryPhotoItem[] = [
  {
    id: 'dining-pavilion-table',
    eyebrow: 'Indoor Pavilion · Two-Person Table Setting',
    title: 'Stone Dining Table, Stemware & Timber Architecture',
    caption:
      'Authentic view of the Sambodhi Retreat dining pavilion with warm amber glass pendants, pitched timber rafters, cushioned teak seating, and two-person stone table service.',
    src: MEDIA_REGISTRY.bitBitsCafe.src,
    alt: 'Indoor dining table set for two with plates, wine glasses, timber rafters, and warm amber lighting at Sambodhi Retreat',
    aspectClass: 'lg:col-span-7 aspect-[16/10]',
  },
  {
    id: 'twilight-courtyard-pavilion',
    eyebrow: 'Resort Architecture · Evening Glow',
    title: 'Twilight Courtyard & Timber Pavilion Terrace',
    caption:
      'Open-air evening atmosphere across the Dhanbad sanctuary courtyard linking resort gardens, poolside reflections, and indoor dining.',
    src: MEDIA_REGISTRY.heroMain.src,
    alt: 'Twilight view of Sambodhi Retreat timber dining pavilion and calm palm-fringed courtyard',
    aspectClass: 'lg:col-span-5 aspect-[4/3] lg:aspect-[10/9]',
  },
  {
    id: 'group-lawn-dining',
    eyebrow: 'Celebrations & Group Arrangements',
    title: 'Lantern-Lit Lawn & Group Banquet Tables',
    caption:
      'Manicured outdoor lawns arranged on enquiry for milestone family dinners, group dining gatherings, and private celebration evenings.',
    src: MEDIA_REGISTRY.grandLawnEvents.src,
    alt: 'Outdoor banquet tables illuminated by warm lanterns on manicured lawns at Sambodhi Retreat',
    aspectClass: 'lg:col-span-12 aspect-[21/9]',
  },
];

function DietarySquareMark({ dietary }: { dietary: DietaryLabel }) {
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
    <span className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.14em] text-[#344536]/80">
      <span
        aria-hidden="true"
        className="w-3.5 h-3.5 border border-[#344536]/40 inline-flex items-center justify-center shrink-0"
      />
      <span>Dietary Label Pending</span>
    </span>
  );
}

function loadStoredMenu(): RestaurantMenuItem[] {
  if (typeof window === 'undefined') return DEFAULT_RESTAURANT_MENU_ITEMS;
  try {
    const raw = window.localStorage.getItem(MENU_STORAGE_KEY);
    if (!raw) return DEFAULT_RESTAURANT_MENU_ITEMS;
    const parsed = JSON.parse(raw) as unknown;
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed as RestaurantMenuItem[];
    }
  } catch {
    // Fallback cleanly if storage is unavailable or malformed
  }
  return DEFAULT_RESTAURANT_MENU_ITEMS;
}

export function RestaurantPage({ onOpenBooking }: RestaurantPageProps) {
  const reduceMotion = useReducedMotion();

  // Hero scroll parallax (compositor-only transform)
  const { scrollY } = useScroll();
  const heroBgY = useTransform(scrollY, [0, 800], reduceMotion ? ['0%', '0%'] : ['0%', '14%']);
  const heroScale = useTransform(scrollY, [0, 800], reduceMotion ? [1, 1] : [1.02, 1.09]);

  // Menu state & interactive filters
  const [menuItems, setMenuItems] = useState<RestaurantMenuItem[]>(() => loadStoredMenu());
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>('all');
  const [dietaryFilter, setDietaryFilter] = useState<DietaryFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Menu Management panel state
  const [showManager, setShowManager] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formCategory, setFormCategory] = useState<RestaurantMenuCategoryId>('starters');
  const [formName, setFormName] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formPrice, setFormPrice] = useState('');
  const [formDietary, setFormDietary] = useState<DietaryLabel>('veg');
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
      window.localStorage.setItem(MENU_STORAGE_KEY, JSON.stringify(menuItems));
    } catch {
      // Ignore storage quota / private mode failures gracefully
    }
  }, [menuItems]);

  const signatureItems = useMemo(() => {
    const marked = menuItems.filter((item) => item.isSignature && item.available);
    return marked.length > 0 ? marked : menuItems.slice(0, 4);
  }, [menuItems]);

  const filteredMenuItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return menuItems.filter((item) => {
      if (activeCategory !== 'all' && item.categoryId !== activeCategory) return false;
      if (dietaryFilter !== 'all' && item.dietary !== dietaryFilter) return false;
      if (q) {
        const catMeta = RESTAURANT_MENU_CATEGORIES.find((c) => c.id === item.categoryId);
        const haystack = `${item.name} ${item.description} ${catMeta?.label ?? ''} ${(item.allergens ?? []).join(' ')}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [menuItems, activeCategory, dietaryFilter, searchQuery]);

  const groupedMenuCategories = useMemo(() => {
    return RESTAURANT_MENU_CATEGORIES.map((category) => ({
      ...category,
      items: filteredMenuItems.filter((item) => item.categoryId === category.id),
    })).filter((group) => group.items.length > 0);
  }, [filteredMenuItems]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { all: menuItems.length };
    for (const cat of RESTAURANT_MENU_CATEGORIES) {
      counts[cat.id] = menuItems.filter((i) => i.categoryId === cat.id).length;
    }
    return counts;
  }, [menuItems]);

  // Combine verified property dining photos with unique culinary dish photos for Lightbox navigation
  const galleryPhotos = useMemo<GalleryPhotoItem[]>(() => {
    const seenSources = new Set<string>(VERIFIED_DINING_GALLERY.map((item) => item.src));
    const dishPhotos: GalleryPhotoItem[] = [];

    for (const item of menuItems) {
      const src = item.imageSrc?.trim();
      if (!src || seenSources.has(src)) continue;
      seenSources.add(src);
      dishPhotos.push({
        id: `dish-${item.id}`,
        eyebrow: `${
          RESTAURANT_MENU_CATEGORIES.find((c) => c.id === item.categoryId)?.label ?? 'Culinary'
        } · Multi-Cuisine Highlight`,
        title: item.name,
        caption: item.description || item.imageAlt,
        src,
        alt: item.imageAlt || item.name,
        aspectClass: 'lg:col-span-4 aspect-[4/3]',
      });
    }

    return [...VERIFIED_DINING_GALLERY, ...dishPhotos];
  }, [menuItems]);

  const activeLightboxItem =
    lightboxIdx !== null ? galleryPhotos[lightboxIdx] ?? null : null;

  useEffect(() => {
    if (lightboxIdx === null || galleryPhotos.length === 0) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxIdx(null);
      } else if (e.key === 'ArrowRight') {
        setLightboxIdx((i) => (i === null ? null : (i + 1) % galleryPhotos.length));
      } else if (e.key === 'ArrowLeft') {
        setLightboxIdx((i) =>
          i === null ? null : (i - 1 + galleryPhotos.length) % galleryPhotos.length
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxIdx, galleryPhotos.length]);

  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  };

  const resetForm = () => {
    setEditingId(null);
    setFormCategory(activeCategory === 'all' ? 'starters' : activeCategory);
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

  const startEditingItem = (item: RestaurantMenuItem) => {
    setShowManager(true);
    setEditingId(item.id);
    setFormCategory(item.categoryId);
    setFormName(item.isPlaceholder ? '' : item.name);
    setFormDescription(item.isPlaceholder ? '' : item.description);
    setFormPrice(item.price ?? '');
    setFormDietary(item.dietary);
    setFormAllergens((item.allergens ?? []).join(', '));
    setFormImageSrc(item.imageSrc ?? '');
    setFormImageAlt(item.imageAlt);
    setFormIsSignature(item.isSignature);
    setFormAvailable(item.available);
    setManagerMessage(
      item.isPlaceholder
        ? `Replacing editable slot (${item.uploadSlotLabel}). Enter verified dish details below.`
        : `Editing "${item.name}".`
    );
    scrollToSection('menu-manager-panel');
  };

  const handleDishImageUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      setManagerMessage('Please select an image smaller than 2 MB or paste a hosted image URL.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setFormImageSrc(reader.result);
        if (!formImageAlt && formName) {
          setFormImageAlt(`${formName} served at Sambodhi Retreat Restaurant`);
        }
        setManagerMessage('Dish image loaded for preview.');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveMenuItem = (e: FormEvent) => {
    e.preventDefault();
    const trimmedName = formName.trim();
    const trimmedDesc = formDescription.trim();
    if (!trimmedName || !trimmedDesc) {
      setManagerMessage('Please enter both a dish name and description before saving.');
      return;
    }

    const parsedAllergens = formAllergens
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const trimmedPrice = formPrice.trim() || null;
    const categoryLabel =
      RESTAURANT_MENU_CATEGORIES.find((c) => c.id === formCategory)?.label ?? 'Dish';

    if (editingId) {
      setMenuItems((prev) =>
        prev.map((item) =>
          item.id === editingId
            ? {
                ...item,
                categoryId: formCategory,
                name: trimmedName,
                description: trimmedDesc,
                price: trimmedPrice,
                dietary: formDietary,
                available: formAvailable,
                isSignature: formIsSignature,
                isPlaceholder: false,
                imageSrc: formImageSrc.trim() || undefined,
                imageAlt: formImageAlt.trim() || `${trimmedName} · Sambodhi Retreat Restaurant`,
                allergens: parsedAllergens.length > 0 ? parsedAllergens : undefined,
              }
            : item
        )
      );
      setManagerMessage(`Updated "${trimmedName}" in ${categoryLabel}.`);
    } else {
      const newItem: RestaurantMenuItem = {
        id: `dish-${Date.now().toString(36)}`,
        categoryId: formCategory,
        name: trimmedName,
        description: trimmedDesc,
        price: trimmedPrice,
        dietary: formDietary,
        available: formAvailable,
        isSignature: formIsSignature,
        isPlaceholder: false,
        imageSrc: formImageSrc.trim() || undefined,
        imageAlt: formImageAlt.trim() || `${trimmedName} · Sambodhi Retreat Restaurant`,
        uploadSlotLabel: `${categoryLabel} Photo · Upload-Ready Slot`,
        allergens: parsedAllergens.length > 0 ? parsedAllergens : undefined,
      };
      setMenuItems((prev) => [...prev, newItem]);
      setManagerMessage(`Added "${trimmedName}" to ${categoryLabel}.`);
    }

    resetForm();
  };

  const handleToggleAvailability = (id: string) => {
    setMenuItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, available: !item.available } : item
      )
    );
  };

  const handleDeleteItem = (id: string) => {
    setMenuItems((prev) => prev.filter((item) => item.id !== id));
    if (editingId === id) resetForm();
    setManagerMessage('Menu entry removed.');
  };

  const handleResetDefaults = () => {
    setMenuItems(DEFAULT_RESTAURANT_MENU_ITEMS);
    resetForm();
    setManagerMessage('Restored default verified placeholder menu structure.');
  };

  return (
    <div className="bg-[#F5F1E8] text-[#292A25] overflow-x-clip">
      {/* =====================================================================
          SECTION 1 — CINEMATIC RESTAURANT HERO
         ===================================================================== */}
      <section className="relative min-h-[94svh] flex flex-col justify-end pt-28 pb-12 sm:pb-16 overflow-hidden bg-[#101E19] text-[#F5F1E8]">
        <motion.div
          style={reduceMotion ? undefined : { y: heroBgY, scale: heroScale }}
          className="absolute inset-[-3%] w-[106%] h-[108%] pointer-events-none"
        >
          <ResilientImage
            src={MEDIA_REGISTRY.bitBitsCafe.src}
            alt="Sambodhi Retreat Restaurant dining pavilion with warm timber ceiling, amber pendants, and two-person stone dining tables"
            priority
            className="w-full h-full object-cover"
          />
        </motion.div>

        {/* Measured Contrast Scrims */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#101E19] via-[#101E19]/64 to-[#101E19]/52" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#101E19]/92 via-[#101E19]/48 to-transparent" />

        <div className="relative z-10 max-w-[1440px] w-full mx-auto px-4 sm:px-8 space-y-8">
          {/* Breadcrumb */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#C6A66A]/20 pb-4">
            <nav
              aria-label="Breadcrumb"
              className="flex flex-wrap items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-[#D9D0BD]/80"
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
                The Restaurant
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
                  THE RESTAURANT
                </p>
              </div>

              <h1 className="font-editorial text-4xl sm:text-6xl lg:text-[4.5rem] text-[#F5F1E8] leading-[1.03] uppercase">
                <LineReveal
                  lines={['A TABLE SET FOR', 'SOMETHING SPECIAL.']}
                />
              </h1>

              <EditorialReveal delay={0.14}>
                <p className="text-base sm:text-lg text-[#D9D0BD] max-w-2xl leading-relaxed">
                  Discover a thoughtfully prepared multi-cuisine dining experience, where quality ingredients and warm hospitality come together.
                </p>
              </EditorialReveal>

              <EditorialReveal delay={0.22}>
                <div className="pt-2 flex flex-wrap items-center gap-4">
                  <MagneticCTA>
                    <button
                      type="button"
                      onClick={() => scrollToSection('restaurant-menu')}
                      className="inline-flex items-center gap-3 px-7 py-4 bg-[#C6A66A] text-[#101E19] text-xs font-semibold uppercase tracking-[0.2em] hover:bg-[#d7ba84] transition-colors cursor-pointer"
                    >
                      <span>Explore Our Menu</span>
                      <ArrowDown className="w-4 h-4" />
                    </button>
                  </MagneticCTA>

                  <button
                    type="button"
                    onClick={() => scrollToSection('restaurant-story')}
                    className="inline-flex items-center gap-2.5 px-6 py-4 border border-[#C6A66A]/55 text-[#F5F1E8] text-xs uppercase tracking-[0.18em] hover:border-[#C6A66A] hover:bg-[#172B22] transition-colors cursor-pointer"
                  >
                    <span>Discover the Experience</span>
                    <ArrowRight className="w-4 h-4 text-[#C6A66A]" />
                  </button>
                </div>
              </EditorialReveal>
            </div>

            {/* Dining Summary Card */}
            <div className="lg:col-span-4">
              <EditorialReveal delay={0.26}>
                <div className="bg-[#101E19]/84 backdrop-blur-md border border-[#C6A66A]/35 p-6 sm:p-7 space-y-4">
                  <div className="flex items-center justify-between gap-4 border-b border-[#C6A66A]/20 pb-3">
                    <span className="text-[11px] uppercase tracking-[0.22em] text-[#C6A66A]">
                      Multi-Cuisine Resort Dining
                    </span>
                    <UtensilsCrossed className="w-4 h-4 text-[#C6A66A]" />
                  </div>
                  <p className="font-editorial text-2xl sm:text-3xl text-[#F5F1E8] leading-snug">
                    The Restaurant
                  </p>
                  <p className="text-xs text-[#D9D0BD]/85 leading-relaxed">
                    Multi-cuisine kitchen and welcoming teakwood pavilion serving unhurried meals for overnight cottage guests, visiting diners, and private group occasions off NH-2, Dhanbad.
                  </p>
                  <p className="pt-1 border-t border-[#C6A66A]/20 text-[11px] uppercase tracking-[0.16em] text-[#D9D0BD]/75">
                    Resident Guests &amp; Visiting Diners Welcome
                  </p>
                </div>
              </EditorialReveal>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 2 — RESTAURANT STORY
         ===================================================================== */}
      <section
        id="restaurant-story"
        className="py-20 sm:py-28 bg-[#F5F1E8] text-[#292A25] scroll-mt-20"
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            <div className="lg:col-span-5 space-y-7">
              <EditorialReveal>
                <div className="flex items-center gap-3">
                  <span className="h-[1px] w-8 bg-[#C6A66A]" />
                  <p className="text-[11px] uppercase tracking-[0.26em] text-[#8E6F36] font-medium">
                    01 · Culinary Philosophy
                  </p>
                </div>
              </EditorialReveal>

              <h2 className="font-editorial text-4xl sm:text-5xl text-[#101E19] leading-[1.06] uppercase">
                <WordReveal text="THE ART OF GOOD FOOD, BEAUTIFULLY SERVED." />
              </h2>

              <EditorialReveal delay={0.1}>
                <div className="space-y-4 text-sm sm:text-base text-[#344536] leading-relaxed">
                  <p>
                    At Sambodhi Retreat, dining is shaped around the unhurried comfort of multi-cuisine Indian, Continental, and Chinese cooking—prepared carefully to order for families, couples, business travellers, and celebratory gatherings.
                  </p>
                  <p>
                    Our food and beverage team pairs attentive table service with relaxed resort hospitality, ensuring guests feel genuinely looked after from quiet midday lunches to unhurried evening meals without stiff formality.
                  </p>
                </div>
              </EditorialReveal>

              <EditorialReveal delay={0.18}>
                <div className="border-t border-[#292A25]/15 pt-6 grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.2em] text-[#8E6F36]">
                      Kitchen Focus
                    </p>
                    <p className="mt-1.5 font-editorial text-xl text-[#101E19]">
                      Multi-Cuisine Craft
                    </p>
                    <p className="mt-1 text-xs text-[#344536] leading-relaxed">
                      Thoughtfully prepared dishes across Indian, Continental, and Chinese culinary traditions.
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.2em] text-[#8E6F36]">
                      Service Ethos
                    </p>
                    <p className="mt-1.5 font-editorial text-xl text-[#101E19]">
                      Attentive &amp; Unhurried
                    </p>
                    <p className="mt-1 text-xs text-[#344536] leading-relaxed">
                      Experienced hospitality welcoming both resident guests and day visitors off NH-2, Dhanbad.
                    </p>
                  </div>
                </div>
              </EditorialReveal>
            </div>

            <div className="lg:col-span-7">
              <ClipRevealFrame className="border border-[#292A25]/12 bg-white p-3 sm:p-4">
                <ParallaxFrame className="aspect-[16/10]">
                  <ResilientImage
                    src={MEDIA_REGISTRY.bitBitsCafe.src}
                    alt="Warm teakwood dining room and stone table setting at Sambodhi Retreat Restaurant"
                    className="w-full h-full object-cover"
                  />
                </ParallaxFrame>
                <div className="pt-4 pb-1 px-1 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#344536]">
                  <span className="font-medium text-[#101E19]">
                    Main Dining Pavilion &amp; Table Setting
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
          SECTION 3 — SIGNATURE FOOD SHOWCASE
         ===================================================================== */}
      <section className="py-20 sm:py-28 bg-[#101E19] text-[#F5F1E8]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end border-b border-[#C6A66A]/20 pb-10">
            <div className="lg:col-span-7 space-y-4">
              <div className="flex items-center gap-3">
                <span className="h-[1px] w-8 bg-[#C6A66A]" />
                <p className="text-[11px] uppercase tracking-[0.26em] text-[#C6A66A] font-medium">
                  02 · Signature Food Showcase
                </p>
              </div>
              <h2 className="font-editorial text-4xl sm:text-5xl text-[#F5F1E8] leading-[1.06] uppercase">
                <WordReveal text="SIGNATURE COURSES READY FOR THE TABLE." />
              </h2>
            </div>

            <div className="lg:col-span-5">
              <EditorialReveal>
                <p className="text-sm sm:text-base text-[#D9D0BD]/85 leading-relaxed">
                  Highlighted multi-cuisine courses across Starters, Main Course, Indian Cuisine, and Chinese Cuisine. Edit any dish title, description, or seasonal tariff anytime in the menu workspace below.
                </p>
              </EditorialReveal>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
            {signatureItems.slice(0, 4).map((item) => {
              const catLabel =
                RESTAURANT_MENU_CATEGORIES.find((c) => c.id === item.categoryId)?.label ??
                'Kitchen Selection';

              return (
                <article
                  key={item.id}
                  className="border border-[#C6A66A]/25 bg-[#172B22] flex flex-col justify-between"
                >
                  <div>
                    <div className="aspect-[4/3] border-b border-[#C6A66A]/20 overflow-hidden">
                      {item.imageSrc ? (
                        <ResilientImage
                          src={item.imageSrc}
                          alt={item.imageAlt}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full bg-[#12221B] border-b border-dashed border-[#C6A66A]/30 p-6 flex flex-col items-center justify-center text-center gap-3">
                          <Camera className="w-6 h-6 text-[#C6A66A]/85" />
                          <p className="text-[11px] uppercase tracking-[0.18em] text-[#C6A66A]">
                            {item.uploadSlotLabel}
                          </p>
                          <p className="text-xs text-[#D9D0BD]/70 leading-relaxed max-w-[220px]">
                            Upload genuine plated photography via Manage Menu below.
                          </p>
                        </div>
                      )}
                    </div>

                    <div className="p-6 space-y-3">
                      <div className="flex items-center justify-between gap-2 text-[11px] uppercase tracking-[0.18em] text-[#C6A66A]">
                        <span>{catLabel}</span>
                        <span className="tabular-nums text-[#F5F1E8]">
                          {item.price ? item.price : 'Seasonal Tariff'}
                        </span>
                      </div>

                      <h3 className="font-editorial text-2xl text-[#F5F1E8] leading-snug">
                        {item.name}
                      </h3>

                      <p className="text-xs text-[#D9D0BD]/80 leading-relaxed">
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
                          : 'Chef Selection'}
                    </span>

                    <button
                      type="button"
                      onClick={() => startEditingItem(item)}
                      className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.16em] text-[#C6A66A] hover:text-[#F5F1E8] transition-colors cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Edit Dish</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 4 — COMPLETE INTERACTIVE RESTAURANT MENU
         ===================================================================== */}
      <section
        id="restaurant-menu"
        className="py-20 sm:py-28 bg-[#F5F1E8] text-[#292A25] scroll-mt-20 border-t border-[#292A25]/10"
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-12">
          {/* Header Row */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-[#292A25]/15 pb-8">
            <div className="space-y-3 max-w-2xl">
              <div className="flex items-center gap-3">
                <span className="h-[1px] w-8 bg-[#C6A66A]" />
                <p className="text-[11px] uppercase tracking-[0.26em] text-[#8E6F36] font-medium">
                  03 · Interactive Digital Menu
                </p>
              </div>
              <h2 className="font-editorial text-4xl sm:text-5xl text-[#101E19] leading-[1.06] uppercase">
                <WordReveal text="EXPLORE OUR MENU" />
              </h2>
              <p className="text-sm text-[#344536] leading-relaxed">
                Browse categories across Starters, Soups, Main Course, Indian, Continental, Chinese, Rice &amp; Breads, Desserts, and Beverages—distinct from Bit &amp; Bits Café lounge items.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              {Boolean(RESTAURANT_MENU_CONFIG.downloadableMenuUrl) && (
                <a
                  href={RESTAURANT_MENU_CONFIG.downloadableMenuUrl}
                  download
                  className="inline-flex items-center gap-2 px-5 py-3 border border-[#101E19] text-[#101E19] text-[11px] uppercase tracking-[0.18em] hover:bg-[#101E19] hover:text-[#F5F1E8] transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{RESTAURANT_MENU_CONFIG.downloadableMenuLabel}</span>
                </a>
              )}

              <button
                type="button"
                onClick={() => setShowManager((prev) => !prev)}
                aria-expanded={showManager}
                className={`inline-flex items-center gap-2 px-5 py-3 text-[11px] uppercase tracking-[0.18em] transition-colors cursor-pointer ${
                  showManager
                    ? 'bg-[#101E19] text-[#F5F1E8]'
                    : 'border border-[#292A25]/25 bg-white text-[#101E19] hover:border-[#101E19]'
                }`}
              >
                <Plus className="w-3.5 h-3.5 text-[#8E6F36]" />
                <span>{showManager ? 'Close Menu Editor' : 'Manage Menu & Dishes'}</span>
              </button>
            </div>
          </div>

          {/* Transparent Editable Status Notice */}
          {!RESTAURANT_MENU_CONFIG.isMenuPublished && (
            <div className="border border-[#C6A66A]/45 bg-[#EFE9DC] p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1 max-w-3xl">
                <p className="text-[11px] uppercase tracking-[0.2em] text-[#8E6F36] font-medium">
                  Sample Culinary Descriptions · Editable Menu Workspace
                </p>
                <p className="text-xs sm:text-sm text-[#344536] leading-relaxed">
                  {RESTAURANT_MENU_CONFIG.statusMessage}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowManager(true);
                  scrollToSection('menu-manager-panel');
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#101E19] text-[#F5F1E8] text-[11px] uppercase tracking-[0.18em] hover:bg-[#172B22] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5 text-[#C6A66A]" />
                <span>Customise Menu</span>
              </button>
            </div>
          )}

          {/* Menu Controls: Search & Dietary Filter */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="relative flex-1 max-w-md">
              <Search
                className="w-4 h-4 text-[#344536]/70 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search dish name, cuisine, or allergen..."
                aria-label="Search menu items"
                className="w-full pl-10 pr-4 py-3 bg-white border border-[#292A25]/18 text-sm text-[#101E19] placeholder:text-[#344536]/55 focus:outline-none focus:border-[#C6A66A]"
              />
            </div>

            <div
              role="group"
              aria-label="Filter by dietary label"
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
                        ? 'bg-[#101E19] text-[#F5F1E8]'
                        : 'text-[#344536] hover:text-[#101E19]'
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Category Navigation Tabs */}
          <div
            role="tablist"
            aria-label="Restaurant menu categories"
            className="flex flex-wrap items-center gap-2 border-b border-[#292A25]/15 pb-4"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeCategory === 'all'}
              onClick={() => setActiveCategory('all')}
              className={`px-4 py-2.5 text-[11px] uppercase tracking-[0.16em] border transition-colors cursor-pointer whitespace-nowrap ${
                activeCategory === 'all'
                  ? 'bg-[#101E19] text-[#F5F1E8] border-[#101E19]'
                  : 'bg-white text-[#344536] border-[#292A25]/15 hover:border-[#101E19] hover:text-[#101E19]'
              }`}
            >
              <span>All Categories</span>
              <span className="ml-2 opacity-70 tabular-nums">({categoryCounts.all ?? 0})</span>
            </button>

            {RESTAURANT_MENU_CATEGORIES.map((category) => {
              const active = activeCategory === category.id;
              return (
                <button
                  key={category.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveCategory(category.id)}
                  className={`px-4 py-2.5 text-[11px] uppercase tracking-[0.16em] border transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#101E19] text-[#F5F1E8] border-[#101E19]'
                      : 'bg-white text-[#344536] border-[#292A25]/15 hover:border-[#101E19] hover:text-[#101E19]'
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

          {/* Interactive Menu Management Workspace */}
          {showManager && (
            <div
              id="menu-manager-panel"
              className="bg-[#101E19] text-[#F5F1E8] border border-[#C6A66A]/40 p-6 sm:p-8 space-y-6 scroll-mt-24"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#C6A66A]/20 pb-4">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.22em] text-[#C6A66A]">
                    Restaurant Menu Manager · Saved Locally in Browser
                  </p>
                  <h3 className="font-editorial text-2xl sm:text-3xl text-[#F5F1E8] mt-1">
                    {editingId ? 'Edit Dish Entry' : 'Add Official Menu Dish'}
                  </h3>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={handleResetDefaults}
                    className="inline-flex items-center gap-1.5 px-4 py-2 border border-[#C6A66A]/40 text-[11px] uppercase tracking-[0.15em] text-[#D9D0BD] hover:border-[#C6A66A] hover:text-[#F5F1E8] transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset Default Slots</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowManager(false)}
                    aria-label="Close Menu Manager"
                    className="w-9 h-9 border border-[#C6A66A]/40 inline-flex items-center justify-center text-[#F5F1E8] hover:border-[#C6A66A] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {managerMessage && (
                <p className="text-xs text-[#C6A66A] bg-[#172B22] border border-[#C6A66A]/30 px-4 py-2.5">
                  {managerMessage}
                </p>
              )}

              <form onSubmit={handleSaveMenuItem} className="grid grid-cols-1 md:grid-cols-12 gap-5">
                <div className="md:col-span-4 space-y-1.5">
                  <label
                    htmlFor="menu-category"
                    className="block text-[11px] uppercase tracking-[0.16em] text-[#D9D0BD]"
                  >
                    Category
                  </label>
                  <select
                    id="menu-category"
                    value={formCategory}
                    onChange={(e) =>
                      setFormCategory(e.target.value as RestaurantMenuCategoryId)
                    }
                    className="w-full px-3.5 py-2.5 bg-[#172B22] border border-[#C6A66A]/35 text-sm text-[#F5F1E8] focus:outline-none focus:border-[#C6A66A]"
                  >
                    {RESTAURANT_MENU_CATEGORIES.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="md:col-span-5 space-y-1.5">
                  <label
                    htmlFor="menu-dish-name"
                    className="block text-[11px] uppercase tracking-[0.16em] text-[#D9D0BD]"
                  >
                    Dish Name *
                  </label>
                  <input
                    id="menu-dish-name"
                    type="text"
                    required
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="Enter official dish title"
                    className="w-full px-3.5 py-2.5 bg-[#172B22] border border-[#C6A66A]/35 text-sm text-[#F5F1E8] placeholder:text-[#D9D0BD]/45 focus:outline-none focus:border-[#C6A66A]"
                  />
                </div>

                <div className="md:col-span-3 space-y-1.5">
                  <label
                    htmlFor="menu-dish-price"
                    className="block text-[11px] uppercase tracking-[0.16em] text-[#D9D0BD]"
                  >
                    Price (Optional)
                  </label>
                  <input
                    id="menu-dish-price"
                    type="text"
                    value={formPrice}
                    onChange={(e) => setFormPrice(e.target.value)}
                    placeholder="e.g. ₹420"
                    className="w-full px-3.5 py-2.5 bg-[#172B22] border border-[#C6A66A]/35 text-sm text-[#F5F1E8] placeholder:text-[#D9D0BD]/45 focus:outline-none focus:border-[#C6A66A]"
                  />
                </div>

                <div className="md:col-span-8 space-y-1.5">
                  <label
                    htmlFor="menu-dish-desc"
                    className="block text-[11px] uppercase tracking-[0.16em] text-[#D9D0BD]"
                  >
                    Dish Description *
                  </label>
                  <textarea
                    id="menu-dish-desc"
                    rows={2}
                    required
                    value={formDescription}
                    onChange={(e) => setFormDescription(e.target.value)}
                    placeholder="Preparation details, accompaniments, or kitchen notes..."
                    className="w-full px-3.5 py-2.5 bg-[#172B22] border border-[#C6A66A]/35 text-sm text-[#F5F1E8] placeholder:text-[#D9D0BD]/45 focus:outline-none focus:border-[#C6A66A]"
                  />
                </div>

                <div className="md:col-span-4 space-y-1.5">
                  <label
                    htmlFor="menu-dietary"
                    className="block text-[11px] uppercase tracking-[0.16em] text-[#D9D0BD]"
                  >
                    Dietary Label
                  </label>
                  <select
                    id="menu-dietary"
                    value={formDietary}
                    onChange={(e) => setFormDietary(e.target.value as DietaryLabel)}
                    className="w-full px-3.5 py-2.5 bg-[#172B22] border border-[#C6A66A]/35 text-sm text-[#F5F1E8] focus:outline-none focus:border-[#C6A66A]"
                  >
                    <option value="veg">Vegetarian</option>
                    <option value="non-veg">Non-Vegetarian</option>
                    <option value="unspecified">Unspecified</option>
                  </select>
                </div>

                <div className="md:col-span-4 space-y-1.5">
                  <label
                    htmlFor="menu-allergens"
                    className="block text-[11px] uppercase tracking-[0.16em] text-[#D9D0BD]"
                  >
                    Optional Allergen Notes
                  </label>
                  <input
                    id="menu-allergens"
                    type="text"
                    value={formAllergens}
                    onChange={(e) => setFormAllergens(e.target.value)}
                    placeholder="e.g. Dairy, Nuts, Gluten"
                    className="w-full px-3.5 py-2.5 bg-[#172B22] border border-[#C6A66A]/35 text-sm text-[#F5F1E8] placeholder:text-[#D9D0BD]/45 focus:outline-none focus:border-[#C6A66A]"
                  />
                </div>

                <div className="md:col-span-4 space-y-1.5">
                  <label
                    htmlFor="menu-image-url"
                    className="block text-[11px] uppercase tracking-[0.16em] text-[#D9D0BD]"
                  >
                    Dish Photo Path / URL
                  </label>
                  <input
                    id="menu-image-url"
                    type="text"
                    value={formImageSrc}
                    onChange={(e) => setFormImageSrc(e.target.value)}
                    placeholder="/assets/dishes/... or upload file"
                    className="w-full px-3.5 py-2.5 bg-[#172B22] border border-[#C6A66A]/35 text-sm text-[#F5F1E8] placeholder:text-[#D9D0BD]/45 focus:outline-none focus:border-[#C6A66A]"
                  />
                </div>

                <div className="md:col-span-4 space-y-1.5">
                  <span className="block text-[11px] uppercase tracking-[0.16em] text-[#D9D0BD]">
                    Or Upload Dish Photograph
                  </span>
                  <label className="w-full px-3.5 py-2.5 bg-[#172B22] border border-dashed border-[#C6A66A]/55 text-xs text-[#C6A66A] inline-flex items-center justify-center gap-2 cursor-pointer hover:border-[#C6A66A]">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Choose Dish Photo (&lt; 2 MB)</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleDishImageUpload}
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
                      <span>Feature in Signature Food Showcase</span>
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
                      {editingId ? 'Save Dish Changes' : 'Add Dish to Menu'}
                    </button>
                  </div>
                </div>
              </form>
            </div>
          )}

          {/* Grouped Menu Categories List */}
          {groupedMenuCategories.length === 0 ? (
            <div className="border border-[#292A25]/15 bg-white p-10 text-center space-y-3">
              <p className="font-editorial text-2xl text-[#101E19]">
                No menu entries match your current filter.
              </p>
              <p className="text-xs text-[#344536]">
                Clear your search query or switch dietary &amp; category filters to view all restaurant sections.
              </p>
              <button
                type="button"
                onClick={() => {
                  setActiveCategory('all');
                  setDietaryFilter('all');
                  setSearchQuery('');
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#101E19] text-[#F5F1E8] text-[11px] uppercase tracking-[0.16em] cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="space-y-12">
              {groupedMenuCategories.map((group) => (
                <div key={group.id} className="space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-[#292A25]/18 pb-3">
                    <div>
                      <h3 className="font-editorial text-2xl sm:text-3xl text-[#101E19]">
                        {group.label}
                      </h3>
                      <p className="text-xs text-[#344536] mt-0.5">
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
                        className={`border bg-white p-5 sm:p-6 flex flex-col justify-between gap-4 transition-colors ${
                          item.isPlaceholder
                            ? 'border-dashed border-[#292A25]/25'
                            : 'border-[#292A25]/14'
                        } ${!item.available ? 'opacity-65' : ''}`}
                      >
                        <div className="flex items-start gap-4">
                          {item.imageSrc ? (
                            <div className="w-24 h-20 shrink-0 border border-[#292A25]/12 overflow-hidden">
                              <ResilientImage
                                src={item.imageSrc}
                                alt={item.imageAlt}
                                className="w-full h-full object-cover"
                              />
                            </div>
                          ) : (
                            <div className="w-20 h-20 shrink-0 border border-dashed border-[#C6A66A]/55 bg-[#F5F1E8] flex flex-col items-center justify-center text-center p-1.5">
                              <Camera className="w-4 h-4 text-[#8E6F36]" />
                              <span className="mt-1 text-[9px] uppercase tracking-[0.12em] text-[#344536] leading-tight">
                                Photo Slot
                              </span>
                            </div>
                          )}

                          <div className="flex-1 min-w-0 space-y-2">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <DietarySquareMark dietary={item.dietary} />
                              <span className="text-sm font-medium text-[#101E19] tabular-nums">
                                {item.price ? item.price : 'Seasonal Tariff'}
                              </span>
                            </div>

                            <h4 className="font-editorial text-xl sm:text-2xl text-[#101E19] leading-snug">
                              {item.name}
                            </h4>

                            <p className="text-xs sm:text-sm text-[#344536] leading-relaxed">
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
                          <div className="flex items-center gap-3 text-[#344536]">
                            <span>
                              {item.available ? 'Available' : 'Currently Unavailable'}
                            </span>
                            {item.isSignature && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="text-[#8E6F36]">Signature Dish</span>
                              </>
                            )}
                          </div>

                          <div className="flex items-center gap-3">
                            <button
                              type="button"
                              onClick={() => handleToggleAvailability(item.id)}
                              className="text-[#344536] hover:text-[#101E19] cursor-pointer"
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
                            {!item.isPlaceholder && (
                              <button
                                type="button"
                                onClick={() => handleDeleteItem(item.id)}
                                aria-label={`Delete ${item.name}`}
                                className="text-[#8E352E] hover:opacity-80 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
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
          SECTION 5 — LUXURY RESTAURANT SEATING & BESPOKE TABLE ARRANGEMENTS
         ===================================================================== */}
      <section className="py-20 sm:py-28 bg-[#EFE9DC] text-[#292A25] border-t border-[#292A25]/10">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end border-b border-[#292A25]/15 pb-10">
            <div className="lg:col-span-7 space-y-4">
              <div className="flex items-center gap-3">
                <span className="h-[1px] w-8 bg-[#C6A66A]" />
                <p className="text-[11px] uppercase tracking-[0.26em] text-[#8E6F36] font-medium">
                  04 · Restaurant Seating &amp; Occasions
                </p>
              </div>
              <h2 className="font-editorial text-4xl sm:text-5xl text-[#101E19] leading-[1.06] uppercase">
                <WordReveal text="BEAUTIFULLY SET. PERFECTLY UNHURRIED." />
              </h2>
            </div>
            <div className="lg:col-span-5">
              <EditorialReveal>
                <p className="text-sm sm:text-base text-[#344536] leading-relaxed">
                  From intimate two-person tables laid with wine glasses and warm pendant light to spacious celebration tables across our outdoor lawns, seating adapts seamlessly to the rhythm of your evening.
                </p>
              </EditorialReveal>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* Two-Person Dining Table & Request-Based Romantic Arrangements */}
            <div className="lg:col-span-7 space-y-6">
              <ClipRevealFrame className="border border-[#292A25]/12 bg-white p-3 sm:p-4">
                <div className="aspect-[16/10] overflow-hidden">
                  <ResilientImage
                    src={MEDIA_REGISTRY.bitBitsCafe.src}
                    alt="Two-person stone dining table with wine glasses, dinner plates, cushioned chairs, and warm ambient light"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="pt-5 px-2 pb-2 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                    <div>
                      <p className="text-[11px] uppercase tracking-[0.2em] text-[#8E6F36]">
                        Intimate Two-Person Tables &amp; Requested Decor
                      </p>
                      <h3 className="font-editorial text-2xl sm:text-3xl text-[#101E19] mt-1">
                        Romantic Dinner Table Arrangements on Enquiry
                      </h3>
                    </div>
                  </div>
                  <p className="text-xs sm:text-sm text-[#344536] leading-relaxed">
                    Our dining pavilion features inviting stone-top tables set with tableware and stemware. For anniversaries or special dates, bespoke two-person candlelit and floral table settings are thoughtfully arranged on request upon prior enquiry with our hospitality desk.
                  </p>
                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={() =>
                        onOpenBooking('Private Two-Person Dining Arrangement · The Restaurant')
                      }
                      className="inline-flex items-center gap-2 px-5 py-3 bg-[#101E19] text-[#F5F1E8] text-[11px] uppercase tracking-[0.18em] hover:bg-[#172B22] transition-colors cursor-pointer"
                    >
                      <span>Enquire About Table Arrangement</span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#C6A66A]" />
                    </button>
                  </div>
                </div>
              </ClipRevealFrame>
            </div>

            {/* Celebration & Group Dining Lawns */}
            <div className="lg:col-span-5 lg:mt-12 space-y-6">
              <ClipRevealFrame delay={0.12} className="border border-[#292A25]/12 bg-white p-3 sm:p-4">
                <div className="aspect-[4/3] overflow-hidden">
                  <ResilientImage
                    src={MEDIA_REGISTRY.grandLawnEvents.src}
                    alt="Outdoor lawn celebration dining tables illuminated by warm lanterns at Sambodhi Retreat"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="pt-4 px-2 pb-2 space-y-2">
                  <p className="text-[11px] uppercase tracking-[0.2em] text-[#8E6F36]">
                    Family Gatherings &amp; Group Hospitality
                  </p>
                  <h3 className="font-editorial text-2xl text-[#101E19]">
                    Group Celebration &amp; Lawn Dining
                  </h3>
                  <p className="text-xs text-[#344536] leading-relaxed">
                    Spacious indoor dining and lantern-lit lawn arrangements accommodate multi-generational family dinners, milestone celebrations, and retreat groups with advance coordination.
                  </p>
                </div>
              </ClipRevealFrame>

              <div className="border border-[#292A25]/14 bg-[#F5F1E8] p-6 space-y-3">
                <div className="flex items-center gap-2 text-[#8E6F36]">
                  <Sparkles className="w-4 h-4" />
                  <span className="text-[11px] uppercase tracking-[0.2em] font-medium">
                    Verified Seating Overview
                  </span>
                </div>
                <ul className="space-y-2 text-xs text-[#344536] leading-relaxed">
                  <li>· Indoor pavilion tables for couples, families, and casual diners</li>
                  <li>· Request-based romantic candlelight &amp; floral setups via advance enquiry</li>
                  <li>· Group dining &amp; outdoor celebration tables coordinated with Events desk</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 6 — INDOOR RESTAURANT EXPERIENCE
         ===================================================================== */}
      <section className="py-20 sm:py-28 bg-[#172B22] text-[#F5F1E8] border-t border-[#C6A66A]/20">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            <div className="lg:col-span-7">
              <ClipRevealFrame className="border border-[#C6A66A]/25 bg-[#101E19] p-3 sm:p-4">
                <div className="aspect-[16/10] overflow-hidden">
                  <ResilientImage
                    src={MEDIA_REGISTRY.bitBitsCafe.src}
                    alt="Interior view of timber rafters, warm amber pendant lights, and indoor greenery in Sambodhi Retreat Restaurant"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="pt-4 pb-1 px-1 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#D9D0BD]/80">
                  <span className="text-[#F5F1E8] font-medium">
                    Timber Rafters, Warm Lighting &amp; Tropical Indoor Foliage
                  </span>
                  <span className="text-[11px] uppercase tracking-[0.16em] text-[#C6A66A]">
                    Indoor Pavilion · Dhanbad
                  </span>
                </div>
              </ClipRevealFrame>
            </div>

            <div className="lg:col-span-5 space-y-6">
              <EditorialReveal>
                <div className="flex items-center gap-3">
                  <span className="h-[1px] w-8 bg-[#C6A66A]" />
                  <p className="text-[11px] uppercase tracking-[0.26em] text-[#C6A66A] font-medium">
                    05 · Indoor Atmosphere
                  </p>
                </div>
              </EditorialReveal>

              <h2 className="font-editorial text-4xl sm:text-5xl text-[#F5F1E8] leading-[1.06] uppercase">
                <WordReveal text="AN INVITING SPACE TO COME TOGETHER." />
              </h2>

              <EditorialReveal delay={0.1}>
                <div className="space-y-4 text-sm sm:text-base text-[#D9D0BD]/88 leading-relaxed">
                  <p>
                    Crafted with pitched timber ceilings, warm amber glass pendants, dark teak seating, and lush indoor greenery overlooking sunlit stone verandas, the indoor dining room feels naturally composed from lunch through evening dinner.
                  </p>
                  <p>
                    Whether sharing quiet conversation across a corner table or gathering after an afternoon swim, the light, timber textures, and calm hospitality set an effortless pace.
                  </p>
                </div>
              </EditorialReveal>

              <EditorialReveal delay={0.18}>
                <div className="border-t border-[#C6A66A]/20 pt-6 grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs text-[#D9D0BD]/85">
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.18em] text-[#C6A66A]">
                      Architectural Warmth
                    </p>
                    <p className="mt-1.5 leading-relaxed">
                      Natural timber detailing, indoor potted palms, and soft pendant glow.
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.18em] text-[#C6A66A]">
                      Connected Lounge
                    </p>
                    <p className="mt-1.5 leading-relaxed">
                      Pairs naturally with artisanal brews and light moments at{' '}
                      <Link
                        to="/dining/cafe"
                        className="underline underline-offset-4 text-[#F5F1E8] hover:text-[#C6A66A]"
                      >
                        Bit &amp; Bits Café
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
          SECTION 7 — FOOD & DINING GALLERY + LIGHTBOX
         ===================================================================== */}
      <section className="py-20 sm:py-28 bg-[#F5F1E8] text-[#292A25]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-12">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-[#292A25]/15 pb-8">
            <div className="space-y-3 max-w-2xl">
              <div className="flex items-center gap-3">
                <span className="h-[1px] w-8 bg-[#C6A66A]" />
                <p className="text-[11px] uppercase tracking-[0.26em] text-[#8E6F36] font-medium">
                  06 · Food &amp; Dining Gallery
                </p>
              </div>
              <h2 className="font-editorial text-4xl sm:text-5xl text-[#101E19] leading-[1.06] uppercase">
                <WordReveal text="TABLE SETTINGS, PAVILION & CULINARY PLATES." />
              </h2>
            </div>

            <p className="text-xs sm:text-sm text-[#344536] max-w-md leading-relaxed">
              Browse pavilion interiors, evening celebration tables, and plated multi-cuisine highlights across the Sambodhi Retreat dining experience.
            </p>
          </div>

          {/* Dining Architecture & Culinary Photography */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8">
            {galleryPhotos.map((item, idx) => (
              <div
                key={item.id}
                className={`${item.aspectClass} group relative overflow-hidden border border-[#292A25]/12 bg-[#101E19]`}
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
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#101E19]/90 via-[#101E19]/20 to-transparent" />

                  <div className="absolute top-4 right-4 w-10 h-10 bg-[#101E19]/80 border border-[#C6A66A]/45 text-[#F5F1E8] inline-flex items-center justify-center opacity-90 group-hover:opacity-100 group-hover:border-[#C6A66A] transition-all">
                    <Expand className="w-4 h-4" />
                  </div>

                  <div className="absolute inset-x-0 bottom-0 p-5 sm:p-7">
                    <div className="space-y-1 max-w-2xl">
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
          FULLSCREEN LIGHTBOX MODAL (ESC / ARROWS / TOUCH SWIPE)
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
                  : (i - 1 + galleryPhotos.length) % galleryPhotos.length
              );
            } else if (delta < -50) {
              setLightboxIdx((i) =>
                i === null ? null : (i + 1) % galleryPhotos.length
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
                  {(lightboxIdx ?? 0) + 1} / {galleryPhotos.length}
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
                      : (i - 1 + galleryPhotos.length) % galleryPhotos.length
                  )
                }
                aria-label="Previous dining photograph"
                className="w-10 h-10 border border-[#C6A66A]/40 inline-flex items-center justify-center text-[#F5F1E8] hover:border-[#C6A66A] cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() =>
                  setLightboxIdx((i) =>
                    i === null ? null : (i + 1) % galleryPhotos.length
                  )
                }
                aria-label="Next dining photograph"
                className="w-10 h-10 border border-[#C6A66A]/40 inline-flex items-center justify-center text-[#F5F1E8] hover:border-[#C6A66A] cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          SECTION 8 — RESTAURANT ENQUIRY
         ===================================================================== */}
      <section
        id="restaurant-enquiry"
        className="py-24 sm:py-32 bg-[#101E19] text-[#F5F1E8] border-t border-[#C6A66A]/20 scroll-mt-20"
      >
        <div className="max-w-[1140px] mx-auto px-4 sm:px-8 text-center space-y-7">
          <EditorialReveal>
            <div className="inline-flex items-center gap-3">
              <span className="h-[1px] w-8 bg-[#C6A66A]" />
              <span className="text-[11px] uppercase tracking-[0.28em] text-[#C6A66A]">
                Sambodhi Retreat · Dhanbad
              </span>
              <span className="h-[1px] w-8 bg-[#C6A66A]" />
            </div>
          </EditorialReveal>

          <h2 className="font-editorial text-4xl sm:text-6xl text-[#F5F1E8] leading-[1.05] uppercase">
            <WordReveal text="YOUR TABLE IS WAITING." />
          </h2>

          <EditorialReveal delay={0.1}>
            <p className="text-base sm:text-lg text-[#D9D0BD] max-w-2xl mx-auto leading-relaxed">
              Discover the flavours of Sambodhi Retreat. Contact our team to enquire about dining, group arrangements and special occasions.
            </p>
          </EditorialReveal>

          <EditorialReveal delay={0.18}>
            <div className="pt-3 flex flex-wrap items-center justify-center gap-4">
              <MagneticCTA>
                <button
                  type="button"
                  onClick={() =>
                    onOpenBooking('The Restaurant — Dining & Table Enquiry')
                  }
                  className="inline-flex items-center gap-3 px-7 py-4 bg-[#C6A66A] text-[#101E19] text-xs font-semibold uppercase tracking-[0.2em] hover:bg-[#d7ba84] transition-colors cursor-pointer"
                >
                  <span>Enquire About Dining</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </MagneticCTA>

              <Link
                to="/dining/cafe"
                className="inline-flex items-center gap-2.5 px-7 py-4 border border-[#C6A66A]/55 text-[#F5F1E8] text-xs uppercase tracking-[0.18em] hover:border-[#C6A66A] hover:bg-[#172B22] transition-colors"
              >
                <Coffee className="w-4 h-4 text-[#C6A66A]" />
                <span>Explore the Café</span>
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

          {/* Direct Verified Desk Information */}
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
    </div>
  );
}
