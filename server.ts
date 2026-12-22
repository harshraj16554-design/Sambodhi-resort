import express from 'express';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { db, DATA_DIR, IMAGES_UPLOAD_DIR, VIDEOS_UPLOAD_DIR, nowIso, safeJsonParse } from './server/db.ts';
import { ensureEnvAdminSeed } from './server/auth.ts';
import { seedDatabaseIfEmpty } from './server/seed.ts';
import { adminRouter } from './server/adminRoutes.ts';
import { publicCmsRouter } from './server/publicCmsRoutes.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const ENQUIRIES_FILE = path.join(DATA_DIR, 'enquiries.json');

// Initialize database schema, default Sambodhi Retreat content, and optional env admin seed
seedDatabaseIfEmpty();
ensureEnvAdminSeed();

interface StoredEnquiry {
  id: string;
  type: 'booking' | 'event' | 'contact' | 'newsletter';
  createdAt: string;
  status: 'enquiry_received';
  payload: Record<string, unknown>;
}

const memoryEnquiries: StoredEnquiry[] = [];

function persistEnquiry(entry: StoredEnquiry): void {
  memoryEnquiries.push(entry);

  // Persist into relational SQLite CMS enquiries table
  try {
    const p = entry.payload;
    db.prepare(
      `INSERT OR IGNORE INTO enquiries (
        id, reference_id, type, name, company_name, phone, email, subject, message,
        details_json, status, internal_notes, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'New', '', ?, ?)`
    ).run(
      crypto.randomUUID(),
      entry.id,
      entry.type,
      String(p.guestName || p.name || ''),
      String(p.companyName || ''),
      String(p.phone || ''),
      String(p.email || ''),
      String(p.subject || p.eventType || p.accommodationPreference || (entry.type === 'newsletter' ? 'Newsletter subscription' : '')),
      String(p.message || p.requirements || p.notes || ''),
      JSON.stringify(p),
      entry.createdAt,
      entry.createdAt
    );
  } catch {
    // Continue to JSON fallback below
  }

  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    let existing: StoredEnquiry[] = [];
    if (fs.existsSync(ENQUIRIES_FILE)) {
      const raw = fs.readFileSync(ENQUIRIES_FILE, 'utf-8');
      existing = JSON.parse(raw) as StoredEnquiry[];
    }
    existing.push(entry);
    fs.writeFileSync(ENQUIRIES_FILE, JSON.stringify(existing, null, 2), 'utf-8');
  } catch {
    // Graceful fallback if filesystem is read-only
  }
}

async function dispatchOptionalWebhooks(entry: StoredEnquiry): Promise<{
  crmConfigured: boolean;
  whatsappConfigured: boolean;
  emailConfigured: boolean;
}> {
  const crmUrl = process.env.CRM_WEBHOOK_URL?.trim();
  const whatsappUrl = process.env.WHATSAPP_WEBHOOK_URL?.trim();
  const emailUrl = process.env.EMAIL_NOTIFICATION_WEBHOOK_URL?.trim();

  const targets = [crmUrl, whatsappUrl, emailUrl].filter((u): u is string => Boolean(u));
  await Promise.allSettled(
    targets.map((url) =>
      fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(entry),
      })
    )
  );

  return {
    crmConfigured: Boolean(crmUrl),
    whatsappConfigured: Boolean(whatsappUrl),
    emailConfigured: Boolean(emailUrl),
  };
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function isValidPhone(phone: string): boolean {
  const digits = phone.replace(/\D/g, '');
  return digits.length >= 10 && digits.length <= 15;
}

function sanitizeString(value: unknown, maxLen = 400): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function makeReference(prefix: string): string {
  const stamp = Date.now().toString(36).toUpperCase().slice(-5);
  const rand = Math.random().toString(36).substring(2, 5).toUpperCase();
  return `${prefix}-${stamp}${rand}`;
}

