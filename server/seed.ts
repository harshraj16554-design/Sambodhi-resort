import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { db, DATA_DIR, PROJECT_ROOT, nowIso, safeJsonParse, withTransaction } from './db.ts';
import { ensureDefaultRoles } from './auth.ts';

const PAGE_SEEDS: Array<{
  slug: string;
  title: string;
  category: string;
  metaDesc: string;
  heroHeading: string;
  heroSubheading: string;
  heroImage: string;
  ctaLabel?: string;
  ctaLink?: string;
}> = [
  {
    slug: '/',
    title: 'Home',
    category: 'Home',
    metaDesc: 'Discover Sambodhi Retreat off NH-2 in Dhanbad and Bodhgaya—private timber cottages, outdoor swimming pool, Bit & Bits Café, weddings, and conference venues.',
    heroHeading: 'Where Tranquil Nature Meets Timeless Hospitality',
    heroSubheading: 'A serene boutique sanctuary off NH-2, Jealgora, Govindpur, Dhanbad featuring timber cottages, swimming pool, Bit & Bits Café, and grand celebration lawns.',
    heroImage: '/src/assets/images/hero_sambodhi_resort_1797081512519.jpg',
    ctaLabel: 'Explore Residences',
    ctaLink: '/stay',
  },
  {
    slug: '/about',
    title: 'Our Story',
    category: 'About',
    metaDesc: 'Discover Our Story at Sambodhi Retreat—a peaceful nature sanctuary off NH-2 in Dhanbad crafted around calm architecture and heartfelt hospitality.',
    heroHeading: 'A Sanctuary Built Around Stillness',
    heroSubheading: 'Rooted in warm Indian hospitality and natural materials across Dhanbad and Bodhgaya.',
    heroImage: '/src/assets/images/resort_gal_aerial_overview_1797933282935.jpg',
    ctaLabel: 'Explore Dhanbad',
    ctaLink: '/destinations/dhanbad',
  },
  {
    slug: '/stay',
    title: 'Stay & Accommodation',
    category: 'Stay',
    metaDesc: 'Explore Tree Cottages, Honeymoon Cottage, Gol Building, Sweets Rooms, and Buddha Heights at Sambodhi Retreat Dhanbad.',
    heroHeading: 'Distinctive Cottages & Residences',
    heroSubheading: 'Five architectural ways to rest amidst palms, quiet verandahs, and thermal calm.',
    heroImage: '/src/assets/images/dhanbad_tree_cottage_1797081512579.jpg',
    ctaLabel: 'Reserve Your Stay',
    ctaLink: '/book',
  },
  {
    slug: '/stay/tree-cottages',
    title: 'Tree Cottages',
    category: 'Stay',
    metaDesc: 'Timber-crafted cottages nestled amongst mature trees, offering cool natural insulation and peaceful veranda views.',
    heroHeading: 'Tree Cottages',
    heroSubheading: 'Elevated timber sanctuary amidst lush canopy.',
    heroImage: '/src/assets/images/dhanbad_tree_cottage_1797081512579.jpg',
  },
  {
    slug: '/stay/honeymoon-cottage',
    title: 'Honeymoon Cottage',
    category: 'Stay',
    metaDesc: 'Distinctive pyramid-style cluster cottages panelled in warm pine wood with brick-corbelled walls and serene privacy.',
    heroHeading: 'Honeymoon Cottage',
    heroSubheading: 'Intimate pinewood cluster retreat for quiet evenings.',
    heroImage: '/src/assets/images/honeymoon_cottage_suite_1797081513873.jpg',
  },
  {
    slug: '/stay/gol-building',
    title: 'Gol Building',
    category: 'Stay',
    metaDesc: 'Signature curved igloo-inspired cottages engineered for natural thermal coolness, with select units featuring private splash pools.',
    heroHeading: 'Gol Building',
    heroSubheading: 'Iconic shell architecture with select private splash dip pools.',
    heroImage: '/src/assets/images/gol_igloo_pool_cottage_1797081513105.jpg',
  },
  {
    slug: '/stay/sweets-rooms',
    title: 'Sweets Rooms',
    category: 'Stay',
    metaDesc: 'Well-proportioned resort guest rooms blending warm hospitality, serene garden access, and effortless everyday comfort.',
    heroHeading: 'Sweets Rooms',
    heroSubheading: 'Gracious comfort for families & weekend escapes.',
    heroImage: '/src/assets/images/sweets_rooms_hero_1797176605188.jpg',
  },
  {
    slug: '/stay/buddha-heights',
    title: 'Buddha Heights',
    category: 'Stay',
    metaDesc: 'Modern Indian architectural residences drawing quiet inspiration from the surrounding landscape and calm hospitality.',
    heroHeading: 'Buddha Heights',
    heroSubheading: 'Contemporary architectural wing designed for calm stays.',
    heroImage: '/src/assets/images/hero_sambodhi_resort_1797081512519.jpg',
  },
  {
    slug: '/experiences',
    title: 'Experiences & Amenities',
    category: 'Experiences',
    metaDesc: 'Unwind beside our palm-fringed outdoor swimming pool, manicured garden lawns, and unhurried nature spaces at Sambodhi Retreat.',
    heroHeading: 'Experiences at an Unhurried Pace',
    heroSubheading: 'Water, manicured gardens, outdoor recreation, and quiet corners.',
    heroImage: '/src/assets/images/hero_sambodhi_resort_1797081512519.jpg',
  },
  {
    slug: '/experiences/swimming-pool',
    title: 'Swimming Pool',
    category: 'Experiences',
    metaDesc: 'Slow down beside the freeform outdoor swimming pool, shaded decks, and palm-lined gardens at Sambodhi Retreat in Dhanbad.',
    heroHeading: 'Swimming Pool & Decks',
    heroSubheading: 'Freeform outdoor waters framed by palms and quiet stone decks.',
    heroImage: '/src/assets/images/videos_poster_pool_nature_1797946110106.jpg',
  },
  {
    slug: '/experiences/nature-outdoors',
    title: 'Nature & Outdoors',
    category: 'Experiences',
    metaDesc: 'Discover manicured gardens, open green lawns, palm-lined walkways, and Jealgora countryside trails at Sambodhi Retreat.',
    heroHeading: 'Nature & Outdoors',
    heroSubheading: 'Manicured gardens and tranquil outdoor walkways.',
    heroImage: '/src/assets/images/resort_gal_aerial_overview_1797933282935.jpg',
  },
  {
    slug: '/experiences/activities',
    title: 'Activities & Recreation',
    category: 'Experiences',
    metaDesc: 'Enjoy Racquetball, Tennis, Cricket, Volleyball, and evening gatherings at Sambodhi Retreat Dhanbad.',
    heroHeading: 'Activities & Recreation',
    heroSubheading: 'Outdoor games and family-friendly gathering spaces.',
    heroImage: '/src/assets/images/grand_convention_lawn_1797081513917.jpg',
  },
  {
    slug: '/experiences/relaxation',
    title: 'Relaxation',
    category: 'Experiences',
    metaDesc: 'Experience quiet outdoor decks and private splash dip pools at selected igloo-style Gol Building cottages.',
    heroHeading: 'Restorative Calm',
    heroSubheading: 'Quiet verandahs and private splash dip pool spaces.',
    heroImage: '/src/assets/images/gol_igloo_pool_cottage_1797081513105.jpg',
  },
  {
    slug: '/dining',
    title: 'Dining & Bit & Bits Café',
    category: 'Dining',
    metaDesc: 'Enjoy multi-cuisine dining and artisanal brews in warm teakwood surroundings at Bit & Bits Café and Restaurant.',
    heroHeading: 'Dining & Bit & Bits Café',
    heroSubheading: 'Warm teakwood interiors, multi-cuisine fare, and fresh espresso craft.',
    heroImage: '/src/assets/images/bit_bits_cafe_dining_1797081513613.jpg',
  },
  {
    slug: '/dining/restaurant',
    title: 'The Restaurant',
    category: 'Dining',
    metaDesc: 'Discover thoughtfully prepared multi-cuisine dining, curated restaurant seating, and warm hospitality at Sambodhi Retreat.',
    heroHeading: 'The Restaurant',
    heroSubheading: 'Thoughtful multi-cuisine dining with attentive table service.',
    heroImage: '/src/assets/images/dining_gal_buffet_display_1797934711449.jpg',
  },
  {
    slug: '/dining/cafe',
    title: 'Bit & Bits Café',
    category: 'Dining',
    metaDesc: 'Slow down at Bit & Bits Café—warm wooden interiors, espresso craft, refreshing coolers, and café plates at Sambodhi Retreat.',
    heroHeading: 'Bit & Bits Café',
    heroSubheading: 'Coffee, conversations & relaxed lounge plates.',
    heroImage: '/src/assets/images/bit_bits_cafe_dining_1797081513613.jpg',
  },
  {
    slug: '/dining/dining-experience',
    title: 'Dining Experience',
    category: 'Dining',
    metaDesc: 'Discover indoor pavilion seating, garden backdrops, day-to-evening ambience, and romantic dining enquiries.',
    heroHeading: 'The Dining Experience',
    heroSubheading: 'Day-to-evening indoor and garden-side dining settings.',
    heroImage: '/src/assets/images/dining_gal_outdoor_garden_table_1797934708596.jpg',
  },
  {
    slug: '/events',
    title: 'Events & Gatherings',
    category: 'Events',
    metaDesc: 'Host unforgettable weddings on manicured open lawns or corporate retreats in our 3,500 sq. ft. soundproof Conference Hall.',
    heroHeading: 'Celebrations & Corporate Events',
    heroSubheading: 'Open-air lawns and soundproof conference facilities off NH-2.',
    heroImage: '/src/assets/images/grand_convention_lawn_1797081513917.jpg',
  },
  {
    slug: '/events/weddings',
    title: 'Weddings',
    category: 'Events',
    metaDesc: 'Celebrate forever at Sambodhi Retreat — grand open-air wedding lawns, floral mandaps, candlelit receptions, and cottage hospitality.',
    heroHeading: 'An Evening to Remember',
    heroSubheading: 'Grand open-air wedding lawns, floral mandaps, and twilight receptions.',
    heroImage: '/src/assets/images/wedding_hero_night_venue_1797243432218.jpg',
  },
  {
    slug: '/events/celebrations',
    title: 'Celebrations',
    category: 'Events',
    metaDesc: 'Celebrate birthdays, anniversaries, and family milestones with warm hospitality and styled dining tables at Sambodhi Retreat.',
    heroHeading: 'The Beauty of Celebrating Together',
    heroSubheading: 'Milestone birthdays, anniversaries, and intimate family gatherings.',
    heroImage: '/src/assets/images/celebration_milestone_setup_1797261917270.jpg',
  },
  {
    slug: '/events/corporate-events',
    title: 'Corporate Events',
    category: 'Events',
    metaDesc: 'Host executive meetings, conferences, seminars, and corporate gatherings in calm architectural spaces off NH-2.',
    heroHeading: 'Where Business Meets Exceptional Hospitality',
    heroSubheading: '3,500 sq. ft. soundproof hall and calm executive retreat grounds.',
    heroImage: '/src/assets/images/events_gal_corporate_conference_1797945649156.jpg',
  },
  {
    slug: '/gallery',
    title: 'Photo Gallery',
    category: 'Gallery',
    metaDesc: 'Browse resort views, timber cottages, poolside courtyards, Bit & Bits Café, and twilight celebration lawns.',
    heroHeading: 'The Visual Portfolio',
    heroSubheading: 'Curated scenes across sanctuary grounds, stays, dining, and events.',
    heroImage: '/src/assets/images/resort_gal_aerial_overview_1797933282935.jpg',
  },
  {
    slug: '/gallery/resort',
    title: 'Resort Gallery',
    category: 'Gallery',
    metaDesc: 'Explore a curated visual portfolio of resort architecture, gardens, water, and evening sanctuary ambience.',
    heroHeading: 'Resort Sanctuary Overview',
    heroSubheading: 'Architecture, palms, water, and quiet light across Sambodhi.',
    heroImage: '/src/assets/images/resort_gal_aerial_overview_1797933282935.jpg',
  },
  {
    slug: '/gallery/accommodation',
    title: 'Accommodation Gallery',
    category: 'Gallery',
    metaDesc: 'Explore intimate interior photography and architectural studies of cottages and suite spaces.',
    heroHeading: 'Your Private Space to Unwind',
    heroSubheading: 'Cottages, suite interiors, and crafted timber details.',
    heroImage: '/src/assets/images/honeymoon_cottage_suite_1797081513873.jpg',
  },
  {
    slug: '/gallery/dining',
    title: 'Dining Gallery',
    category: 'Gallery',
    metaDesc: 'Explore restaurant ambience, Bit & Bits Café interiors, beverages, desserts, and candlelit table scenes.',
    heroHeading: 'Dining & Bit & Bits Café',
    heroSubheading: 'Table styling, artisanal pours, and warm evening lighting.',
    heroImage: '/src/assets/images/dining_gal_outdoor_garden_table_1797934708596.jpg',
  },
  {
    slug: '/gallery/events',
    title: 'Events Gallery',
    category: 'Gallery',
    metaDesc: 'Explore wedding lawns, floral mandaps, reception stages, family celebrations, and executive conference setups.',
    heroHeading: 'Every Occasion Deserves Beauty',
    heroSubheading: 'Lawns, floral mandaps, and twilight celebration atmospheres.',
    heroImage: '/src/assets/images/events_gal_hero_twilight_lawn_1797945642196.jpg',
  },
  {
    slug: '/gallery/videos',
    title: 'Videos Gallery',
    category: 'Gallery',
    metaDesc: 'Experience Sambodhi Retreat in motion—watch the verified preview film and explore curated film chapters.',
    heroHeading: 'Experience Sambodhi in Motion',
    heroSubheading: 'Cinematic twilight previews and curated resort film chapters.',
    heroImage: '/src/assets/images/videos_poster_aerial_sanctuary_1797946109677.jpg',
  },
  {
    slug: '/contact',
    title: 'Contact & Directions',
    category: 'Contact',
    metaDesc: 'Connect with Sambodhi Retreat reservations off NH-2, Jealgora, Govindpur, Dhanbad, view directions, or submit a guest enquiry.',
    heroHeading: 'Connect with Our Sanctuary',
    heroSubheading: 'Uttrayan NH-2, Jealgora, Govindpur, Dhanbad, Jharkhand – 828109.',
    heroImage: '/src/assets/images/hero_sambodhi_resort_1797081512519.jpg',
  },
  {
    slug: '/book',
    title: 'Reserve Your Stay',
    category: 'Contact',
    metaDesc: 'Submit a direct availability and stay enquiry for Tree Cottages, suites, or rooms at Sambodhi Retreat.',
    heroHeading: 'Reserve Your Stay',
    heroSubheading: 'Direct availability enquiry with our reservations desk.',
    heroImage: '/src/assets/images/dhanbad_tree_cottage_1797081512579.jpg',
  },
  {
    slug: '/destinations/dhanbad',
    title: 'Dhanbad',
    category: 'About',
    metaDesc: 'Our flagship nature sanctuary off NH-2, Jealgora, Govindpur, Dhanbad featuring cottages, pool, dining, and event lawns.',
    heroHeading: 'Sambodhi Retreat — Dhanbad',
    heroSubheading: 'Uttrayan NH-2, Jealgora, Govindpur, Dhanbad, Jharkhand – 828109.',
    heroImage: '/src/assets/images/hero_sambodhi_resort_1797081512519.jpg',
  },
  {
    slug: '/destinations/bodhgaya',
    title: 'Bodhgaya',
    category: 'About',
    metaDesc: 'Explore Sambodhi Retreat Bodhgaya near the Mahabodhi Temple along Gaya-Dobhi Road, Bihar.',
    heroHeading: 'Sambodhi Retreat — Bodhgaya',
    heroSubheading: 'Sister sanctuary near the spiritual heritage of Bodhgaya, Bihar.',
    heroImage: '/src/assets/images/gol_igloo_pool_cottage_1797081513105.jpg',
  },
  {
    slug: '/privacy-policy',
    title: 'Privacy Policy',
    category: 'Legal',
    metaDesc: 'Privacy Policy for Sambodhi Retreat guest enquiries and website services.',
    heroHeading: 'Privacy Policy',
    heroSubheading: 'How Sambodhi Retreat handles guest enquiries and personal data.',
    heroImage: '/src/assets/images/hero_sambodhi_resort_1797081512519.jpg',
  },
  {
    slug: '/terms-and-conditions',
    title: 'Terms & Conditions',
    category: 'Legal',
    metaDesc: 'Terms and Conditions for Sambodhi Retreat reservations and hospitality enquiries.',
    heroHeading: 'Terms & Conditions',
    heroSubheading: 'Reservation enquiry guidelines and property terms.',
    heroImage: '/src/assets/images/hero_sambodhi_resort_1797081512519.jpg',
  },
];

