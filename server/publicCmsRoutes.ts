import { Router } from 'express';
import { db, safeJsonParse } from './db.ts';

export const publicCmsRouter = Router();

// Public read-only published CMS bootstrap payload (never exposes drafts, admin users, or enquiries)
publicCmsRouter.get('/bootstrap', (_req, res) => {
  res.setHeader('Cache-Control', 'public, max-age=30, stale-while-revalidate=60');

  const settingRows = db
    .prepare("SELECT key, value_json FROM site_settings WHERE key IN ('contact', 'header', 'publishing')")
    .all() as Array<{ key: string; value_json: string }>;
  const siteSettings: Record<string, unknown> = {};
  for (const r of settingRows) {
    siteSettings[r.key] = safeJsonParse(r.value_json, {});
  }

  const theme = db.prepare('SELECT * FROM theme_settings WHERE id = ?').get('default') ?? null;
  const footerRow = db.prepare('SELECT * FROM footer_settings WHERE id = ?').get('default') as Record<string, unknown> | undefined;
  const footer = footerRow
    ? {
        ...footerRow,
        socialLinks: safeJsonParse(String(footerRow.social_links_json || '[]'), []),
        usefulLinks: safeJsonParse(String(footerRow.useful_links_json || '[]'), []),
      }
    : null;

  const navigation = db
    .prepare('SELECT id, parent_key, label, to_path, subtitle, is_cta, sort_order FROM navigation_items WHERE visible = 1 ORDER BY sort_order ASC')
    .all();

  const seoRows = db
    .prepare('SELECT page_slug, seo_title, meta_description, canonical_url, og_title, og_description, og_image, robots_index, schema_type FROM seo_metadata')
    .all();

  const accommodationRows = db
    .prepare('SELECT * FROM accommodation WHERE published = 1 ORDER BY sort_order ASC')
    .all() as Array<Record<string, unknown>>;
  const accommodation = accommodationRows.map((r) => ({
    id: r.id,
    slug: r.slug,
    name: r.name,
    tagline: r.tagline,
    shortDescription: r.short_description,
    overview: r.overview,
    startingRate: r.starting_rate,
    rateNote: r.rate_note,
    occupancy: r.occupancy,
    architectureNote: r.architecture_note,
    features: safeJsonParse(String(r.features_json || '[]'), []),
    amenities: safeJsonParse(String(r.amenities_json || '[]'), []),
    imageUrl: r.image_url,
    videoUrl: r.video_url,
    gallery: safeJsonParse(String(r.gallery_json || '[]'), []),
    featured: Boolean(r.featured),
    sortOrder: r.sort_order,
  }));

  const eventRows = db
    .prepare('SELECT * FROM event_categories WHERE published = 1 ORDER BY sort_order ASC')
    .all() as Array<Record<string, unknown>>;
  const events = eventRows.map((r) => ({
    id: r.id,
    slug: r.slug,
    title: r.title,
    subtitle: r.subtitle,
    description: r.description,
    ctaLabel: r.cta_label,
    ctaLink: r.cta_link,
    enquiryHeading: r.enquiry_heading,
    imageUrl: r.image_url,
    videoUrl: r.video_url,
    gallery: safeJsonParse(String(r.gallery_json || '[]'), []),
    showEnquiryForm: Boolean(r.show_enquiry_form),
  }));

  const diningCategories = db
    .prepare('SELECT id, venue, slug, label, editorial_note, sort_order FROM dining_categories WHERE visible = 1 ORDER BY sort_order ASC')
    .all();

  const menuItems = db
    .prepare('SELECT id, venue, category_id, name, description, price, dietary, is_signature, image_url, image_alt, sort_order FROM menu_items WHERE available = 1 ORDER BY sort_order ASC')
    .all();

  const galleryItems = db
    .prepare('SELECT id, category, image_url, title, caption, alt_text, featured, sort_order FROM gallery_items WHERE visible = 1 ORDER BY sort_order ASC')
    .all();

  const videos = db
    .prepare('SELECT id, title, description, category, video_url, poster_url, duration_label, duration_seconds, featured, is_hero_bg, is_wedding_film, sort_order FROM videos WHERE visible = 1 ORDER BY sort_order ASC')
    .all();

  res.json({
    siteSettings,
    theme,
    footer,
    navigation,
    seo: seoRows,
    accommodation,
    events,
    diningCategories,
    menuItems,
    galleryItems,
    videos,
  });
});

// Published page sections only (drafts never returned here)
publicCmsRouter.get('/page', (req, res) => {
  const slug = String(req.query.slug || '/');
  const page = db
    .prepare('SELECT id, slug, title, category, status, published_data_json, published_at FROM pages WHERE slug = ?')
    .get(slug) as Record<string, unknown> | undefined;

  if (!page || page.status !== 'published') {
    res.status(404).json({ error: 'Page not published.' });
    return;
  }

  const sectionRows = db
    .prepare('SELECT id, section_key, section_type, label, sort_order, published_json FROM page_sections WHERE page_id = ? AND visible = 1 ORDER BY sort_order ASC')
    .all(String(page.id)) as Array<Record<string, unknown>>;

  res.json({
    id: page.id,
    slug: page.slug,
    title: page.title,
    category: page.category,
    publishedAt: page.published_at,
    data: safeJsonParse(String(page.published_data_json || '{}'), {}),
    sections: sectionRows.map((s) => ({
      id: s.id,
      sectionKey: s.section_key,
      sectionType: s.section_type,
      label: s.label,
      sortOrder: s.sort_order,
      data: safeJsonParse(String(s.published_json || '{}'), {}),
    })),
  });
});