async function createServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '5mb' }));

  // Lightweight security, indexing & caching headers
  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');

    const p = req.path;
    if (p.startsWith('/admin') || p.startsWith('/api/admin')) {
      res.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive');
      res.setHeader('Cache-Control', 'no-store');
    } else if (
      p.startsWith('/src/assets/images/') ||
      p.startsWith('/assets/videos/') ||
      p.startsWith('/assets/aistudio/') ||
      p.startsWith('/uploads/')
    ) {
      res.setHeader('Cache-Control', 'public, max-age=604800, stale-while-revalidate=86400');
    } else if (p.startsWith('/assets/') && /\.[a-f0-9]{8,}\./i.test(p)) {
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    }
    next();
  });

  // Safe uploaded media static delivery (no directory listing, dotfiles denied, strict 404 on missing files)
  app.use('/uploads/images', express.static(IMAGES_UPLOAD_DIR, { dotfiles: 'deny', index: false }));
  app.use('/uploads/videos', express.static(VIDEOS_UPLOAD_DIR, { dotfiles: 'deny', index: false }));
  app.use('/uploads', (_req, res) => {
    res.status(404).type('text/plain').send('Not found');
  });

  // CMS & Admin APIs
  app.use('/api/public/cms', publicCmsRouter);
  app.use('/api/admin', adminRouter);

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'sambodhi-retreat', timestamp: nowIso() });
  });

  // Return JSON 404 for unknown API paths
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  // Active CMS redirects for public paths
  app.use((req, res, next) => {
    if (req.method !== 'GET' || req.path.startsWith('/api/') || req.path.startsWith('/admin') || req.path.startsWith('/assets/') || req.path.startsWith('/src/') || req.path.startsWith('/uploads/')) {
      next();
      return;
    }
    const row = db
      .prepare('SELECT target_path, status_code FROM redirects WHERE source_path = ? AND active = 1')
      .get(req.path) as { target_path: string; status_code: number } | undefined;
    if (row) {
      res.redirect(row.status_code === 302 ? 302 : 301, row.target_path);
      return;
    }
    next();
  });

  app.post('/api/enquiries/booking', async (req, res) => {
    const body = req.body ?? {};
    if (sanitizeString(body.companyWebsite, 50)) {
      return res.status(400).json({ error: 'Spam check failed.' });
    }

    const destination = sanitizeString(body.destination, 40) || 'Dhanbad';
    const checkIn = sanitizeString(body.checkIn, 20);
    const checkOut = sanitizeString(body.checkOut, 20);
    const adults = Number(body.adults);
    const children = Number(body.children ?? 0);
    const accommodationPreference = sanitizeString(body.accommodationPreference, 80);
    const guestName = sanitizeString(body.guestName, 120);
    const phone = sanitizeString(body.phone, 30);
    const email = sanitizeString(body.email, 160);
    const notes = sanitizeString(body.notes, 800);

    if (!guestName || guestName.length < 2) {
      return res.status(400).json({ error: 'Please provide the guest name.' });
    }
    if (!isValidPhone(phone)) {
      return res.status(400).json({ error: 'Please enter a valid 10–15 digit phone number.' });
    }
    if (!isValidEmail(email)) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }
    if (!checkIn || !checkOut) {
      return res.status(400).json({ error: 'Please select both check-in and check-out dates.' });
    }
    if (new Date(checkOut) <= new Date(checkIn)) {
      return res.status(400).json({ error: 'Check-out date must be after the check-in date.' });
    }
    if (!Number.isFinite(adults) || adults < 1 || adults > 20) {
      return res.status(400).json({ error: 'Adults must be between 1 and 20.' });
    }
    if (!Number.isFinite(children) || children < 0 || children > 15) {
      return res.status(400).json({ error: 'Children must be between 0 and 15.' });
    }

    const referenceId = makeReference('SR-STAY');
    const entry: StoredEnquiry = {
      id: referenceId,
      type: 'booking',
      createdAt: new Date().toISOString(),
      status: 'enquiry_received',
      payload: {
        destination,
        checkIn,
        checkOut,
        adults,
        children,
        accommodationPreference: accommodationPreference || 'Any Available Category',
        guestName,
        phone,
        email,
        notes,
      },
    };

    persistEnquiry(entry);
    const integrationStatus = await dispatchOptionalWebhooks(entry);

    return res.status(201).json({
      referenceId,
      status: 'enquiry_received',
      message:
        'Your availability enquiry has been logged with our reservations desk. Live room allocation is verified directly by our resort team before confirmation.',
      integrationStatus,
    });
  });

  app.post('/api/enquiries/event', async (req, res) => {
    const body = req.body ?? {};
    if (sanitizeString(body.companyWebsite, 50)) {
      return res.status(400).json({ error: 'Spam check failed.' });
    }

    const name = sanitizeString(body.name, 120);
    const companyName = sanitizeString(body.companyName, 140);
    const phone = sanitizeString(body.phone, 30);
    const email = sanitizeString(body.email, 160);
    const eventType = sanitizeString(body.eventType, 80);
    const eventDate = sanitizeString(body.eventDate, 30);
    const expectedGuests = sanitizeString(body.expectedGuests, 40);
    const requirements = sanitizeString(body.requirements, 1200);

    if (!name || name.length < 2) {
      return res.status(400).json({ error: 'Please provide your name.' });
    }
    if (!isValidPhone(phone)) {
      return res.status(400).json({ error: 'Please provide a valid phone number.' });
    }
    if (!isValidEmail(email)) {
      return res.status(400).json({ error: 'Please provide a valid email address.' });
    }
    if (!eventType || !eventDate) {
      return res.status(400).json({ error: 'Please select an event type and preferred date.' });
    }

    const referenceId = makeReference('SR-EVT');
    const entry: StoredEnquiry = {
      id: referenceId,
      type: 'event',
      createdAt: new Date().toISOString(),
      status: 'enquiry_received',
      payload: {
        name,
        ...(companyName ? { companyName } : {}),
        phone,
        email,
        eventType,
        eventDate,
        expectedGuests,
        requirements,
      },
    };

    persistEnquiry(entry);
    const integrationStatus = await dispatchOptionalWebhooks(entry);

    return res.status(201).json({
      referenceId,
      status: 'enquiry_received',
      message:
        'Your celebration & events enquiry has been received by our Dhanbad events team. We will contact you shortly with venue availability and bespoke arrangements.',
      integrationStatus,
    });
  });

  app.post('/api/enquiries/contact', async (req, res) => {
    const body = req.body ?? {};
    if (sanitizeString(body.companyWebsite, 50)) {
      return res.status(400).json({ error: 'Spam check failed.' });
    }

    const name = sanitizeString(body.name, 120);
    const phone = sanitizeString(body.phone, 30);
    const email = sanitizeString(body.email, 160);
    const subject = sanitizeString(body.subject, 160);
    const message = sanitizeString(body.message, 1500);

    if (!name || name.length < 2) {
      return res.status(400).json({ error: 'Please provide your name.' });
    }
    if (!isValidPhone(phone)) {
      return res.status(400).json({ error: 'Please enter a valid phone number.' });
    }
    if (!isValidEmail(email)) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }
    if (!subject || !message || message.length < 5) {
      return res.status(400).json({ error: 'Please include a subject and brief message.' });
    }

    const referenceId = makeReference('SR-MSG');
    const entry: StoredEnquiry = {
      id: referenceId,
      type: 'contact',
      createdAt: new Date().toISOString(),
      status: 'enquiry_received',
      payload: { name, phone, email, subject, message },
    };

    persistEnquiry(entry);
    const integrationStatus = await dispatchOptionalWebhooks(entry);

    return res.status(201).json({
      referenceId,
      status: 'enquiry_received',
      message:
        'Thank you for writing to Sambodhi Retreat. Our guest relations desk has received your enquiry and will respond promptly.',
      integrationStatus,
    });
  });

  app.post('/api/enquiries/newsletter', async (req, res) => {
    const body = req.body ?? {};
    if (sanitizeString(body.companyWebsite, 50)) {
      return res.status(400).json({ error: 'Spam check failed.' });
    }

    const email = sanitizeString(body.email, 160);
    if (!isValidEmail(email)) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }

    const referenceId = makeReference('SR-NWS');
    const entry: StoredEnquiry = {
      id: referenceId,
      type: 'newsletter',
      createdAt: new Date().toISOString(),
      status: 'enquiry_received',
      payload: { email },
    };

    persistEnquiry(entry);
    await dispatchOptionalWebhooks(entry);

    return res.status(201).json({
      referenceId,
      status: 'subscribed',
      message: 'Welcome to Sambodhi Retreat seasonal notes and private invitations.',
    });
  });

  app.get('/robots.txt', (req, res) => {
    const baseUrl = (process.env.APP_URL || `${req.protocol}://${req.get('host')}`).replace(/\/$/, '');
    const row = db.prepare("SELECT value_json FROM site_settings WHERE key = 'robots_txt'").get() as { value_json: string } | undefined;
    let body = row ? safeJsonParse<{ content: string }>(row.value_json, { content: '' }).content.trim() : '';
    if (!body) body = 'User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/admin';
    if (!body.includes('Disallow: /admin')) body += '\nDisallow: /admin';
    if (!body.includes('Sitemap:')) body += `\nSitemap: ${baseUrl}/sitemap.xml`;
    res.type('text/plain').send(`${body}\n`);
  });

  app.get('/sitemap.xml', (req, res) => {
    const baseUrl = (process.env.APP_URL || `${req.protocol}://${req.get('host')}`).replace(/\/$/, '');
    const rows = db
      .prepare(
        `SELECT p.slug FROM pages p
         LEFT JOIN seo_metadata s ON s.page_slug = p.slug
         WHERE p.status = 'published' AND p.slug NOT LIKE '/admin%' AND COALESCE(s.robots_index, 1) = 1
         ORDER BY p.slug ASC`
      )
      .all() as Array<{ slug: string }>;

    const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const urls = rows
      .map(
        (r) => `  <url>\n    <loc>${esc(baseUrl + r.slug)}</loc>\n    <changefreq>weekly</changefreq>\n    <priority>${r.slug === '/' ? '1.0' : '0.8'}</priority>\n  </url>`
      )
      .join('\n');

    res
      .type('application/xml')
      .send(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>`);
  });

  if (process.env.NODE_ENV !== 'production') {
    app.use(express.static(path.resolve(__dirname, 'public')));
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  // Clean JSON error handler for malformed payloads / middleware errors (prevents HTML stack traces in logs)
  app.use((err: unknown, req: express.Request, res: express.Response, next: express.NextFunction) => {
    if (res.headersSent) {
      next(err);
      return;
    }
    const status =
      typeof err === 'object' && err && 'status' in err && typeof (err as { status?: unknown }).status === 'number'
        ? (err as { status: number }).status
        : 500;
    const message =
      status === 400
        ? 'Invalid request payload.'
        : err instanceof Error
        ? err.message
        : 'Unexpected server error.';
    if (req.path.startsWith('/api/')) {
      res.status(status).json({ error: message });
      return;
    }
    res.status(status).type('text/plain').send(message);
  });

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Sambodhi Retreat server running on http://0.0.0.0:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
