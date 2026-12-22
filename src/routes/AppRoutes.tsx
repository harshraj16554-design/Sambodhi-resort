import { ComponentType, Suspense, lazy, useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { ACCOMMODATIONS } from '../data/resortData';
import { usePublicCms } from '../context/PublicCmsContext';
import { HomePage } from '../pages/HomePage';

function lazyWithRetry<T extends ComponentType<any>>(
  importer: () => Promise<{ default: T }>
) {
  return lazy(async () => {
    const retryKey = 'sambodhi_module_retry_path';
    try {
      const mod = await importer();
      if (typeof window !== 'undefined') {
        try {
          window.sessionStorage.removeItem(retryKey);
        } catch {
          // Ignore storage restrictions
        }
      }
      return mod;
    } catch (firstErr) {
      await new Promise((resolve) => window.setTimeout(resolve, 150));
      try {
        const mod = await importer();
        if (typeof window !== 'undefined') {
          try {
            window.sessionStorage.removeItem(retryKey);
          } catch {
            // Ignore storage restrictions
          }
        }
        return mod;
      } catch (secondErr) {
        if (typeof window !== 'undefined') {
          try {
            const currentPath = window.location.pathname;
            if (window.sessionStorage.getItem(retryKey) !== currentPath) {
              window.sessionStorage.setItem(retryKey, currentPath);
              window.location.reload();
              return new Promise<{ default: T }>(() => {});
            }
          } catch {
            // Fall through and throw original error
          }
        }
        throw secondErr ?? firstErr;
      }
    }
  });
}

// Lazy-load secondary routes for faster homepage Core Web Vitals
const AboutPage = lazyWithRetry(() =>
  import('../pages/AboutPage').then((m) => ({ default: m.AboutPage }))
);
const StayPage = lazyWithRetry(() =>
  import('../pages/StayPage').then((m) => ({ default: m.StayPage }))
);
const StayDetailPage = lazyWithRetry(() =>
  import('../pages/StayPage').then((m) => ({ default: m.StayDetailPage }))
);
const HoneymoonCottagePage = lazyWithRetry(() =>
  import('../pages/HoneymoonCottagePage').then((m) => ({
    default: m.HoneymoonCottagePage,
  }))
);
const SweetsRoomsPage = lazyWithRetry(() =>
  import('../pages/SweetsRoomsPage').then((m) => ({
    default: m.SweetsRoomsPage,
  }))
);
const TreeCottagesPage = lazyWithRetry(() =>
  import('../pages/TreeCottagesPage').then((m) => ({
    default: m.TreeCottagesPage,
  }))
);
const GolBuildingPage = lazyWithRetry(() =>
  import('../pages/GolBuildingPage').then((m) => ({
    default: m.GolBuildingPage,
  }))
);
const BuddhaHeightsPage = lazyWithRetry(() =>
  import('../pages/BuddhaHeightsPage').then((m) => ({
    default: m.BuddhaHeightsPage,
  }))
);
const ExperiencesPage = lazyWithRetry(() =>
  import('../pages/ExperiencesPage').then((m) => ({ default: m.ExperiencesPage }))
);
const SwimmingPoolPage = lazyWithRetry(() =>
  import('../pages/SwimmingPoolPage').then((m) => ({
    default: m.SwimmingPoolPage,
  }))
);
const NatureOutdoorsPage = lazyWithRetry(() =>
  import('../pages/NatureOutdoorsPage').then((m) => ({
    default: m.NatureOutdoorsPage,
  }))
);
const ActivitiesPage = lazyWithRetry(() =>
  import('../pages/ActivitiesPage').then((m) => ({
    default: m.ActivitiesPage,
  }))
);
const RelaxationPage = lazyWithRetry(() =>
  import('../pages/RelaxationPage').then((m) => ({
    default: m.RelaxationPage,
  }))
);
const DiningPage = lazyWithRetry(() =>
  import('../pages/DiningPage').then((m) => ({ default: m.DiningPage }))
);
const RestaurantPage = lazyWithRetry(() =>
  import('../pages/RestaurantPage').then((m) => ({ default: m.RestaurantPage }))
);
const CafePage = lazyWithRetry(() =>
  import('../pages/CafePage').then((m) => ({ default: m.CafePage }))
);
const DiningExperiencePage = lazyWithRetry(() =>
  import('../pages/DiningExperiencePage').then((m) => ({
    default: m.DiningExperiencePage,
  }))
);
const EventsPage = lazyWithRetry(() =>
  import('../pages/EventsPage').then((m) => ({ default: m.EventsPage }))
);
const WeddingsPage = lazyWithRetry(() =>
  import('../pages/WeddingsPage').then((m) => ({ default: m.WeddingsPage }))
);
const CelebrationsPage = lazyWithRetry(() =>
  import('../pages/CelebrationsPage').then((m) => ({ default: m.CelebrationsPage }))
);
const CorporateEventsPage = lazyWithRetry(() =>
  import('../pages/CorporateEventsPage').then((m) => ({ default: m.CorporateEventsPage }))
);
const GalleryPage = lazyWithRetry(() =>
  import('../pages/GalleryPage').then((m) => ({ default: m.GalleryPage }))
);
const ResortGalleryPage = lazyWithRetry(() =>
  import('../pages/ResortGalleryPage').then((m) => ({ default: m.ResortGalleryPage }))
);
const AccommodationGalleryPage = lazyWithRetry(() =>
  import('../pages/AccommodationGalleryPage').then((m) => ({
    default: m.AccommodationGalleryPage,
  }))
);
const DiningGalleryPage = lazyWithRetry(() =>
  import('../pages/DiningGalleryPage').then((m) => ({
    default: m.DiningGalleryPage,
  }))
);
const EventsGalleryPage = lazyWithRetry(() =>
  import('../pages/EventsGalleryPage').then((m) => ({
    default: m.EventsGalleryPage,
  }))
);
const VideosGalleryPage = lazyWithRetry(() =>
  import('../pages/VideosGalleryPage').then((m) => ({
    default: m.VideosGalleryPage,
  }))
);
const ContactPage = lazyWithRetry(() =>
  import('../pages/ContactPage').then((m) => ({ default: m.ContactPage }))
);
const BookingPage = lazyWithRetry(() =>
  import('../pages/BookingPage').then((m) => ({ default: m.BookingPage }))
);
const DestinationPage = lazyWithRetry(() =>
  import('../pages/DestinationPage').then((m) => ({ default: m.DestinationPage }))
);
const LegalPage = lazyWithRetry(() =>
  import('../pages/LegalPage').then((m) => ({ default: m.LegalPage }))
);
const NotFoundPage = lazyWithRetry(() =>
  import('../pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage }))
);

interface RouteMeta {
  title: string;
  description: string;
}

const ROUTE_META: Record<string, RouteMeta> = {
  '/': {
    title: 'Sambodhi Retreat – Luxury Nature Resort in Dhanbad & Bodhgaya',
    description:
      'Discover Sambodhi Retreat off NH-2 in Dhanbad and Bodhgaya—private timber cottages, outdoor swimming pool, Bit & Bits Café, weddings, and conference venues.',
  },
  '/about': {
    title: 'Our Story | Sambodhi Retreat',
    description:
      'Discover Our Story at Sambodhi Retreat—a peaceful nature sanctuary off NH-2 in Dhanbad crafted around calm architecture and heartfelt hospitality.',
  },
  '/stay': {
    title: 'Stay & Cottages | Sambodhi Retreat Dhanbad',
    description:
      'Explore Tree Cottages, Honeymoon Cottage, Gol Building, Sweets Rooms, and Buddha Heights at Sambodhi Retreat Dhanbad.',
  },
  '/accommodation': {
    title: 'Accommodation & Cottages | Sambodhi Retreat Dhanbad',
    description:
      'Explore Tree Cottages, Honeymoon Cottage, Gol Building, Sweets Rooms, and Buddha Heights at Sambodhi Retreat Dhanbad.',
  },
  '/experiences': {
    title: 'Experiences & Amenities | Sambodhi Retreat',
    description:
      'Unwind beside our palm-fringed outdoor swimming pool, manicured garden lawns, and unhurried nature spaces at Sambodhi Retreat.',
  },
  '/experiences/swimming-pool': {
    title: 'Swimming Pool | Sambodhi Retreat Dhanbad',
    description:
      'Slow down beside the freeform outdoor swimming pool, shaded decks, and palm-lined gardens at Sambodhi Retreat in Dhanbad.',
  },
  '/experiences/nature-outdoors': {
    title: 'Nature & Outdoors | Sambodhi Retreat Dhanbad',
    description:
      'Discover manicured gardens, open green lawns, palm-lined walkways, and Jealgora countryside trails at Sambodhi Retreat in Dhanbad.',
  },
  '/experiences/activities': {
    title: 'Activities & Recreation | Sambodhi Retreat Dhanbad',
    description:
      'Enjoy Racquetball, Tennis, Cricket, Volleyball, optional curated experiences on enquiry, and evening gatherings at Sambodhi Retreat Dhanbad.',
  },
  '/experiences/relaxation': {
    title: 'Relaxation | Sambodhi Retreat Dhanbad',
    description:
      'Experience quiet outdoor decks and private splash dip pools at selected igloo-style Gol Building cottages at Sambodhi Retreat Dhanbad.',
  },
  '/dining': {
    title: 'Dining & Bit & Bits Café | Sambodhi Retreat',
    description:
      'Enjoy multi-cuisine dining and artisanal brews in warm teakwood surroundings at Bit & Bits Café and Restaurant.',
  },
  '/dining/restaurant': {
    title: 'The Restaurant | Multi-Cuisine Resort Dining | Sambodhi Retreat',
    description:
      'Discover thoughtfully prepared multi-cuisine dining, curated restaurant seating, and warm hospitality at Sambodhi Retreat in Dhanbad.',
  },
  '/dining/cafe': {
    title: 'Bit & Bits Café | Coffee, Conversations & Lounge | Sambodhi Retreat',
    description:
      'Slow down at Bit & Bits Café—warm wooden interiors, indoor plants, espresso craft, refreshing coolers, and café plates at Sambodhi Retreat Dhanbad.',
  },
  '/dining/dining-experience': {
    title: 'Dining Experience | Indoor & Outdoor Dining | Sambodhi Retreat',
    description:
      'Discover the atmosphere of dining at Sambodhi Retreat—warm indoor pavilion seating, garden backdrops, day-to-evening ambience, and romantic dining enquiries.',
  },
  '/events': {
    title: 'Weddings, Conferences & Events | Sambodhi Retreat',
    description:
      'Host unforgettable weddings on manicured open lawns or corporate retreats in our 3,500 sq. ft. soundproof Conference Hall.',
  },
  '/events/weddings': {
    title: 'Luxury Weddings & Receptions | Sambodhi Retreat Dhanbad',
    description:
      'Celebrate forever at Sambodhi Retreat — grand open-air wedding lawns, floral mandaps, candlelit receptions, and on-site cottage hospitality off NH-2, Dhanbad.',
  },
  '/events/celebrations': {
    title: 'Milestone Celebrations, Birthdays & Anniversaries | Sambodhi Retreat',
    description:
      'Celebrate birthdays, anniversaries, and family milestones with warm hospitality, styled dining tables, and serene garden views at Sambodhi Retreat Dhanbad.',
  },
  '/events/corporate-events': {
    title: 'Corporate Events & Conferences | Sambodhi Retreat Dhanbad',
    description:
      'Host executive meetings, conferences, seminars, and corporate gatherings in calm architectural spaces off NH-2 at Sambodhi Retreat Dhanbad.',
  },
  '/gallery': {
    title: 'Photo Gallery | Sambodhi Retreat',
    description:
      'Browse resort views, timber cottages, poolside courtyards, Bit & Bits Café, and twilight celebration lawns.',
  },
  '/gallery/resort': {
    title: 'Resort Gallery | Complete Sanctuary Overview | Sambodhi Retreat',
    description:
      'Explore a curated 15-plate visual portfolio of resort architecture, gardens, water, and evening sanctuary ambience for Sambodhi Retreat.',
  },
  '/gallery/accommodation': {
    title: 'Accommodation Gallery | Cottages & Suite Interiors | Sambodhi Retreat',
    description:
      'Explore intimate interior photography and architectural studies of cottages and suite spaces created for comfort and calm at Sambodhi Retreat.',
  },
  '/gallery/dining': {
    title: 'Dining & Bit & Bits Café Gallery | Sambodhi Retreat',
    description:
      'Explore restaurant ambience, Bit & Bits Café interiors, beverages, desserts, and candlelit table scenes across 15 curated plates at Sambodhi Retreat.',
  },
  '/gallery/events': {
    title: 'Events Gallery | Lawns & Twilight Celebrations | Sambodhi Retreat',
    description:
      'Explore wedding lawns, floral mandaps, reception stages, milestone family celebrations, and executive conference setups across 15 curated plates at Sambodhi Retreat.',
  },
  '/gallery/videos': {
    title: 'Cinematic Video Gallery | Sambodhi Retreat',
    description:
      'Experience Sambodhi Retreat in motion—watch the verified preview film and explore nine curated film chapters and storyboard treatments.',
  },
  '/contact': {
    title: 'Contact & Directions | Sambodhi Retreat Dhanbad',
    description:
      'Connect with Sambodhi Retreat reservations off NH-2, Jealgora, Govindpur, Dhanbad, view interactive directions, or submit a guest enquiry.',
  },
  '/book': {
    title: 'Reserve Your Stay | Sambodhi Retreat',
    description:
      'Submit a direct availability and stay enquiry for Tree Cottages, suites, or rooms at Sambodhi Retreat Dhanbad and Bodhgaya.',
  },
  '/destinations/dhanbad': {
    title: 'Sambodhi Retreat — Dhanbad | Luxury Resort',
    description:
      'Our flagship 4-acre nature sanctuary off NH-2, Jealgora, Govindpur, Dhanbad featuring cottages, pool, dining, and event lawns.',
  },
  '/destinations/bodhgaya': {
    title: 'Sambodhi Retreat — Bodhgaya | Sister Sanctuary',
    description:
      'Explore Sambodhi Retreat Bodhgaya near the Mahabodhi Temple along Gaya-Dobhi Road, Bihar.',
  },
  '/privacy-policy': {
    title: 'Privacy Policy | Sambodhi Retreat',
    description: 'Privacy Policy for Sambodhi Retreat guest enquiries and website services.',
  },
  '/terms-and-conditions': {
    title: 'Terms & Conditions | Sambodhi Retreat',
    description: 'Terms and Conditions for Sambodhi Retreat reservations and hospitality enquiries.',
  },
};

interface ResolvedRouteMeta extends RouteMeta {
  isNotFound: boolean;
}

const DEFAULT_OG_IMAGE = '/src/assets/images/hero_sambodhi_resort_1797081512519.jpg';

const BREADCRUMB_LABELS: Record<string, string> = {
  about: 'Our Story',
  stay: 'Stay & Cottages',
  accommodation: 'Accommodation',
  'tree-cottages': 'Tree Cottages',
  'honeymoon-cottage': 'Honeymoon Cottage',
  'gol-building': 'Gol Building',
  'sweets-rooms': 'Sweets Rooms',
  'buddha-heights': 'Buddha Heights',
  experiences: 'Experiences',
  'swimming-pool': 'Swimming Pool',
  'nature-outdoors': 'Nature & Outdoors',
  activities: 'Activities',
  relaxation: 'Relaxation',
  dining: 'Dining',
  restaurant: 'The Restaurant',
  cafe: 'Bit & Bits Café',
  'dining-experience': 'Dining Experience',
  events: 'Events',
  weddings: 'Weddings',
  celebrations: 'Celebrations',
  'corporate-events': 'Corporate Events',
  gallery: 'Gallery',
  resort: 'Resort Gallery',
  videos: 'Videos Gallery',
  contact: 'Contact',
  book: 'Book Your Stay',
  destinations: 'Destinations',
  dhanbad: 'Dhanbad',
  bodhgaya: 'Bodhgaya',
  'privacy-policy': 'Privacy Policy',
  'terms-and-conditions': 'Terms & Conditions',
};

function upsertMeta(attr: 'name' | 'property', key: string, content: string): void {
  let el = document.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(href: string): void {
  let link = document.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

function resolveRouteMeta(pathname: string): ResolvedRouteMeta {
  const normalized = pathname.length > 1 && pathname.endsWith('/') ? pathname.slice(0, -1) : pathname;
  if (ROUTE_META[normalized]) {
    return { ...ROUTE_META[normalized], isNotFound: false };
  }

  if (normalized.startsWith('/stay/') || normalized.startsWith('/accommodation/')) {
    const slug = normalized.split('/')[2];
    const room = ACCOMMODATIONS.find((r) => r.slug === slug);
    if (room) {
      return {
        title: `${room.name} | Sambodhi Retreat Dhanbad`,
        description: room.shortDescription,
        isNotFound: false,
      };
    }
    return {
      title: 'Page Not Found | Sambodhi Retreat',
      description: 'The requested room page could not be found on Sambodhi Retreat.',
      isNotFound: true,
    };
  }

  return {
    title: 'Page Not Found | Sambodhi Retreat',
    description: 'The requested page could not be found on Sambodhi Retreat.',
    isNotFound: true,
  };
}

function buildRouteJsonLd(
  origin: string,
  pathname: string,
  meta: ResolvedRouteMeta
): Record<string, unknown> | null {
  if (meta.isNotFound) return null;

  const normalized = pathname.length > 1 && pathname.endsWith('/') ? pathname.slice(0, -1) : pathname;
  const pageUrl = `${origin}${normalized}`;
  const graph: Record<string, unknown>[] = [
    {
      '@type': 'WebPage',
      '@id': `${pageUrl}#webpage`,
      url: pageUrl,
      name: meta.title,
      description: meta.description,
      isPartOf: { '@id': 'https://www.sambodhiretreat.org/#website' },
    },
  ];

  if (normalized !== '/') {
    const segments = normalized.split('/').filter(Boolean);
    const items: Record<string, unknown>[] = [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: `${origin}/`,
      },
    ];
    let acc = '';
    segments.forEach((seg, idx) => {
      acc += `/${seg}`;
      const label =
        BREADCRUMB_LABELS[seg] ||
        seg
          .split('-')
          .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
          .join(' ');
      items.push({
        '@type': 'ListItem',
        position: idx + 2,
        name: label,
        item: `${origin}${acc}`,
      });
    });

    graph.push({
      '@type': 'BreadcrumbList',
      '@id': `${pageUrl}#breadcrumbs`,
      itemListElement: items,
    });
  }

  if (normalized === '/gallery/videos' || normalized === '/events/weddings') {
    graph.push({
      '@type': 'VideoObject',
      name: 'An Evening to Remember — Sambodhi Retreat Film Preview',
      description:
        'A verified 17-second cinematic twilight preview film captured at Sambodhi Retreat.',
      thumbnailUrl: `${origin}/assets/videos/sambodhi-wedding-film-poster.jpg`,
      contentUrl: `${origin}/assets/videos/sambodhi-wedding-film.mp4`,
      duration: 'PT17S',
      width: 1920,
      height: 1080,
      publisher: { '@id': 'https://www.sambodhiretreat.org/#organization' },
    });
  }

  return {
    '@context': 'https://schema.org',
    '@graph': graph,
  };
}

export function RouteEffects() {
  const { pathname, hash } = useLocation();
  const cms = usePublicCms();

  useEffect(() => {
    const baseMeta = resolveRouteMeta(pathname);
    const normalized = pathname.length > 1 && pathname.endsWith('/') ? pathname.slice(0, -1) : pathname;
    const seoOverride = cms?.seo?.find((s) => s.page_slug === normalized);
    const meta: ResolvedRouteMeta = seoOverride
      ? {
          title: seoOverride.seo_title || baseMeta.title,
          description: seoOverride.meta_description || baseMeta.description,
          isNotFound: baseMeta.isNotFound,
        }
      : baseMeta;

    const origin = window.location.origin;
    const canonicalUrl = seoOverride?.canonical_url?.startsWith('http')
      ? seoOverride.canonical_url
      : `${origin}${seoOverride?.canonical_url || normalized}`;
    const ogImagePath = seoOverride?.og_image || DEFAULT_OG_IMAGE;
    const ogImageUrl = ogImagePath.startsWith('http') ? ogImagePath : `${origin}${ogImagePath}`;
    const shouldNoIndex = meta.isNotFound || (seoOverride ? !seoOverride.robots_index : false);

    document.title = meta.title;
    upsertMeta('name', 'description', meta.description);
    upsertMeta('name', 'robots', shouldNoIndex ? 'noindex, nofollow' : 'index, follow');
    upsertCanonical(canonicalUrl);
    upsertMeta('property', 'og:title', seoOverride?.og_title || meta.title);
    upsertMeta('property', 'og:description', seoOverride?.og_description || meta.description);
    upsertMeta('property', 'og:url', canonicalUrl);
    upsertMeta('property', 'og:image', ogImageUrl);
    upsertMeta('name', 'twitter:title', seoOverride?.og_title || meta.title);
    upsertMeta('name', 'twitter:description', seoOverride?.og_description || meta.description);
    upsertMeta('name', 'twitter:image', ogImageUrl);

    const existingSchema = document.getElementById('route-schema');
    const schemaData = buildRouteJsonLd(origin, pathname, meta);
    if (schemaData) {
      const script = existingSchema ?? document.createElement('script');
      script.id = 'route-schema';
      script.setAttribute('type', 'application/ld+json');
      script.textContent = JSON.stringify(schemaData);
      if (!existingSchema) {
        document.head.appendChild(script);
      }
    } else if (existingSchema) {
      existingSchema.remove();
    }

    if (hash) {
      const targetId = hash.replace('#', '');
      let attempts = 0;
      const tryScroll = () => {
        const el = document.getElementById(targetId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          return;
        }
        attempts += 1;
        if (attempts < 20) {
          timerId = window.setTimeout(tryScroll, 50);
        }
      };
      let timerId = window.setTimeout(tryScroll, 40);
      return () => window.clearTimeout(timerId);
    } else {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [pathname, hash, cms?.seo]);

  return null;
}

interface AppRoutesProps {
  onOpenBooking: (preselectedRoom?: string) => void;
}

export function AppRoutes({ onOpenBooking }: AppRoutesProps) {
  return (
    <Suspense
      fallback={
        <div className="min-h-[60vh] flex items-center justify-center text-xs uppercase tracking-[0.2em] text-[#243A2E]">
          Loading Sambodhi Retreat...
        </div>
      }
    >
      <Routes>
        <Route path="/" element={<HomePage onOpenBooking={onOpenBooking} />} />
        <Route path="/about" element={<AboutPage onOpenBooking={onOpenBooking} />} />
        <Route path="/stay" element={<StayPage onOpenBooking={onOpenBooking} />} />
        <Route
          path="/stay/honeymoon-cottage"
          element={<HoneymoonCottagePage onOpenBooking={onOpenBooking} />}
        />
        <Route
          path="/stay/sweets-rooms"
          element={<SweetsRoomsPage onOpenBooking={onOpenBooking} />}
        />
        <Route
          path="/stay/tree-cottages"
          element={<TreeCottagesPage onOpenBooking={onOpenBooking} />}
        />
        <Route
          path="/stay/gol-building"
          element={<GolBuildingPage onOpenBooking={onOpenBooking} />}
        />
        <Route
          path="/stay/buddha-heights"
          element={<BuddhaHeightsPage onOpenBooking={onOpenBooking} />}
        />
        <Route path="/stay/:slug" element={<StayDetailPage />} />
        <Route path="/accommodation" element={<StayPage onOpenBooking={onOpenBooking} />} />
        <Route path="/accommodation/:slug" element={<StayDetailPage />} />
        <Route path="/experiences" element={<ExperiencesPage />} />
        <Route
          path="/experiences/swimming-pool"
          element={<SwimmingPoolPage onOpenBooking={onOpenBooking} />}
        />
        <Route
          path="/experiences/nature-outdoors"
          element={<NatureOutdoorsPage onOpenBooking={onOpenBooking} />}
        />
        <Route
          path="/experiences/activities"
          element={<ActivitiesPage onOpenBooking={onOpenBooking} />}
        />
        <Route
          path="/experiences/relaxation"
          element={<RelaxationPage onOpenBooking={onOpenBooking} />}
        />
        <Route path="/dining" element={<DiningPage onOpenBooking={onOpenBooking} />} />
        <Route
          path="/dining/restaurant"
          element={<RestaurantPage onOpenBooking={onOpenBooking} />}
        />
        <Route path="/dining/cafe" element={<CafePage />} />
        <Route
          path="/dining/dining-experience"
          element={<DiningExperiencePage onOpenBooking={onOpenBooking} />}
        />
        <Route path="/events" element={<EventsPage />} />
        <Route path="/events/weddings" element={<WeddingsPage />} />
        <Route path="/events/celebrations" element={<CelebrationsPage />} />
        <Route path="/events/corporate-events" element={<CorporateEventsPage />} />
        <Route path="/gallery" element={<GalleryPage />} />
        <Route path="/gallery/resort" element={<ResortGalleryPage />} />
        <Route path="/gallery/accommodation" element={<AccommodationGalleryPage />} />
        <Route path="/gallery/dining" element={<DiningGalleryPage />} />
        <Route path="/gallery/events" element={<EventsGalleryPage />} />
        <Route path="/gallery/videos" element={<VideosGalleryPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/book" element={<BookingPage />} />
        <Route path="/destinations/dhanbad" element={<DestinationPage property="dhanbad" />} />
        <Route path="/destinations/bodhgaya" element={<DestinationPage property="bodhgaya" />} />
        <Route path="/privacy-policy" element={<LegalPage type="privacy" />} />
        <Route path="/terms-and-conditions" element={<LegalPage type="terms" />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
}
