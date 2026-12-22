import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const DATA_DIR = path.resolve(__dirname, 'data');
const ENQUIRIES_FILE = path.join(DATA_DIR, 'enquiries.json');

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
  app.use(express.json({ limit: '1mb' }));

  // Lightweight security & caching headers
  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');

    const p = req.path;
    if (
      p.startsWith('/src/assets/images/') ||
      p.startsWith('/assets/videos/') ||
      p.startsWith('/assets/aistudio/')
    ) {
      res.setHeader('Cache-Control', 'public, max-age=604800, stale-while-revalidate=86400');
    } else if (p.startsWith('/assets/') && /\.[a-f0-9]{8,}\./i.test(p)) {
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    }
    next();
  });

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'sambodhi-retreat', timestamp: new Date().toISOString() });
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

  // Return JSON 404 for unknown API paths
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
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

  // Clean JSON error handler for malformed payloads / middleware errors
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