function guessMediaCategory(filename: string): string {
  const f = filename.toLowerCase();
  if (f.includes('wedding')) return 'Weddings';
  if (f.includes('celebration') || f.includes('family')) return 'Celebrations';
  if (f.includes('corporate') || f.includes('conference')) return 'Corporate Events';
  if (f.includes('cafe') || f.includes('coffee') || f.includes('bit_bits')) return 'Bit & Bits Café';
  if (f.includes('dining') || f.includes('restaurant') || f.includes('buffet') || f.includes('breakfast') || f.includes('tableware')) return 'Dining';
  if (f.includes('cottage') || f.includes('gol_') || f.includes('sweets_') || f.includes('honeymoon') || f.includes('room')) return 'Accommodation';
  if (f.includes('event') || f.includes('lawn') || f.includes('reception') || f.includes('mandap')) return 'Private Gatherings';
  return 'Resort';
}

function humanizeFilename(filename: string): string {
  return filename
    .replace(/_\d{10,}\.\w+$/, '')
    .replace(/\.\w+$/, '')
    .replace(/[_-]+/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .trim();
}

export function seedDatabaseIfEmpty(): void {
  ensureDefaultRoles();
  const ts = nowIso();

  withTransaction(() => {
    // 1. Site settings
    const settingsCount = (db.prepare('SELECT COUNT(*) AS cnt FROM site_settings').get() as { cnt: number }).cnt;
    if (settingsCount === 0) {
      const insertSetting = db.prepare(
        'INSERT INTO site_settings (key, value_json, updated_at) VALUES (?, ?, ?)'
      );
      insertSetting.run(
        'contact',
        JSON.stringify({
          businessName: 'Sambodhi Retreat',
          phone: '8298314705',
          phoneHref: 'tel:+918298314705',
          whatsappDigits: '918298314705',
          email: 'infodhanbad@sambodhiretreat.com',
          address: 'Uttrayan NH-2, Jealgora, Govindpur, Dhanbad, Jharkhand – 828109',
          mapsDirectionsHref:
            'https://www.google.com/maps/search/?api=1&query=Uttrayan+NH-2,+Jealgora,+Govindpur,+Dhanbad,+Jharkhand+828109',
        }),
        ts
      );
      insertSetting.run(
        'header',
        JSON.stringify({
          logoUrl: '/assets/aistudio/sambodhi_82ee6c0b.jpg',
          ctaLabel: 'Book Your Stay',
          ctaLink: '#book',
        }),
        ts
      );
      insertSetting.run(
        'robots_txt',
        JSON.stringify({
          content: 'User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/admin',
        }),
        ts
      );
      insertSetting.run(
        'publishing',
        JSON.stringify({
          lastPublishedAt: ts,
          siteStatus: 'published',
        }),
        ts
      );
    }

    // 2. Theme settings
    const themeCount = (db.prepare('SELECT COUNT(*) AS cnt FROM theme_settings').get() as { cnt: number }).cnt;
    if (themeCount === 0) {
      db.prepare(
        `INSERT INTO theme_settings (
          id, active_preset, primary_color, secondary_color, accent_color, background_color,
          heading_font, body_font, button_style, button_radius, section_spacing,
          container_width, image_radius, header_style, footer_style, updated_at
        ) VALUES ('default', 'midnight-forest', '#101E19', '#172B22', '#C6A66A', '#F5F1E8',
          'Cormorant Garamond', 'Manrope', 'solid', '0px', 'comfortable', '1440px', '0px',
          'transparent-home', 'midnight', ?)`
      ).run(ts);
    }

    // 3. Footer settings
    const footerCount = (db.prepare('SELECT COUNT(*) AS cnt FROM footer_settings').get() as { cnt: number }).cnt;
    if (footerCount === 0) {
      db.prepare(
        `INSERT INTO footer_settings (
          id, logo_url, tagline, description, address, phone, email,
          social_links_json, useful_links_json, copyright_text, layout_style, updated_at
        ) VALUES ('default', ?, ?, ?, ?, ?, ?, ?, ?, ?, 'editorial', ?)`
      ).run(
        '/assets/aistudio/sambodhi_82ee6c0b.jpg',
        'Where tranquil nature, timeless Indian warmth, and bespoke architecture convene across Dhanbad and Bodhgaya.',
        'Sambodhi Retreat — A nature-inspired luxury sanctuary off NH-2, Jealgora, Govindpur, Dhanbad.',
        'Uttrayan NH-2, Jealgora, Govindpur, Dhanbad, Jharkhand – 828109',
        '8298314705',
        'infodhanbad@sambodhiretreat.com',
        JSON.stringify([
          { label: 'Instagram', url: '' },
          { label: 'Facebook', url: '' },
          { label: 'YouTube', url: '' },
        ]),
        JSON.stringify([
          { label: 'Privacy Policy', to: '/privacy-policy' },
          { label: 'Terms & Conditions', to: '/terms-and-conditions' },
          { label: 'Dhanbad Sanctuary', to: '/destinations/dhanbad' },
          { label: 'Bodhgaya Sanctuary', to: '/destinations/bodhgaya' },
        ]),
        `© ${new Date().getFullYear()} Sambodhi Retreat. All rights reserved.`,
        ts
      );
    }

    // 4. Navigation items
    const navCount = (db.prepare('SELECT COUNT(*) AS cnt FROM navigation_items').get() as { cnt: number }).cnt;
    if (navCount === 0) {
      const insertNav = db.prepare(
        `INSERT INTO navigation_items (id, parent_key, label, to_path, subtitle, is_cta, sort_order, visible)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      );
      const topNav = [
        ['nav-about', 'About', '/about', 'Our Story & Destinations'],
        ['nav-stay', 'Stay', '/stay', 'Cottages & Residences'],
        ['nav-exp', 'Experiences', '/experiences', 'Pool, Nature & Recreation'],
        ['nav-dining', 'Dining', '/dining', 'Restaurant & Bit & Bits Café'],
        ['nav-events', 'Events', '/events', 'Weddings, Celebrations & Corporate'],
        ['nav-gallery', 'Gallery', '/gallery', 'Photos & Cinematic Films'],
        ['nav-contact', 'Contact', '/contact', 'Directions & Enquiries'],
      ];
      topNav.forEach(([id, label, toPath, subtitle], idx) => {
        insertNav.run(id, 'top', label, toPath, subtitle, 0, idx, 1);
      });
      insertNav.run('nav-cta', 'top', 'Book Your Stay', '#book', 'Reserve directly', 1, 99, 1);
    }

    // 5. Pages, page_sections, and seo_metadata
    const pageCount = (db.prepare('SELECT COUNT(*) AS cnt FROM pages').get() as { cnt: number }).cnt;
    if (pageCount === 0) {
      const insertPage = db.prepare(
        `INSERT INTO pages (id, slug, title, category, status, draft_data_json, published_data_json, published_at, updated_by, created_at, updated_at)
         VALUES (?, ?, ?, ?, 'published', ?, ?, ?, 'system', ?, ?)`
      );
      const insertSection = db.prepare(
        `INSERT INTO page_sections (id, page_id, section_key, section_type, label, sort_order, visible, draft_json, published_json, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, 1, ?, ?, ?)`
      );
      const insertSeo = db.prepare(
        `INSERT OR IGNORE INTO seo_metadata (id, page_slug, seo_title, meta_description, canonical_url, focus_keyword, og_title, og_description, og_image, robots_index, schema_type, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)`
      );

      for (const p of PAGE_SEEDS) {
        const pageId = `page-${p.slug === '/' ? 'home' : p.slug.slice(1).replace(/\//g, '-')}`;
        const pageMeta = {
          heroHeading: p.heroHeading,
          heroSubheading: p.heroSubheading,
          heroImage: p.heroImage,
          ctaLabel: p.ctaLabel || 'Enquire Now',
          ctaLink: p.ctaLink || '/contact',
        };
        const json = JSON.stringify(pageMeta);
        insertPage.run(pageId, p.slug, p.title, p.category, json, json, ts, ts, ts);

        const heroSection = JSON.stringify({
          heading: p.heroHeading,
          body: p.heroSubheading,
          ctaLabel: p.ctaLabel || 'Explore',
          ctaLink: p.ctaLink || '/contact',
          imageUrl: p.heroImage,
          videoUrl: '',
          caption: p.title,
          backgroundColor: '#101E19',
          textColor: '#F5F1E8',
          textAlign: 'left',
          spacing: 'spacious',
          layout: 'full-bleed',
        });
        insertSection.run(
          `${pageId}-hero`,
          pageId,
          'hero',
          'hero',
          'Hero Banner',
          0,
          heroSection,
          heroSection,
          ts
        );

        const editorialSection = JSON.stringify({
          heading: `Discover ${p.title}`,
          body: p.metaDesc,
          ctaLabel: 'Book Your Stay',
          ctaLink: '/book',
          imageUrl: p.heroImage,
          videoUrl: '',
          caption: 'Sambodhi Retreat · Dhanbad',
          backgroundColor: '#F5F1E8',
          textColor: '#292A25',
          textAlign: 'left',
          spacing: 'comfortable',
          layout: 'split',
        });
        insertSection.run(
          `${pageId}-intro`,
          pageId,
          'editorial_intro',
          'editorial',
          'Editorial Overview',
          1,
          editorialSection,
          editorialSection,
          ts
        );

        insertSeo.run(
          `seo-${pageId}`,
          p.slug,
          p.slug === '/' ? 'Sambodhi Retreat – Luxury Nature Resort in Dhanbad & Bodhgaya' : `${p.title} | Sambodhi Retreat`,
          p.metaDesc,
          p.slug,
          p.title.toLowerCase(),
          `${p.title} | Sambodhi Retreat`,
          p.metaDesc,
          p.heroImage,
          p.slug === '/gallery/videos' ? 'VideoGallery' : 'WebPage',
          ts
        );
      }
    }

    // 6. Seed media_assets from existing optimised images on disk
    const mediaCount = (db.prepare('SELECT COUNT(*) AS cnt FROM media_assets').get() as { cnt: number }).cnt;
    if (mediaCount === 0) {
      const imagesDir = path.join(PROJECT_ROOT, 'src', 'assets', 'images');
      if (fs.existsSync(imagesDir)) {
        const files = fs
          .readdirSync(imagesDir)
          .filter((f) => f.endsWith('.jpg') && !f.endsWith('-768.jpg'))
          .sort();

        const insertMedia = db.prepare(
          `INSERT INTO media_assets (
            id, filename, original_name, mime_type, size_bytes, width, height,
            url, webp_url, thumb_url, title, alt_text, description, category, source, uploaded_by, created_at, updated_at
          ) VALUES (?, ?, ?, 'image/jpeg', ?, NULL, NULL, ?, ?, ?, ?, ?, '', ?, 'bundled', 'system', ?, ?)`
        );

        for (const file of files) {
          const full = path.join(imagesDir, file);
          const stat = fs.statSync(full);
          const base = file.slice(0, -4);
          const webpPath = path.join(imagesDir, `${base}.webp`);
          const thumbPath = path.join(imagesDir, `${base}-768.webp`);
          const title = humanizeFilename(file);
          const category = guessMediaCategory(file);
          insertMedia.run(
            `med-${crypto.createHash('md5').update(file).digest('hex').slice(0, 12)}`,
            file,
            file,
            stat.size,
            `/src/assets/images/${file}`,
            fs.existsSync(webpPath) ? `/src/assets/images/${base}.webp` : null,
            fs.existsSync(thumbPath) ? `/src/assets/images/${base}-768.webp` : null,
            title,
            title,
            category,
            ts,
            ts
          );
        }
      }
    }

    // 7. Videos (seed the sole verified MP4 on disk)
    const videoCount = (db.prepare('SELECT COUNT(*) AS cnt FROM videos').get() as { cnt: number }).cnt;
    if (videoCount === 0) {
      const mp4Path = path.join(PROJECT_ROOT, 'public', 'assets', 'videos', 'sambodhi-wedding-film.mp4');
      const sizeBytes = fs.existsSync(mp4Path) ? fs.statSync(mp4Path).size : 0;
      db.prepare(
        `INSERT INTO videos (
          id, title, description, category, video_url, poster_url, duration_label, duration_seconds,
          mime_type, size_bytes, featured, is_hero_bg, is_wedding_film, visible, sort_order, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'video/mp4', ?, 1, 0, 1, 1, 0, ?, ?)`
      ).run(
        'vid-wedding-film',
        'An Evening to Remember — Sambodhi Wedding Film',
        'Verified 17-second twilight celebration film captured at Sambodhi Retreat.',
        'Weddings',
        '/assets/videos/sambodhi-wedding-film.mp4',
        '/assets/videos/sambodhi-wedding-film-poster.jpg',
        '0:17',
        17.3,
        sizeBytes,
        ts,
        ts
      );
    }

    // 8. Gallery items
    const galleryCount = (db.prepare('SELECT COUNT(*) AS cnt FROM gallery_items').get() as { cnt: number }).cnt;
    if (galleryCount === 0) {
      const mediaRows = db
        .prepare('SELECT id, url, title, alt_text, category FROM media_assets ORDER BY filename')
        .all() as Array<{ id: string; url: string; title: string; alt_text: string; category: string }>;

      const insertGallery = db.prepare(
        `INSERT INTO gallery_items (id, category, media_id, image_url, title, caption, alt_text, sort_order, featured, visible, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)`
      );

      const categoryMap: Record<string, string> = {
        Resort: 'Resort',
        Accommodation: 'Accommodation',
        Dining: 'Dining',
        'Bit & Bits Café': 'Dining',
        Weddings: 'Events',
        Celebrations: 'Events',
        'Corporate Events': 'Events',
        'Private Gatherings': 'Events',
      };

      const counters: Record<string, number> = {};
      for (const m of mediaRows) {
        const gCat = categoryMap[m.category] || 'Resort';
        const idx = counters[gCat] ?? 0;
        counters[gCat] = idx + 1;
        insertGallery.run(
          `gal-${m.id}`,
          gCat,
          m.id,
          m.url,
          m.title,
          `${m.category} · Sambodhi Retreat`,
          m.alt_text || m.title,
          idx,
          idx < 2 ? 1 : 0,
          ts,
          ts
        );
      }
    }

    // 9. Accommodation (5 official categories)
    const accCount = (db.prepare('SELECT COUNT(*) AS cnt FROM accommodation').get() as { cnt: number }).cnt;
    if (accCount === 0) {
      const insertAcc = db.prepare(
        `INSERT INTO accommodation (
          id, slug, name, tagline, short_description, overview, starting_rate, rate_note, occupancy,
          architecture_note, features_json, amenities_json, image_url, video_url, gallery_json,
          featured, published, sort_order, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, '', ?, 1, 1, ?, ?)`
      );
      const rooms = [
        [
          'acc-tree-cottages', 'tree-cottages', 'Tree Cottages', 'Elevated Timber Sanctuary Amidst Lush Canopy',
          'Timber-crafted cottages nestled amongst mature trees, offering cool natural insulation and peaceful veranda views.',
          'Designed to harmonize with the surrounding greenery of Dhanbad, the Tree Cottages elevate your stay above landscaped garden pathways.',
          '₹5,000 onwards', 'Tariffs vary by travel dates, occupancy, and availability.', '2 Adults (Extra bedding on request)',
          'Elevated woodland & grass-clad timber cottage design',
          ['Private verandah deck overlooking resort greenery', 'Natural timber interior finishes', 'En-suite bathroom with hot & cold water', 'Dedicated seating nook for morning tea'],
          ['Air Conditioning', 'Complimentary Wi-Fi', 'Room Service', 'Tea & Coffee Maker', 'Daily Housekeeping', 'Swimming Pool Access'],
          '/src/assets/images/dhanbad_tree_cottage_1797081512579.jpg',
          ['/src/assets/images/dhanbad_tree_cottage_1797081512579.jpg', '/src/assets/images/hero_sambodhi_resort_1797081512519.jpg'],
        ],
        [
          'acc-honeymoon', 'honeymoon-cottage', 'Honeymoon Cottage', 'Intimate Pinewood Cluster Retreat',
          'Distinctive pyramid-style cluster cottages panelled in warm pine wood with brick-corbelled walls and serene privacy.',
          'Crafted as a quiet sanctuary for couples, combining energy-efficient brick-corbelled walls, steep pitched roofs, and warm pinewood panelling.',
          '₹6,500 onwards', 'Tariffs vary by travel dates, occupancy, and availability.', '2 Adults',
          'Pyramid-roof cluster cottage with pinewood panelling',
          ['Plush king-size bed in warm pinewood suite', 'Energy-efficient pitched roof glazing', 'Private garden-facing patio', 'Spacious contemporary bath sanctuary'],
          ['Air Conditioning', 'Complimentary Wi-Fi', 'In-Room Dining', 'Tea & Coffee Setup', 'Daily Housekeeping', 'Swimming Pool Access'],
          '/src/assets/images/honeymoon_cottage_suite_1797081513873.jpg',
          ['/src/assets/images/honeymoon_cottage_suite_1797081513873.jpg', '/src/assets/images/hero_sambodhi_resort_1797081512519.jpg'],
        ],
        [
          'acc-gol', 'gol-building', 'Gol Building', 'Iconic Shell Architecture & Splash Dip Pools',
          'Signature curved igloo-inspired cottages engineered for natural thermal coolness, with select units featuring private splash pools.',
          'Rounded shell geometry keeps interiors cooler than the outdoors, with select residences opening onto private plunge splash pools.',
          '₹4,500 onwards', 'Tariffs vary by travel dates, occupancy, and availability.', '2–3 Guests',
          'Domed shell insulation design · Select private splash pool units',
          ['Curved shell structure for passive thermal comfort', 'Private splash pool in select suites', 'Stone-paved outdoor sit-out', 'Quiet acoustic privacy'],
          ['Air Conditioning', 'Complimentary Wi-Fi', 'Select Private Dip Pool', 'Room Service', 'Daily Housekeeping', 'Main Pool Access'],
          '/src/assets/images/gol_igloo_pool_cottage_1797081513105.jpg',
          ['/src/assets/images/gol_igloo_pool_cottage_1797081513105.jpg', '/src/assets/images/hero_sambodhi_resort_1797081512519.jpg'],
        ],
        [
          'acc-sweets', 'sweets-rooms', 'Sweets Rooms', 'Gracious Comfort for Families & Weekend Escapes',
          'Well-proportioned resort guest rooms blending warm hospitality, serene garden access, and effortless everyday comfort.',
          'Tailored for families, leisure guests, and celebration attendees near the restaurant, Bit & Bits Café, and pool.',
          '₹3,500–₹5,000', 'Tariffs vary by travel dates, occupancy, and availability.', '2–3 Guests',
          'Garden-wing resort guest rooms with warm natural accents',
          ['Spacious sleeping & lounge layout', 'Direct access to landscaped gardens & pool', 'Modern en-suite bath amenities', 'Ideal for family stays and guest blocks'],
          ['Air Conditioning', 'Complimentary Wi-Fi', '24-Hour Front Desk', 'Room Service', 'Laundry Service', 'Parking Facility'],
          '/src/assets/images/sweets_rooms_hero_1797176605188.jpg',
          ['/src/assets/images/sweets_rooms_hero_1797176605188.jpg', '/src/assets/images/bit_bits_cafe_dining_1797081513613.jpg'],
        ],
        [
          'acc-buddha', 'buddha-heights', 'Buddha Heights', 'Contemporary Architectural Wing',
          'Modern Indian architectural residences drawing quiet inspiration from the surrounding landscape and calm hospitality.',
          'Clean architectural lines, natural textures, and calm indoor-outdoor flow tailored for discerning travelers and leadership retreats.',
          'Price on request', 'Contact our Dhanbad reservations desk for bespoke quotes and dates.', 'Enquire for suite configuration',
          'Contemporary Indian architecture inspired by natural habitats',
          ['Refined contemporary interiors', 'Quiet orientation overlooking greens', 'Dedicated workspace & lounge', 'Priority corporate stay coordination'],
          ['Air Conditioning', 'High-Speed Wi-Fi', 'In-Room Dining', 'Concierge & Travel Desk', 'Conference Hall Proximity', 'Swimming Pool Access'],
          '/src/assets/images/hero_sambodhi_resort_1797081512519.jpg',
          ['/src/assets/images/hero_sambodhi_resort_1797081512519.jpg', '/src/assets/images/bit_bits_cafe_dining_1797081513613.jpg'],
        ],
      ] as const;

      rooms.forEach((r, idx) => {
        insertAcc.run(
          r[0], r[1], r[2], r[3], r[4], r[5], r[6], r[7], r[8], r[9],
          JSON.stringify(r[10]), JSON.stringify(r[11]), r[12], JSON.stringify(r[13]), idx, ts
        );
      });
    }

    // 10. Separate Restaurant & Bit & Bits Café dining categories + items
    const dcCount = (db.prepare('SELECT COUNT(*) AS cnt FROM dining_categories').get() as { cnt: number }).cnt;
    if (dcCount === 0) {
      const insertCat = db.prepare(
        `INSERT INTO dining_categories (id, venue, slug, label, editorial_note, sort_order, visible)
         VALUES (?, ?, ?, ?, ?, ?, 1)`
      );
      const insertItem = db.prepare(
        `INSERT INTO menu_items (id, venue, category_id, name, description, price, dietary, available, is_signature, image_url, image_alt, sort_order, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?, ?, ?)`
      );

      // Restaurant categories
      const restCats: Array<[string, string, string, string]> = [
        ['rest-starters', 'starters', 'Starters & Appetizers', 'Warm plates prepared to open an unhurried evening.'],
        ['rest-mains', 'main-course', 'Main Course', 'Signature multi-cuisine curries, tandoor classics, and seasonal favourites.'],
        ['rest-breads', 'breads-rice', 'Breads & Rice', 'Freshly baked tandoori breads and fragrant basmati preparations.'],
        ['rest-desserts', 'desserts', 'Desserts', 'Traditional and contemporary sweet finishes.'],
      ];
      restCats.forEach(([id, slug, label, note], idx) => {
        insertCat.run(id, 'restaurant', slug, label, note, idx);
      });

      // Café categories (strictly separate from restaurant)
      const cafeCats: Array<[string, string, string, string]> = [
        ['cafe-hot-coffee', 'hot-coffee', 'Hot Coffee', 'Freshly pulled espresso classics and velvety steamed milk pours.'],
        ['cafe-cold-coffee', 'cold-coffee', 'Cold Coffee', 'Chilled espresso blends layered over ice.'],
        ['cafe-tea', 'tea', 'Tea & Infusions', 'Aromatic steeped leaves and spiced infusions.'],
        ['cafe-mocktails', 'mocktails', 'Mocktails & Coolers', 'Zero-proof botanical refreshers.'],
        ['cafe-bites', 'quick-bites', 'Sandwiches, Burgers & Bites', 'Warm café plates crafted to order.'],
        ['cafe-desserts', 'desserts', 'Desserts & Bakery', 'Croissants, pastries, and sweet lounge treats.'],
      ];
      cafeCats.forEach(([id, slug, label, note], idx) => {
        insertCat.run(id, 'cafe', slug, label, note, idx);
      });

      // Sample starter records with null prices (never inventing official prices!)
      insertItem.run(
        'mi-cafe-cappuccino', 'cafe', 'cafe-hot-coffee', 'House Rosetta Cappuccino',
        'Double shot of freshly pulled espresso balanced under velvety micro-foamed milk.', null,
        'veg', 1, '/src/assets/images/bit_bits_cafe_dining_1797081513613.jpg', 'House cappuccino', 0, ts
      );
      insertItem.run(
        'mi-rest-buffet', 'restaurant', 'rest-mains', 'Chef’s Seasonal Main Course',
        'Multi-cuisine entrée selection available in the dining hall. Update official dish name & tariff in Dining Manager.', null,
        'veg', 1, '/src/assets/images/dining_gal_buffet_display_1797934711449.jpg', 'Dining hall presentation', 0, ts
      );
    }

    // 11. Event categories
    const evtCount = (db.prepare('SELECT COUNT(*) AS cnt FROM event_categories').get() as { cnt: number }).cnt;
    if (evtCount === 0) {
      const insertEvt = db.prepare(
        `INSERT INTO event_categories (
          id, slug, title, subtitle, description, cta_label, cta_link, enquiry_heading,
          image_url, video_url, gallery_json, show_enquiry_form, published, sort_order, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 1, ?, ?)`
      );
      const events = [
        [
          'evt-weddings', 'weddings', 'Weddings', 'Grand Open-Air Lawns & Twilight Receptions',
          'Celebrate forever across manicured wedding lawns, floral mandaps, and candlelit reception spaces paired with on-site cottage stays.',
          'Plan Your Wedding', '/events/weddings#enquiry', 'Wedding Enquiry',
          '/src/assets/images/wedding_hero_night_venue_1797243432218.jpg', '/assets/videos/sambodhi-wedding-film.mp4',
          ['/src/assets/images/wedding_royal_mandap_1797243432835.jpg', '/src/assets/images/wedding_reception_dinner_1797243433971.jpg'],
        ],
        [
          'evt-celebrations', 'celebrations', 'Celebrations', 'Milestone Family Occasions',
          'Warm, joyful gatherings for milestone birthdays, anniversary dinners, and intimate family celebrations under open skies.',
          'Plan a Celebration', '/events/celebrations#enquiry', 'Celebration Enquiry',
          '/src/assets/images/celebration_milestone_setup_1797261917270.jpg', '',
          ['/src/assets/images/celebration_memorable_twilight_1797261917932.jpg'],
        ],
        [
          'evt-corporate', 'corporate-events', 'Corporate Events', '3,500 sq. ft. Soundproof Hall',
          'Contemporary executive meetings, conferences, seminars, and leadership retreats in calm architectural spaces off NH-2.',
          'Request Conference Quote', '/events/corporate-events#enquiry', 'Corporate Event Enquiry',
          '/src/assets/images/events_gal_corporate_conference_1797945649156.jpg', '',
          ['/src/assets/images/grand_convention_lawn_1797081513917.jpg'],
        ],
        [
          'evt-private', 'private-gatherings', 'Private Gatherings', 'Bespoke Courtyard & Dinner Hosting',
          'Intimate garden dinners, reunion soirées, and curated private hospitality tailored to your guest list.',
          'Enquire for Private Events', '/events#enquiry', 'Private Gathering Enquiry',
          '/src/assets/images/events_gal_family_celebration_1797945648094.jpg', '',
          ['/src/assets/images/dining_gal_outdoor_garden_table_1797934708596.jpg'],
        ],
      ] as const;

      events.forEach((e, idx) => {
        insertEvt.run(e[0], e[1], e[2], e[3], e[4], e[5], e[6], e[7], e[8], e[9], JSON.stringify(e[10]), idx, ts);
      });
    }

    // 12. Migrate any existing data/enquiries.json entries
    const legacyFile = path.join(DATA_DIR, 'enquiries.json');
    if (fs.existsSync(legacyFile)) {
      const existingCount = (db.prepare('SELECT COUNT(*) AS cnt FROM enquiries').get() as { cnt: number }).cnt;
      if (existingCount === 0) {
        const legacy = safeJsonParse<Array<Record<string, unknown>>>(fs.readFileSync(legacyFile, 'utf-8'), []);
        const insertEnq = db.prepare(
          `INSERT OR IGNORE INTO enquiries (
            id, reference_id, type, name, company_name, phone, email, subject, message,
            details_json, status, internal_notes, created_at, updated_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'New', '', ?, ?)`
        );
        for (const item of legacy) {
          const payload = (item.payload ?? {}) as Record<string, unknown>;
          const ref = String(item.id || `SR-${crypto.randomBytes(3).toString('hex').toUpperCase()}`);
          const createdAt = String(item.createdAt || ts);
          insertEnq.run(
            crypto.randomUUID(),
            ref,
            String(item.type || 'contact'),
            String(payload.guestName || payload.name || ''),
            String(payload.companyName || ''),
            String(payload.phone || ''),
            String(payload.email || ''),
            String(payload.subject || payload.eventType || payload.accommodationPreference || ''),
            String(payload.message || payload.requirements || payload.notes || ''),
            JSON.stringify(payload),
            createdAt,
            createdAt
          );
        }
      }
    }
  });
}
