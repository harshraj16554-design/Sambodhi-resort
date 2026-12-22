import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { Router, type Response } from 'express';
import {
  BACKUPS_DIR,
  IMAGES_UPLOAD_DIR,
  VIDEOS_UPLOAD_DIR,
  db,
  nowIso,
  safeJsonParse,
  withTransaction,
} from './db.ts';
import {
  type AuthedRequest,
  checkLoginRateLimit,
  clearFailedLogins,
  clearSessionCookie,
  createSession,
  destroyAllUserSessions,
  destroySession,
  getClientIp,
  hasAnyAdminUser,
  hashPassword,
  logAudit,
  recordFailedLogin,
  requireAuth,
  requireCsrf,
  resolveSessionUser,
  setSessionCookie,
  verifyPassword,
} from './auth.ts';
import {
  extractVideoMetadata,
  findMediaReferences,
  generateImageVariants,
  imageUpload,
  resolveSafeChildPath,
  videoUpload,
} from './media.ts';

export const adminRouter = Router();

// All non-GET admin mutations require CSRF protection (custom header or matching Origin)
adminRouter.use(requireCsrf);

// Helpers
function str(v: unknown, max = 500): string {
  return typeof v === 'string' ? v.trim().slice(0, max) : '';
}

function isSafeUrl(url: string): boolean {
  if (!url) return true;
  if (url.startsWith('/') || url.startsWith('#')) return true;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:' || parsed.protocol === 'tel:' || parsed.protocol === 'mailto:';
  } catch {
    return false;
  }
}

function isAdmin(req: AuthedRequest, res: Response): boolean {
  if (!req.user || req.user.roleId !== 'admin') {
    res.status(403).json({ error: 'Administrator privileges required.' });
    return false;
  }
  return true;
}

function recordRevision(entityType: string, entityId: string, label: string, snapshot: unknown, action: string, username: string): void {
  db.prepare(
    `INSERT INTO revisions (id, entity_type, entity_id, label, snapshot_json, action, created_by, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(crypto.randomUUID(), entityType, entityId, label.slice(0, 160), JSON.stringify(snapshot), action, username, nowIso());
}

function markPublishedTimestamp(): void {
  const ts = nowIso();
  db.prepare(
    `INSERT INTO site_settings (key, value_json, updated_at) VALUES ('publishing', ?, ?)
     ON CONFLICT(key) DO UPDATE SET value_json = excluded.value_json, updated_at = excluded.updated_at`
  ).run(JSON.stringify({ lastPublishedAt: ts, siteStatus: 'published' }), ts);
}

// ===========================================================================
// 1. AUTHENTICATION ROUTES (publicly reachable auth endpoints only)
// ===========================================================================
adminRouter.get('/auth/status', (req, res) => {
  const needsSetup = !hasAnyAdminUser();
  const resolved = resolveSessionUser(req);
  res.json({
    needsSetup,
    defaultUsername: needsSetup ? (process.env.ADMIN_INITIAL_USERNAME || 'Harshraj') : undefined,
    authenticated: Boolean(resolved),
    user: resolved?.user ?? null,
  });
});

// One-time first-run administrator setup (locks permanently once any user exists)
adminRouter.post('/auth/setup', (req, res) => {
  if (hasAnyAdminUser()) {
    res.status(403).json({ error: 'Administrator setup has already been completed.' });
    return;
  }

  const username = str(req.body?.username, 60) || 'Harshraj';
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  const email = str(req.body?.email, 160);

  if (username.length < 3) {
    res.status(400).json({ error: 'Username must be at least 3 characters.' });
    return;
  }
  if (password.length < 8) {
    res.status(400).json({ error: 'Please choose a password of at least 8 characters.' });
    return;
  }

  const userId = crypto.randomUUID();
  const ts = nowIso();
  withTransaction(() => {
    if (hasAnyAdminUser()) {
      throw new Error('SETUP_LOCKED');
    }
    db.prepare(
      `INSERT INTO users (id, username, display_name, email, password_hash, role_id, must_change_password, active, last_login_at, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, 'admin', 0, 1, ?, ?, ?)`
    ).run(userId, username, username, email, hashPassword(password), ts, ts, ts);
  });

  const { token } = createSession(userId, req);
  setSessionCookie(req, res, token);
  logAudit({
    userId,
    username,
    action: 'admin_setup_completed',
    entityType: 'user',
    entityId: userId,
    details: 'Initial administrator account claimed via first-run setup.',
    ip: getClientIp(req),
  });

  res.status(201).json({
    user: {
      id: userId,
      username,
      displayName: username,
      email,
      roleId: 'admin',
      roleName: 'Administrator',
      mustChangePassword: false,
    },
  });
});

adminRouter.post('/auth/login', (req, res) => {
  const ip = getClientIp(req);
  const username = str(req.body?.username, 80);
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  const rateKey = `${ip}:${username.toLowerCase()}`;

  const rl = checkLoginRateLimit(rateKey);
  if (!rl.allowed) {
    res.setHeader('Retry-After', String(rl.retryAfterSec));
    res.status(429).json({
      error: `Too many failed sign-in attempts. Please wait ${Math.ceil(rl.retryAfterSec / 60)} minute(s) and try again.`,
    });
    return;
  }

  if (!username || !password) {
    res.status(400).json({ error: 'Username and password are required.' });
    return;
  }

  const row = db
    .prepare(
      `SELECT u.*, r.name AS role_name
       FROM users u JOIN roles r ON r.id = u.role_id
       WHERE u.username = ?`
    )
    .get(username) as Record<string, unknown> | undefined;

  if (!row || !row.active || !verifyPassword(password, String(row.password_hash))) {
    recordFailedLogin(rateKey);
    logAudit({
      username: username || 'unknown',
      action: 'login_failed',
      entityType: 'auth',
      details: 'Invalid username or password attempt.',
      ip,
    });
    res.status(401).json({ error: 'Invalid username or password.' });
    return;
  }

  clearFailedLogins(rateKey);
  const userId = String(row.id);
  const ts = nowIso();
  db.prepare('UPDATE users SET last_login_at = ?, updated_at = ? WHERE id = ?').run(ts, ts, userId);

  const { token } = createSession(userId, req);
  setSessionCookie(req, res, token);

  logAudit({
    userId,
    username: String(row.username),
    action: 'login_success',
    entityType: 'auth',
    details: 'Administrator signed in.',
    ip,
  });

  res.json({
    user: {
      id: userId,
      username: String(row.username),
      displayName: String(row.display_name),
      email: String(row.email),
      roleId: String(row.role_id),
      roleName: String(row.role_name),
      mustChangePassword: Boolean(row.must_change_password),
    },
  });
});

adminRouter.post('/auth/logout', (req: AuthedRequest, res) => {
  const resolved = resolveSessionUser(req);
  if (resolved) {
    destroySession(resolved.sessionId);
    logAudit({
      userId: resolved.user.id,
      username: resolved.user.username,
      action: 'logout',
      entityType: 'auth',
      ip: getClientIp(req),
    });
  }
  clearSessionCookie(req, res);
  res.json({ ok: true });
});

// ===========================================================================
// EVERYTHING BELOW THIS LINE REQUIRES A VALID SERVER-SIDE SESSION
// ===========================================================================
adminRouter.use(requireAuth);

adminRouter.get('/auth/me', (req: AuthedRequest, res) => {
  res.json({ user: req.user });
});

adminRouter.post('/auth/change-password', (req: AuthedRequest, res) => {
  const user = req.user!;
  const currentPassword = typeof req.body?.currentPassword === 'string' ? req.body.currentPassword : '';
  const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';

  if (newPassword.length < 8) {
    res.status(400).json({ error: 'New password must be at least 8 characters long.' });
    return;
  }

  const row = db.prepare('SELECT password_hash FROM users WHERE id = ?').get(user.id) as { password_hash: string } | undefined;
  if (!row || !verifyPassword(currentPassword, row.password_hash)) {
    res.status(400).json({ error: 'Current password is incorrect.' });
    return;
  }

  const ts = nowIso();
  db.prepare('UPDATE users SET password_hash = ?, must_change_password = 0, updated_at = ? WHERE id = ?').run(
    hashPassword(newPassword),
    ts,
    user.id
  );
  // Rotate sessions after password change
  destroyAllUserSessions(user.id);
  const { token } = createSession(user.id, req);
  setSessionCookie(req, res, token);

  logAudit({
    userId: user.id,
    username: user.username,
    action: 'password_changed',
    entityType: 'user',
    entityId: user.id,
    details: 'Password updated and previous sessions invalidated.',
    ip: getClientIp(req),
  });

  res.json({ ok: true, user: { ...user, mustChangePassword: false } });
});

// ===========================================================================
// 2. DASHBOARD OVERVIEW (100% REAL DATABASE FIGURES)
// ===========================================================================
adminRouter.get('/dashboard', (_req, res) => {
  const count = (sql: string) => (db.prepare(sql).get() as { cnt: number }).cnt;

  const stats = {
    totalPages: count('SELECT COUNT(*) AS cnt FROM pages'),
    publishedPages: count("SELECT COUNT(*) AS cnt FROM pages WHERE status = 'published'"),
    draftPages: count("SELECT COUNT(*) AS cnt FROM pages WHERE status = 'draft'"),
    totalMedia: count('SELECT COUNT(*) AS cnt FROM media_assets'),
    totalGallery: count('SELECT COUNT(*) AS cnt FROM gallery_items'),
    totalVideos: count('SELECT COUNT(*) AS cnt FROM videos'),
    totalAccommodation: count('SELECT COUNT(*) AS cnt FROM accommodation'),
    totalMenuItems: count('SELECT COUNT(*) AS cnt FROM menu_items'),
    newEnquiries: count("SELECT COUNT(*) AS cnt FROM enquiries WHERE status = 'New'"),
    pendingEnquiries: count("SELECT COUNT(*) AS cnt FROM enquiries WHERE status IN ('New', 'Contacted', 'In Progress')"),
    totalEnquiries: count('SELECT COUNT(*) AS cnt FROM enquiries'),
  };

  const recentPages = db
    .prepare('SELECT id, slug, title, category, status, updated_at, published_at FROM pages ORDER BY updated_at DESC LIMIT 6')
    .all();

  const recentActivity = db
    .prepare('SELECT id, username, action, entity_type, entity_id, details, created_at FROM audit_logs ORDER BY created_at DESC LIMIT 12')
    .all();

  const pubRow = db.prepare("SELECT value_json FROM site_settings WHERE key = 'publishing'").get() as { value_json: string } | undefined;
  const publishing = pubRow ? safeJsonParse(pubRow.value_json, {}) : {};

  res.json({ stats, recentPages, recentActivity, publishing });
});

// ===========================================================================
// 3. PAGES, VISUAL EDITOR & REVISIONS
// ===========================================================================
adminRouter.get('/pages', (_req, res) => {
  const rows = db
    .prepare(
      `SELECT p.id, p.slug, p.title, p.category, p.status, p.published_at, p.updated_at, p.updated_by,
              (SELECT COUNT(*) FROM page_sections s WHERE s.page_id = p.id) AS section_count
       FROM pages p ORDER BY p.category ASC, p.title ASC`
    )
    .all();
  res.json({ pages: rows });
});

adminRouter.get('/pages/:id', (req, res) => {
  const page = db.prepare('SELECT * FROM pages WHERE id = ?').get(req.params.id) as Record<string, unknown> | undefined;
  if (!page) {
    res.status(404).json({ error: 'Page not found.' });
    return;
  }
  const sections = db
    .prepare('SELECT * FROM page_sections WHERE page_id = ? ORDER BY sort_order ASC')
    .all(req.params.id) as Array<Record<string, unknown>>;

  const revisions = db
    .prepare("SELECT id, label, action, created_by, created_at FROM revisions WHERE entity_type = 'page' AND entity_id = ? ORDER BY created_at DESC LIMIT 20")
    .all(req.params.id);

  res.json({
    page: {
      id: page.id,
      slug: page.slug,
      title: page.title,
      category: page.category,
      status: page.status,
      draftData: safeJsonParse(String(page.draft_data_json || '{}'), {}),
      publishedData: safeJsonParse(String(page.published_data_json || '{}'), {}),
      publishedAt: page.published_at,
      updatedAt: page.updated_at,
    },
    sections: sections.map((s) => ({
      id: s.id,
      pageId: s.page_id,
      sectionKey: s.section_key,
      sectionType: s.section_type,
      label: s.label,
      sortOrder: s.sort_order,
      visible: Boolean(s.visible),
      draftData: safeJsonParse(String(s.draft_json || '{}'), {}),
      publishedData: safeJsonParse(String(s.published_json || '{}'), {}),
      updatedAt: s.updated_at,
    })),
    revisions,
  });
});

adminRouter.put('/pages/:id/draft', (req: AuthedRequest, res) => {
  const pageId = req.params.id;
  const page = db.prepare('SELECT * FROM pages WHERE id = ?').get(pageId) as Record<string, unknown> | undefined;
  if (!page) {
    res.status(404).json({ error: 'Page not found.' });
    return;
  }

  const title = str(req.body?.title, 120) || String(page.title);
  const draftData = req.body?.draftData && typeof req.body.draftData === 'object' ? req.body.draftData : safeJsonParse(String(page.draft_data_json), {});
  const ts = nowIso();

  withTransaction(() => {
    db.prepare('UPDATE pages SET title = ?, draft_data_json = ?, status = ?, updated_by = ?, updated_at = ? WHERE id = ?').run(
      title,
      JSON.stringify(draftData),
      'draft',
      req.user!.username,
      ts,
      pageId
    );
    const sections = db.prepare('SELECT * FROM page_sections WHERE page_id = ? ORDER BY sort_order ASC').all(pageId);
    recordRevision('page', pageId, `${title} — Draft saved`, { title, draftData, sections }, 'save_draft', req.user!.username);
  });

  logAudit({ userId: req.user!.id, username: req.user!.username, action: 'page_draft_saved', entityType: 'page', entityId: pageId, details: title, ip: getClientIp(req) });
  res.json({ ok: true, updatedAt: ts });
});

adminRouter.post('/pages/:id/publish', (req: AuthedRequest, res) => {
  const pageId = req.params.id;
  const page = db.prepare('SELECT * FROM pages WHERE id = ?').get(pageId) as Record<string, unknown> | undefined;
  if (!page) {
    res.status(404).json({ error: 'Page not found.' });
    return;
  }

  const ts = nowIso();
  withTransaction(() => {
    db.prepare(
      "UPDATE pages SET published_data_json = draft_data_json, status = 'published', published_at = ?, updated_by = ?, updated_at = ? WHERE id = ?"
    ).run(ts, req.user!.username, ts, pageId);

    db.prepare(
      'UPDATE page_sections SET published_json = draft_json, updated_at = ? WHERE page_id = ?'
    ).run(ts, pageId);

    const sections = db.prepare('SELECT * FROM page_sections WHERE page_id = ? ORDER BY sort_order ASC').all(pageId);
    recordRevision(
      'page',
      pageId,
      `${String(page.title)} — Published`,
      { title: page.title, draftData: safeJsonParse(String(page.draft_data_json), {}), sections },
      'publish',
      req.user!.username
    );
    markPublishedTimestamp();
  });

  logAudit({ userId: req.user!.id, username: req.user!.username, action: 'page_published', entityType: 'page', entityId: pageId, details: String(page.title), ip: getClientIp(req) });
  res.json({ ok: true, publishedAt: ts });
});

adminRouter.post('/pages/:id/revert', (req: AuthedRequest, res) => {
  const pageId = req.params.id;
  const page = db.prepare('SELECT * FROM pages WHERE id = ?').get(pageId) as Record<string, unknown> | undefined;
  if (!page) {
    res.status(404).json({ error: 'Page not found.' });
    return;
  }
  const ts = nowIso();
  withTransaction(() => {
    db.prepare("UPDATE pages SET draft_data_json = published_data_json, status = 'published', updated_by = ?, updated_at = ? WHERE id = ?").run(
      req.user!.username, ts, pageId
    );
    db.prepare('UPDATE page_sections SET draft_json = published_json, updated_at = ? WHERE page_id = ?').run(ts, pageId);
  });
  logAudit({ userId: req.user!.id, username: req.user!.username, action: 'page_reverted', entityType: 'page', entityId: pageId, details: String(page.title), ip: getClientIp(req) });
  res.json({ ok: true });
});

adminRouter.post('/pages/:id/sections', (req: AuthedRequest, res) => {
  const pageId = req.params.id;
  const page = db.prepare('SELECT id FROM pages WHERE id = ?').get(pageId);
  if (!page) {
    res.status(404).json({ error: 'Page not found.' });
    return;
  }
  const maxOrder = (db.prepare('SELECT COALESCE(MAX(sort_order), -1) AS m FROM page_sections WHERE page_id = ?').get(pageId) as { m: number }).m;
  const id = `sec-${crypto.randomUUID().slice(0, 8)}`;
  const sectionType = str(req.body?.sectionType, 40) || 'editorial';
  const label = str(req.body?.label, 120) || 'New Section';
  const sectionKey = str(req.body?.sectionKey, 60) || `custom_${Date.now().toString(36)}`;
  const data = req.body?.draftData && typeof req.body.draftData === 'object'
    ? req.body.draftData
    : {
        heading: label,
        body: 'Update this section text in the Visual Website Editor.',
        ctaLabel: 'Learn More',
        ctaLink: '/contact',
        imageUrl: '',
        videoUrl: '',
        caption: '',
        backgroundColor: '#F5F1E8',
        textColor: '#292A25',
        textAlign: 'left',
        spacing: 'comfortable',
        layout: 'split',
      };
  const ts = nowIso();
  db.prepare(
    `INSERT INTO page_sections (id, page_id, section_key, section_type, label, sort_order, visible, draft_json, published_json, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, 1, ?, '{}', ?)`
  ).run(id, pageId, sectionKey, sectionType, label, maxOrder + 1, JSON.stringify(data), ts);
  db.prepare("UPDATE pages SET status = 'draft', updated_at = ? WHERE id = ?").run(ts, pageId);

  logAudit({ userId: req.user!.id, username: req.user!.username, action: 'section_created', entityType: 'page_section', entityId: id, details: label, ip: getClientIp(req) });
  res.status(201).json({ id, sectionKey, sectionType, label, sortOrder: maxOrder + 1, visible: true, draftData: data });
});

adminRouter.put('/sections/:id', (req: AuthedRequest, res) => {
  const secId = req.params.id;
  const sec = db.prepare('SELECT * FROM page_sections WHERE id = ?').get(secId) as Record<string, unknown> | undefined;
  if (!sec) {
    res.status(404).json({ error: 'Section not found.' });
    return;
  }
  const label = str(req.body?.label, 120) || String(sec.label);
  const visible = req.body?.visible === undefined ? Number(sec.visible) : (req.body.visible ? 1 : 0);
  const draftData = req.body?.draftData && typeof req.body.draftData === 'object'
    ? req.body.draftData
    : safeJsonParse(String(sec.draft_json), {});
  const ts = nowIso();

  if (typeof draftData.ctaLink === 'string' && !isSafeUrl(draftData.ctaLink)) {
    res.status(400).json({ error: 'Invalid CTA link URL.' });
    return;
  }

  db.prepare('UPDATE page_sections SET label = ?, visible = ?, draft_json = ?, updated_at = ? WHERE id = ?').run(
    label, visible, JSON.stringify(draftData), ts, secId
  );
  db.prepare("UPDATE pages SET status = 'draft', updated_by = ?, updated_at = ? WHERE id = ?").run(
    req.user!.username, ts, String(sec.page_id)
  );

  logAudit({ userId: req.user!.id, username: req.user!.username, action: 'section_updated', entityType: 'page_section', entityId: secId, details: label, ip: getClientIp(req) });
  res.json({ ok: true, updatedAt: ts });
});

adminRouter.delete('/sections/:id', (req: AuthedRequest, res) => {
  const sec = db.prepare('SELECT page_id, label FROM page_sections WHERE id = ?').get(req.params.id) as { page_id: string; label: string } | undefined;
  if (!sec) {
    res.status(404).json({ error: 'Section not found.' });
    return;
  }
  db.prepare('DELETE FROM page_sections WHERE id = ?').run(req.params.id);
  db.prepare("UPDATE pages SET status = 'draft', updated_at = ? WHERE id = ?").run(nowIso(), sec.page_id);
  logAudit({ userId: req.user!.id, username: req.user!.username, action: 'section_deleted', entityType: 'page_section', entityId: req.params.id, details: sec.label, ip: getClientIp(req) });
  res.json({ ok: true });
});

adminRouter.post('/pages/:id/sections/reorder', (req: AuthedRequest, res) => {
  const orderedIds = Array.isArray(req.body?.orderedIds) ? req.body.orderedIds.map(String) : [];
  const stmt = db.prepare('UPDATE page_sections SET sort_order = ?, updated_at = ? WHERE id = ? AND page_id = ?');
  const ts = nowIso();
  withTransaction(() => {
    orderedIds.forEach((secId: string, idx: number) => {
      stmt.run(idx, ts, secId, req.params.id);
    });
    db.prepare("UPDATE pages SET status = 'draft', updated_at = ? WHERE id = ?").run(ts, req.params.id);
  });
  res.json({ ok: true });
});

adminRouter.get('/revisions', (req, res) => {
  const entityType = str(req.query.entityType, 40);
  const entityId = str(req.query.entityId, 80);
  const rows = entityType && entityId
    ? db.prepare('SELECT id, entity_type, entity_id, label, action, created_by, created_at FROM revisions WHERE entity_type = ? AND entity_id = ? ORDER BY created_at DESC LIMIT 40').all(entityType, entityId)
    : db.prepare('SELECT id, entity_type, entity_id, label, action, created_by, created_at FROM revisions ORDER BY created_at DESC LIMIT 40').all();
  res.json({ revisions: rows });
});

adminRouter.post('/revisions/:id/restore', (req: AuthedRequest, res) => {
  const rev = db.prepare('SELECT * FROM revisions WHERE id = ?').get(req.params.id) as Record<string, unknown> | undefined;
  if (!rev) {
    res.status(404).json({ error: 'Revision not found.' });
    return;
  }
  const snapshot = safeJsonParse<Record<string, unknown>>(String(rev.snapshot_json), {});
  const ts = nowIso();

  if (rev.entity_type === 'page') {
    const pageId = String(rev.entity_id);
    withTransaction(() => {
      db.prepare("UPDATE pages SET title = ?, draft_data_json = ?, status = 'draft', updated_by = ?, updated_at = ? WHERE id = ?").run(
        String(snapshot.title || ''),
        JSON.stringify(snapshot.draftData || {}),
        req.user!.username,
        ts,
        pageId
      );
      if (Array.isArray(snapshot.sections)) {
        db.prepare('DELETE FROM page_sections WHERE page_id = ?').run(pageId);
        const ins = db.prepare(
          `INSERT INTO page_sections (id, page_id, section_key, section_type, label, sort_order, visible, draft_json, published_json, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        );
        for (const s of snapshot.sections as Array<Record<string, unknown>>) {
          ins.run(
            String(s.id || `sec-${crypto.randomUUID().slice(0, 8)}`),
            pageId,
            String(s.section_key || 'section'),
            String(s.section_type || 'editorial'),
            String(s.label || 'Section'),
            Number(s.sort_order ?? 0),
            s.visible ? 1 : 0,
            String(s.draft_json || '{}'),
            String(s.published_json || '{}'),
            ts
          );
        }
      }
    });
  }

  logAudit({ userId: req.user!.id, username: req.user!.username, action: 'revision_restored', entityType: String(rev.entity_type), entityId: String(rev.entity_id), details: String(rev.label), ip: getClientIp(req) });
  res.json({ ok: true });
});

// ===========================================================================
// 4. MEDIA LIBRARY
// ===========================================================================
adminRouter.get('/media', (req, res) => {
  const category = str(req.query.category, 60);
  const q = str(req.query.q, 100).toLowerCase();
  let rows = (category && category !== 'All'
    ? db.prepare('SELECT * FROM media_assets WHERE category = ? ORDER BY created_at DESC').all(category)
    : db.prepare('SELECT * FROM media_assets ORDER BY created_at DESC').all()) as Array<Record<string, unknown>>;
  if (q) {
    rows = rows.filter(
      (r) =>
        String(r.title).toLowerCase().includes(q) ||
        String(r.alt_text).toLowerCase().includes(q) ||
        String(r.filename).toLowerCase().includes(q) ||
        String(r.category).toLowerCase().includes(q)
    );
  }
  res.json({ media: rows });
});

adminRouter.post('/media/upload', (req: AuthedRequest, res) => {
  imageUpload.array('files', 20)(req, res, async (err: unknown) => {
    if (err) {
      res.status(400).json({ error: err instanceof Error ? err.message : 'Upload failed.' });
      return;
    }
    const files = (req.files as Express.Multer.File[]) || [];
    if (files.length === 0) {
      res.status(400).json({ error: 'No image files received.' });
      return;
    }

    const category = str(req.body?.category, 60) || 'Resort';
    const ts = nowIso();
    const created: Array<Record<string, unknown>> = [];

    for (const f of files) {
      const id = `med-${crypto.randomUUID().slice(0, 10)}`;
      const variants = await generateImageVariants(f.path, f.filename);
      const url = `/uploads/images/${f.filename}`;
      const baseTitle = str(req.body?.title, 160) || path.basename(f.originalname, path.extname(f.originalname)).replace(/[_-]+/g, ' ');
      const altText = str(req.body?.altText, 240) || baseTitle;
      const description = str(req.body?.description, 500);

      db.prepare(
        `INSERT INTO media_assets (
          id, filename, original_name, mime_type, size_bytes, width, height,
          url, webp_url, thumb_url, title, alt_text, description, category, source, uploaded_by, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'upload', ?, ?, ?)`
      ).run(
        id, f.filename, f.originalname, f.mimetype, f.size, variants.width, variants.height,
        url, variants.webpUrl, variants.thumbUrl, baseTitle, altText, description, category,
        req.user!.username, ts, ts
      );

      created.push({ id, url, webp_url: variants.webpUrl, thumb_url: variants.thumbUrl, title: baseTitle, category });
    }

    logAudit({ userId: req.user!.id, username: req.user!.username, action: 'media_uploaded', entityType: 'media', details: `${files.length} image(s) uploaded to ${category}`, ip: getClientIp(req) });
    res.status(201).json({ uploaded: created });
  });
});

adminRouter.put('/media/:id', (req: AuthedRequest, res) => {
  const row = db.prepare('SELECT * FROM media_assets WHERE id = ?').get(req.params.id) as Record<string, unknown> | undefined;
  if (!row) {
    res.status(404).json({ error: 'Media item not found.' });
    return;
  }
  const title = str(req.body?.title, 160) || String(row.title);
  const altText = str(req.body?.altText, 240);
  const description = str(req.body?.description, 500);
  const category = str(req.body?.category, 60) || String(row.category);
  db.prepare('UPDATE media_assets SET title = ?, alt_text = ?, description = ?, category = ?, updated_at = ? WHERE id = ?').run(
    title, altText, description, category, nowIso(), req.params.id
  );
  logAudit({ userId: req.user!.id, username: req.user!.username, action: 'media_updated', entityType: 'media', entityId: req.params.id, details: title, ip: getClientIp(req) });
  res.json({ ok: true });
});

adminRouter.get('/media/:id/references', (req, res) => {
  const row = db.prepare('SELECT url FROM media_assets WHERE id = ?').get(req.params.id) as { url: string } | undefined;
  if (!row) {
    res.status(404).json({ error: 'Media item not found.' });
    return;
  }
  res.json({ references: findMediaReferences(row.url) });
});

adminRouter.delete('/media/:id', (req: AuthedRequest, res) => {
  const row = db.prepare('SELECT * FROM media_assets WHERE id = ?').get(req.params.id) as Record<string, unknown> | undefined;
  if (!row) {
    res.status(404).json({ error: 'Media item not found.' });
    return;
  }
  const force = req.query.force === 'true';
  const refs = findMediaReferences(String(row.url));
  if (refs.length > 0 && !force) {
    res.status(409).json({
      error: 'This image is currently referenced on your website. Confirm forced deletion to remove it.',
      references: refs,
    });
    return;
  }

  db.prepare('DELETE FROM media_assets WHERE id = ?').run(req.params.id);

  // Only remove files from uploads dir (never delete bundled repo assets)
  if (row.source === 'upload') {
    const filename = String(row.filename);
    const base = path.basename(filename, path.extname(filename));
    for (const f of [filename, `${base}.webp`, `${base}-thumb.webp`]) {
      const target = resolveSafeChildPath(IMAGES_UPLOAD_DIR, f);
      if (target && fs.existsSync(target)) {
        try {
          fs.unlinkSync(target);
        } catch {
          // ignore
        }
      }
    }
  }

  logAudit({ userId: req.user!.id, username: req.user!.username, action: 'media_deleted', entityType: 'media', entityId: req.params.id, details: String(row.title), ip: getClientIp(req) });
  res.json({ ok: true });
});

// ===========================================================================
// 5. VIDEO LIBRARY
// ===========================================================================
adminRouter.get('/videos', (_req, res) => {
  const videos = db.prepare('SELECT * FROM videos ORDER BY sort_order ASC, created_at DESC').all();
  res.json({ videos });
});

adminRouter.post('/videos/upload', (req: AuthedRequest, res) => {
  videoUpload.single('video')(req, res, async (err: unknown) => {
    if (err) {
      res.status(400).json({ error: err instanceof Error ? err.message : 'Video upload failed.' });
      return;
    }
    const file = req.file;
    if (!file) {
      res.status(400).json({ error: 'No video file received.' });
      return;
    }
    const id = `vid-${crypto.randomUUID().slice(0, 10)}`;
    const meta = await extractVideoMetadata(file.path, file.filename);
    const title = str(req.body?.title, 160) || path.basename(file.originalname, path.extname(file.originalname));
    const description = str(req.body?.description, 600);
    const category = str(req.body?.category, 60) || 'Resort';
    const posterUrl = str(req.body?.posterUrl, 400) || meta.posterUrl;
    const maxOrder = (db.prepare('SELECT COALESCE(MAX(sort_order), -1) AS m FROM videos').get() as { m: number }).m;
    const ts = nowIso();

    db.prepare(
      `INSERT INTO videos (
        id, title, description, category, video_url, poster_url, duration_label, duration_seconds,
        mime_type, size_bytes, featured, is_hero_bg, is_wedding_film, visible, sort_order, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 0, 0, 1, ?, ?, ?)`
    ).run(
      id, title, description, category, `/uploads/videos/${file.filename}`, posterUrl,
      meta.durationLabel, meta.durationSeconds, file.mimetype, file.size, maxOrder + 1, ts, ts
    );

    logAudit({ userId: req.user!.id, username: req.user!.username, action: 'video_uploaded', entityType: 'video', entityId: id, details: title, ip: getClientIp(req) });
    res.status(201).json({ id, videoUrl: `/uploads/videos/${file.filename}`, posterUrl, durationLabel: meta.durationLabel });
  });
});

adminRouter.put('/videos/:id', (req: AuthedRequest, res) => {
  const row = db.prepare('SELECT * FROM videos WHERE id = ?').get(req.params.id) as Record<string, unknown> | undefined;
  if (!row) {
    res.status(404).json({ error: 'Video not found.' });
    return;
  }
  const title = str(req.body?.title, 160) || String(row.title);
  const description = str(req.body?.description, 600);
  const category = str(req.body?.category, 60) || String(row.category);
  const posterUrl = str(req.body?.posterUrl, 400);
  const featured = req.body?.featured ? 1 : 0;
  const isHeroBg = req.body?.isHeroBg ? 1 : 0;
  const isWeddingFilm = req.body?.isWeddingFilm ? 1 : 0;
  const visible = req.body?.visible === undefined ? Number(row.visible) : (req.body.visible ? 1 : 0);

  withTransaction(() => {
    if (isHeroBg) db.prepare('UPDATE videos SET is_hero_bg = 0').run();
    if (isWeddingFilm) db.prepare('UPDATE videos SET is_wedding_film = 0').run();
    db.prepare(
      `UPDATE videos SET title = ?, description = ?, category = ?, poster_url = ?,
       featured = ?, is_hero_bg = ?, is_wedding_film = ?, visible = ?, updated_at = ? WHERE id = ?`
    ).run(title, description, category, posterUrl, featured, isHeroBg, isWeddingFilm, visible, nowIso(), req.params.id);
  });

  logAudit({ userId: req.user!.id, username: req.user!.username, action: 'video_updated', entityType: 'video', entityId: req.params.id, details: title, ip: getClientIp(req) });
  res.json({ ok: true });
});

adminRouter.delete('/videos/:id', (req: AuthedRequest, res) => {
  const row = db.prepare('SELECT * FROM videos WHERE id = ?').get(req.params.id) as Record<string, unknown> | undefined;
  if (!row) {
    res.status(404).json({ error: 'Video not found.' });
    return;
  }
  db.prepare('DELETE FROM videos WHERE id = ?').run(req.params.id);
  const url = String(row.video_url || '');
  if (url.startsWith('/uploads/videos/')) {
    const file = path.basename(url);
    const target = resolveSafeChildPath(VIDEOS_UPLOAD_DIR, file);
    if (target && fs.existsSync(target)) {
      try {
        fs.unlinkSync(target);
      } catch {
        // ignore
      }
    }
  }
  logAudit({ userId: req.user!.id, username: req.user!.username, action: 'video_deleted', entityType: 'video', entityId: req.params.id, details: String(row.title), ip: getClientIp(req) });
  res.json({ ok: true });
});

adminRouter.post('/videos/reorder', (req: AuthedRequest, res) => {
  const orderedIds = Array.isArray(req.body?.orderedIds) ? req.body.orderedIds.map(String) : [];
  const stmt = db.prepare('UPDATE videos SET sort_order = ? WHERE id = ?');
  withTransaction(() => orderedIds.forEach((id: string, idx: number) => stmt.run(idx, id)));
  res.json({ ok: true });
});

// ===========================================================================
// 6. GALLERY
// ===========================================================================
adminRouter.get('/gallery', (req, res) => {
  const category = str(req.query.category, 60);
  const items = category && category !== 'All'
    ? db.prepare('SELECT * FROM gallery_items WHERE category = ? ORDER BY sort_order ASC').all(category)
    : db.prepare('SELECT * FROM gallery_items ORDER BY category ASC, sort_order ASC').all();
  res.json({ items });
});

adminRouter.post('/gallery', (req: AuthedRequest, res) => {
  const id = `gal-${crypto.randomUUID().slice(0, 10)}`;
  const category = str(req.body?.category, 60) || 'Resort';
  const imageUrl = str(req.body?.imageUrl, 400);
  if (!imageUrl || !isSafeUrl(imageUrl)) {
    res.status(400).json({ error: 'Valid image URL is required.' });
    return;
  }
  const mediaId = str(req.body?.mediaId, 80) || null;
  const title = str(req.body?.title, 160);
  const caption = str(req.body?.caption, 300);
  const altText = str(req.body?.altText, 240) || title;
  const featured = req.body?.featured ? 1 : 0;
  const visible = req.body?.visible === false ? 0 : 1;
  const maxOrder = (db.prepare('SELECT COALESCE(MAX(sort_order), -1) AS m FROM gallery_items WHERE category = ?').get(category) as { m: number }).m;
  const ts = nowIso();

  db.prepare(
    `INSERT INTO gallery_items (id, category, media_id, image_url, title, caption, alt_text, sort_order, featured, visible, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(id, category, mediaId, imageUrl, title, caption, altText, maxOrder + 1, featured, visible, ts, ts);

  logAudit({ userId: req.user!.id, username: req.user!.username, action: 'gallery_item_added', entityType: 'gallery', entityId: id, details: `${category}: ${title}`, ip: getClientIp(req) });
  res.status(201).json({ id });
});

adminRouter.put('/gallery/:id', (req: AuthedRequest, res) => {
  const row = db.prepare('SELECT * FROM gallery_items WHERE id = ?').get(req.params.id) as Record<string, unknown> | undefined;
  if (!row) {
    res.status(404).json({ error: 'Gallery item not found.' });
    return;
  }
  db.prepare(
    `UPDATE gallery_items SET category = ?, image_url = ?, title = ?, caption = ?, alt_text = ?, featured = ?, visible = ?, updated_at = ? WHERE id = ?`
  ).run(
    str(req.body?.category, 60) || String(row.category),
    str(req.body?.imageUrl, 400) || String(row.image_url),
    str(req.body?.title, 160),
    str(req.body?.caption, 300),
    str(req.body?.altText, 240),
    req.body?.featured ? 1 : 0,
    req.body?.visible === false ? 0 : 1,
    nowIso(),
    req.params.id
  );
  res.json({ ok: true });
});

adminRouter.delete('/gallery/:id', (req: AuthedRequest, res) => {
  db.prepare('DELETE FROM gallery_items WHERE id = ?').run(req.params.id);
  logAudit({ userId: req.user!.id, username: req.user!.username, action: 'gallery_item_deleted', entityType: 'gallery', entityId: req.params.id, ip: getClientIp(req) });
  res.json({ ok: true });
});

adminRouter.post('/gallery/reorder', (req: AuthedRequest, res) => {
  const orderedIds = Array.isArray(req.body?.orderedIds) ? req.body.orderedIds.map(String) : [];
  const stmt = db.prepare('UPDATE gallery_items SET sort_order = ? WHERE id = ?');
  withTransaction(() => orderedIds.forEach((id: string, idx: number) => stmt.run(idx, id)));
  res.json({ ok: true });
});

// ===========================================================================
// 7. ACCOMMODATION
// ===========================================================================
adminRouter.get('/accommodation', (_req, res) => {
  const rows = db.prepare('SELECT * FROM accommodation ORDER BY sort_order ASC').all() as Array<Record<string, unknown>>;
  res.json({
    items: rows.map((r) => ({
      ...r,
      features: safeJsonParse(String(r.features_json || '[]'), []),
      amenities: safeJsonParse(String(r.amenities_json || '[]'), []),
      gallery: safeJsonParse(String(r.gallery_json || '[]'), []),
      featured: Boolean(r.featured),
      published: Boolean(r.published),
    })),
  });
});

adminRouter.post('/accommodation', (req: AuthedRequest, res) => {
  const name = str(req.body?.name, 120);
  const slug = (str(req.body?.slug, 80) || name).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  if (!name || !slug) {
    res.status(400).json({ error: 'Name and slug are required.' });
    return;
  }
  const id = `acc-${crypto.randomUUID().slice(0, 8)}`;
  const maxOrder = (db.prepare('SELECT COALESCE(MAX(sort_order), -1) AS m FROM accommodation').get() as { m: number }).m;
  db.prepare(
    `INSERT INTO accommodation (
      id, slug, name, tagline, short_description, overview, starting_rate, rate_note, occupancy,
      architecture_note, features_json, amenities_json, image_url, video_url, gallery_json,
      featured, published, sort_order, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    id, slug, name, str(req.body?.tagline, 200), str(req.body?.shortDescription, 500), str(req.body?.overview, 1500),
    str(req.body?.startingRate, 80), str(req.body?.rateNote, 240), str(req.body?.occupancy, 80), str(req.body?.architectureNote, 240),
    JSON.stringify(Array.isArray(req.body?.features) ? req.body.features : []),
    JSON.stringify(Array.isArray(req.body?.amenities) ? req.body.amenities : []),
    str(req.body?.imageUrl, 400), str(req.body?.videoUrl, 400),
    JSON.stringify(Array.isArray(req.body?.gallery) ? req.body.gallery : []),
    req.body?.featured ? 1 : 0, req.body?.published === false ? 0 : 1, maxOrder + 1, nowIso()
  );
  logAudit({ userId: req.user!.id, username: req.user!.username, action: 'accommodation_created', entityType: 'accommodation', entityId: id, details: name, ip: getClientIp(req) });
  res.status(201).json({ id, slug });
});

adminRouter.put('/accommodation/:id', (req: AuthedRequest, res) => {
  const row = db.prepare('SELECT * FROM accommodation WHERE id = ?').get(req.params.id) as Record<string, unknown> | undefined;
  if (!row) {
    res.status(404).json({ error: 'Accommodation not found.' });
    return;
  }
  const name = str(req.body?.name, 120) || String(row.name);
  db.prepare(
    `UPDATE accommodation SET name = ?, tagline = ?, short_description = ?, overview = ?, starting_rate = ?,
     rate_note = ?, occupancy = ?, architecture_note = ?, features_json = ?, amenities_json = ?,
     image_url = ?, video_url = ?, gallery_json = ?, featured = ?, published = ?, updated_at = ? WHERE id = ?`
  ).run(
    name, str(req.body?.tagline, 200), str(req.body?.shortDescription, 500), str(req.body?.overview, 1500),
    str(req.body?.startingRate, 80), str(req.body?.rateNote, 240), str(req.body?.occupancy, 80), str(req.body?.architectureNote, 240),
    JSON.stringify(Array.isArray(req.body?.features) ? req.body.features : safeJsonParse(String(row.features_json), [])),
    JSON.stringify(Array.isArray(req.body?.amenities) ? req.body.amenities : safeJsonParse(String(row.amenities_json), [])),
    str(req.body?.imageUrl, 400), str(req.body?.videoUrl, 400),
    JSON.stringify(Array.isArray(req.body?.gallery) ? req.body.gallery : safeJsonParse(String(row.gallery_json), [])),
    req.body?.featured ? 1 : 0, req.body?.published === false ? 0 : 1, nowIso(), req.params.id
  );
  logAudit({ userId: req.user!.id, username: req.user!.username, action: 'accommodation_updated', entityType: 'accommodation', entityId: req.params.id, details: name, ip: getClientIp(req) });
  res.json({ ok: true });
});

adminRouter.delete('/accommodation/:id', (req: AuthedRequest, res) => {
  db.prepare('DELETE FROM accommodation WHERE id = ?').run(req.params.id);
  logAudit({ userId: req.user!.id, username: req.user!.username, action: 'accommodation_deleted', entityType: 'accommodation', entityId: req.params.id, ip: getClientIp(req) });
  res.json({ ok: true });
});

adminRouter.post('/accommodation/reorder', (req: AuthedRequest, res) => {
  const orderedIds = Array.isArray(req.body?.orderedIds) ? req.body.orderedIds.map(String) : [];
  const stmt = db.prepare('UPDATE accommodation SET sort_order = ? WHERE id = ?');
  withTransaction(() => orderedIds.forEach((id: string, idx: number) => stmt.run(idx, id)));
  res.json({ ok: true });
});

// ===========================================================================
// 8. DINING (STRICTLY SEPARATE RESTAURANT & BIT & BITS CAFÉ)
// ===========================================================================
adminRouter.get('/dining', (_req, res) => {
  const categories = db.prepare('SELECT * FROM dining_categories ORDER BY venue ASC, sort_order ASC').all();
  const items = db.prepare('SELECT * FROM menu_items ORDER BY venue ASC, sort_order ASC').all();
  res.json({ categories, items });
});

adminRouter.post('/dining/categories', (req: AuthedRequest, res) => {
  const venue = req.body?.venue === 'cafe' ? 'cafe' : 'restaurant';
  const label = str(req.body?.label, 120);
  if (!label) {
    res.status(400).json({ error: 'Category label is required.' });
    return;
  }
  const slug = (str(req.body?.slug, 80) || label).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  const id = `${venue === 'cafe' ? 'cafe' : 'rest'}-${crypto.randomUUID().slice(0, 8)}`;
  const maxOrder = (db.prepare('SELECT COALESCE(MAX(sort_order), -1) AS m FROM dining_categories WHERE venue = ?').get(venue) as { m: number }).m;
  db.prepare(
    'INSERT INTO dining_categories (id, venue, slug, label, editorial_note, sort_order, visible) VALUES (?, ?, ?, ?, ?, ?, 1)'
  ).run(id, venue, slug, label, str(req.body?.editorialNote, 300), maxOrder + 1);
  res.status(201).json({ id, venue, slug, label });
});

adminRouter.put('/dining/categories/:id', (req: AuthedRequest, res) => {
  db.prepare('UPDATE dining_categories SET label = ?, editorial_note = ?, visible = ?, sort_order = ? WHERE id = ?').run(
    str(req.body?.label, 120),
    str(req.body?.editorialNote, 300),
    req.body?.visible === false ? 0 : 1,
    Number(req.body?.sortOrder ?? 0),
    req.params.id
  );
  res.json({ ok: true });
});

adminRouter.delete('/dining/categories/:id', (req: AuthedRequest, res) => {
  db.prepare('DELETE FROM dining_categories WHERE id = ?').run(req.params.id);
  res.json({ ok: true });
});

adminRouter.post('/dining/items', (req: AuthedRequest, res) => {
  const venue = req.body?.venue === 'cafe' ? 'cafe' : 'restaurant';
  const categoryId = str(req.body?.categoryId, 80);
  const name = str(req.body?.name, 140);
  if (!categoryId || !name) {
    res.status(400).json({ error: 'Category and dish name are required.' });
    return;
  }
  const id = `mi-${crypto.randomUUID().slice(0, 8)}`;
  const maxOrder = (db.prepare('SELECT COALESCE(MAX(sort_order), -1) AS m FROM menu_items WHERE category_id = ?').get(categoryId) as { m: number }).m;
  const price = req.body?.price === null || req.body?.price === '' ? null : str(req.body?.price, 40);
  db.prepare(
    `INSERT INTO menu_items (id, venue, category_id, name, description, price, dietary, available, is_signature, image_url, image_alt, sort_order, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    id, venue, categoryId, name, str(req.body?.description, 500), price,
    str(req.body?.dietary, 24) || 'veg',
    req.body?.available === false ? 0 : 1,
    req.body?.isSignature ? 1 : 0,
    str(req.body?.imageUrl, 400),
    str(req.body?.imageAlt, 200) || name,
    maxOrder + 1,
    nowIso()
  );
  logAudit({ userId: req.user!.id, username: req.user!.username, action: 'menu_item_created', entityType: 'menu_item', entityId: id, details: `${venue}: ${name}`, ip: getClientIp(req) });
  res.status(201).json({ id });
});

adminRouter.put('/dining/items/:id', (req: AuthedRequest, res) => {
  const price = req.body?.price === null || req.body?.price === '' ? null : str(req.body?.price, 40);
  db.prepare(
    `UPDATE menu_items SET category_id = ?, name = ?, description = ?, price = ?, dietary = ?,
     available = ?, is_signature = ?, image_url = ?, image_alt = ?, updated_at = ? WHERE id = ?`
  ).run(
    str(req.body?.categoryId, 80),
    str(req.body?.name, 140),
    str(req.body?.description, 500),
    price,
    str(req.body?.dietary, 24) || 'veg',
    req.body?.available === false ? 0 : 1,
    req.body?.isSignature ? 1 : 0,
    str(req.body?.imageUrl, 400),
    str(req.body?.imageAlt, 200),
    nowIso(),
    req.params.id
  );
  res.json({ ok: true });
});

adminRouter.delete('/dining/items/:id', (req: AuthedRequest, res) => {
  db.prepare('DELETE FROM menu_items WHERE id = ?').run(req.params.id);
  res.json({ ok: true });
});

// ===========================================================================
// 9. EVENTS
// ===========================================================================
adminRouter.get('/events', (_req, res) => {
  const rows = db.prepare('SELECT * FROM event_categories ORDER BY sort_order ASC').all() as Array<Record<string, unknown>>;
  res.json({
    events: rows.map((r) => ({
      ...r,
      gallery: safeJsonParse(String(r.gallery_json || '[]'), []),
      show_enquiry_form: Boolean(r.show_enquiry_form),
      published: Boolean(r.published),
    })),
  });
});

adminRouter.put('/events/:id', (req: AuthedRequest, res) => {
  const row = db.prepare('SELECT * FROM event_categories WHERE id = ?').get(req.params.id) as Record<string, unknown> | undefined;
  if (!row) {
    res.status(404).json({ error: 'Event category not found.' });
    return;
  }
  db.prepare(
    `UPDATE event_categories SET title = ?, subtitle = ?, description = ?, cta_label = ?, cta_link = ?,
     enquiry_heading = ?, image_url = ?, video_url = ?, gallery_json = ?, show_enquiry_form = ?,
     published = ?, updated_at = ? WHERE id = ?`
  ).run(
    str(req.body?.title, 120) || String(row.title),
    str(req.body?.subtitle, 200),
    str(req.body?.description, 1000),
    str(req.body?.ctaLabel, 80) || 'Enquire Now',
    isSafeUrl(str(req.body?.ctaLink, 240)) ? str(req.body?.ctaLink, 240) : String(row.cta_link),
    str(req.body?.enquiryHeading, 160),
    str(req.body?.imageUrl, 400),
    str(req.body?.videoUrl, 400),
    JSON.stringify(Array.isArray(req.body?.gallery) ? req.body.gallery : safeJsonParse(String(row.gallery_json), [])),
    req.body?.showEnquiryForm === false ? 0 : 1,
    req.body?.published === false ? 0 : 1,
    nowIso(),
    req.params.id
  );
  logAudit({ userId: req.user!.id, username: req.user!.username, action: 'event_updated', entityType: 'event', entityId: req.params.id, details: str(req.body?.title, 120), ip: getClientIp(req) });
  res.json({ ok: true });
});

// ===========================================================================
// 10. NAVIGATION, FOOTER & THEME
// ===========================================================================
adminRouter.get('/navigation', (_req, res) => {
  const items = db.prepare('SELECT * FROM navigation_items ORDER BY sort_order ASC').all();
  const headerRow = db.prepare("SELECT value_json FROM site_settings WHERE key = 'header'").get() as { value_json: string } | undefined;
  res.json({ items, header: headerRow ? safeJsonParse(headerRow.value_json, {}) : {} });
});

adminRouter.put('/navigation', (req: AuthedRequest, res) => {
  const items = Array.isArray(req.body?.items) ? req.body.items : [];
  const header = req.body?.header && typeof req.body.header === 'object' ? req.body.header : null;
  withTransaction(() => {
    const upd = db.prepare(
      'UPDATE navigation_items SET label = ?, to_path = ?, subtitle = ?, sort_order = ?, visible = ? WHERE id = ?'
    );
    items.forEach((it: Record<string, unknown>, idx: number) => {
      const toPath = str(it.to_path, 200);
      if (it.id && isSafeUrl(toPath)) {
        upd.run(str(it.label, 80), toPath, str(it.subtitle, 160), idx, it.visible ? 1 : 0, String(it.id));
      }
    });
    if (header) {
      db.prepare(
        `INSERT INTO site_settings (key, value_json, updated_at) VALUES ('header', ?, ?)
         ON CONFLICT(key) DO UPDATE SET value_json = excluded.value_json, updated_at = excluded.updated_at`
      ).run(JSON.stringify(header), nowIso());
    }
  });
  logAudit({ userId: req.user!.id, username: req.user!.username, action: 'navigation_updated', entityType: 'navigation', ip: getClientIp(req) });
  res.json({ ok: true });
});

adminRouter.get('/footer', (_req, res) => {
  const row = db.prepare('SELECT * FROM footer_settings WHERE id = ?').get('default') as Record<string, unknown> | undefined;
  res.json({
    footer: row
      ? {
          ...row,
          socialLinks: safeJsonParse(String(row.social_links_json || '[]'), []),
          usefulLinks: safeJsonParse(String(row.useful_links_json || '[]'), []),
        }
      : null,
  });
});

adminRouter.put('/footer', (req: AuthedRequest, res) => {
  const b = req.body ?? {};
  db.prepare(
    `UPDATE footer_settings SET logo_url = ?, tagline = ?, description = ?, address = ?, phone = ?, email = ?,
     social_links_json = ?, useful_links_json = ?, copyright_text = ?, layout_style = ?, updated_at = ? WHERE id = 'default'`
  ).run(
    str(b.logoUrl, 300),
    str(b.tagline, 400),
    str(b.description, 600),
    str(b.address, 300),
    str(b.phone, 40),
    str(b.email, 160),
    JSON.stringify(Array.isArray(b.socialLinks) ? b.socialLinks : []),
    JSON.stringify(Array.isArray(b.usefulLinks) ? b.usefulLinks : []),
    str(b.copyrightText, 240),
    str(b.layoutStyle, 40) || 'editorial',
    nowIso()
  );
  logAudit({ userId: req.user!.id, username: req.user!.username, action: 'footer_updated', entityType: 'footer', ip: getClientIp(req) });
  res.json({ ok: true });
});

adminRouter.get('/theme', (_req, res) => {
  res.json({ theme: db.prepare("SELECT * FROM theme_settings WHERE id = 'default'").get() });
});

adminRouter.put('/theme', (req: AuthedRequest, res) => {
  const b = req.body ?? {};
  const hex = (v: unknown, fallback: string) => {
    const s = str(v, 20);
    return /^#[0-9a-fA-F]{6}$/.test(s) ? s : fallback;
  };
  const allowedHeadingFonts = new Set(['Cormorant Garamond', 'Playfair Display', 'Georgia']);
  const allowedBodyFonts = new Set(['Manrope', 'Inter', 'system-ui']);
  const headingFont = allowedHeadingFonts.has(str(b.headingFont, 60)) ? str(b.headingFont, 60) : 'Cormorant Garamond';
  const bodyFont = allowedBodyFonts.has(str(b.bodyFont, 60)) ? str(b.bodyFont, 60) : 'Manrope';

  db.prepare(
    `UPDATE theme_settings SET active_preset = ?, primary_color = ?, secondary_color = ?, accent_color = ?,
     background_color = ?, heading_font = ?, body_font = ?, button_style = ?, button_radius = ?,
     section_spacing = ?, container_width = ?, image_radius = ?, header_style = ?, footer_style = ?, updated_at = ?
     WHERE id = 'default'`
  ).run(
    str(b.activePreset, 40) || 'custom',
    hex(b.primaryColor, '#101E19'),
    hex(b.secondaryColor, '#172B22'),
    hex(b.accentColor, '#C6A66A'),
    hex(b.backgroundColor, '#F5F1E8'),
    headingFont,
    bodyFont,
    str(b.buttonStyle, 30) || 'solid',
    str(b.buttonRadius, 20) || '0px',
    str(b.sectionSpacing, 30) || 'comfortable',
    str(b.containerWidth, 20) || '1440px',
    str(b.imageRadius, 20) || '0px',
    str(b.headerStyle, 30) || 'transparent-home',
    str(b.footerStyle, 30) || 'midnight',
    nowIso()
  );
  logAudit({ userId: req.user!.id, username: req.user!.username, action: 'theme_updated', entityType: 'theme', ip: getClientIp(req) });
  res.json({ ok: true, theme: db.prepare("SELECT * FROM theme_settings WHERE id = 'default'").get() });
});

adminRouter.post('/theme/reset', (req: AuthedRequest, res) => {
  db.prepare(
    `UPDATE theme_settings SET active_preset = 'midnight-forest', primary_color = '#101E19',
     secondary_color = '#172B22', accent_color = '#C6A66A', background_color = '#F5F1E8',
     heading_font = 'Cormorant Garamond', body_font = 'Manrope', button_style = 'solid',
     button_radius = '0px', section_spacing = 'comfortable', container_width = '1440px',
     image_radius = '0px', header_style = 'transparent-home', footer_style = 'midnight', updated_at = ?
     WHERE id = 'default'`
  ).run(nowIso());
  logAudit({ userId: req.user!.id, username: req.user!.username, action: 'theme_reset', entityType: 'theme', ip: getClientIp(req) });
  res.json({ ok: true, theme: db.prepare("SELECT * FROM theme_settings WHERE id = 'default'").get() });
});

// ===========================================================================
// 11. SEO, ROBOTS.TXT & REDIRECTS
// ===========================================================================
adminRouter.get('/seo', (_req, res) => {
  const seo = db.prepare('SELECT * FROM seo_metadata ORDER BY page_slug ASC').all();
  const redirects = db.prepare('SELECT * FROM redirects ORDER BY created_at DESC').all();
  const robotsRow = db.prepare("SELECT value_json FROM site_settings WHERE key = 'robots_txt'").get() as { value_json: string } | undefined;
  res.json({
    seo,
    redirects,
    robotsTxt: robotsRow ? safeJsonParse<{ content: string }>(robotsRow.value_json, { content: '' }).content : '',
  });
});

adminRouter.put('/seo/robots', (req: AuthedRequest, res) => {
  const content = typeof req.body?.content === 'string' ? req.body.content.slice(0, 4000) : '';
  db.prepare(
    `INSERT INTO site_settings (key, value_json, updated_at) VALUES ('robots_txt', ?, ?)
     ON CONFLICT(key) DO UPDATE SET value_json = excluded.value_json, updated_at = excluded.updated_at`
  ).run(JSON.stringify({ content }), nowIso());
  logAudit({ userId: req.user!.id, username: req.user!.username, action: 'robots_txt_updated', entityType: 'seo', ip: getClientIp(req) });
  res.json({ ok: true });
});

adminRouter.put('/seo/:id', (req: AuthedRequest, res) => {
  const row = db.prepare('SELECT * FROM seo_metadata WHERE id = ?').get(req.params.id) as Record<string, unknown> | undefined;
  if (!row) {
    res.status(404).json({ error: 'SEO entry not found.' });
    return;
  }
  // Never permit indexing of admin routes
  const slug = String(row.page_slug);
  const robotsIndex = slug.startsWith('/admin') ? 0 : (req.body?.robotsIndex === false ? 0 : 1);
  db.prepare(
    `UPDATE seo_metadata SET seo_title = ?, meta_description = ?, canonical_url = ?, focus_keyword = ?,
     og_title = ?, og_description = ?, og_image = ?, robots_index = ?, schema_type = ?, updated_at = ? WHERE id = ?`
  ).run(
    str(req.body?.seoTitle, 160),
    str(req.body?.metaDescription, 320),
    str(req.body?.canonicalUrl, 300),
    str(req.body?.focusKeyword, 120),
    str(req.body?.ogTitle, 160),
    str(req.body?.ogDescription, 320),
    str(req.body?.ogImage, 300),
    robotsIndex,
    str(req.body?.schemaType, 60) || 'WebPage',
    nowIso(),
    req.params.id
  );
  logAudit({ userId: req.user!.id, username: req.user!.username, action: 'seo_updated', entityType: 'seo', entityId: req.params.id, details: slug, ip: getClientIp(req) });
  res.json({ ok: true });
});

adminRouter.post('/redirects', (req: AuthedRequest, res) => {
  const sourcePath = str(req.body?.sourcePath, 200);
  const targetPath = str(req.body?.targetPath, 200);
  if (!sourcePath.startsWith('/') || !isSafeUrl(targetPath) || sourcePath.startsWith('/admin')) {
    res.status(400).json({ error: 'Valid source path (starting with /) and target URL are required.' });
    return;
  }
  const id = `rd-${crypto.randomUUID().slice(0, 8)}`;
  const statusCode = Number(req.body?.statusCode) === 302 ? 302 : 301;
  db.prepare('INSERT INTO redirects (id, source_path, target_path, status_code, active, created_at) VALUES (?, ?, ?, ?, 1, ?)').run(
    id, sourcePath, targetPath, statusCode, nowIso()
  );
  logAudit({ userId: req.user!.id, username: req.user!.username, action: 'redirect_created', entityType: 'redirect', entityId: id, details: `${sourcePath} -> ${targetPath}`, ip: getClientIp(req) });
  res.status(201).json({ id });
});

adminRouter.delete('/redirects/:id', (req: AuthedRequest, res) => {
  db.prepare('DELETE FROM redirects WHERE id = ?').run(req.params.id);
  res.json({ ok: true });
});

// ===========================================================================
// 12. SITE SETTINGS & CONTACT
// ===========================================================================
adminRouter.get('/settings', (_req, res) => {
  const rows = db.prepare('SELECT key, value_json, updated_at FROM site_settings').all() as Array<{ key: string; value_json: string; updated_at: string }>;
  const settings: Record<string, unknown> = {};
  for (const r of rows) settings[r.key] = safeJsonParse(r.value_json, {});
  res.json({ settings });
});

adminRouter.put('/settings', (req: AuthedRequest, res) => {
  const key = str(req.body?.key, 60);
  if (!key || !['contact', 'header', 'publishing', 'general'].includes(key)) {
    res.status(400).json({ error: 'Invalid settings key.' });
    return;
  }
  const value = req.body?.value && typeof req.body.value === 'object' ? req.body.value : {};
  db.prepare(
    `INSERT INTO site_settings (key, value_json, updated_at) VALUES (?, ?, ?)
     ON CONFLICT(key) DO UPDATE SET value_json = excluded.value_json, updated_at = excluded.updated_at`
  ).run(key, JSON.stringify(value), nowIso());

  if (key === 'contact' && typeof value.phone === 'string' && typeof value.address === 'string') {
    db.prepare('UPDATE footer_settings SET phone = ?, address = ?, email = ?, updated_at = ? WHERE id = ?').run(
      str(value.phone, 40),
      str(value.address, 300),
      str(value.email, 160),
      nowIso(),
      'default'
    );
  }
  logAudit({ userId: req.user!.id, username: req.user!.username, action: 'settings_updated', entityType: 'site_settings', entityId: key, ip: getClientIp(req) });
  res.json({ ok: true });
});

// ===========================================================================
// 13. ENQUIRIES
// ===========================================================================
adminRouter.get('/enquiries', (req, res) => {
  const status = str(req.query.status, 40);
  const type = str(req.query.type, 40);
  let rows = db.prepare('SELECT * FROM enquiries ORDER BY created_at DESC').all() as Array<Record<string, unknown>>;
  if (status && status !== 'All') rows = rows.filter((r) => r.status === status);
  if (type && type !== 'All') rows = rows.filter((r) => r.type === type);
  res.json({
    enquiries: rows.map((r) => ({
      ...r,
      details: safeJsonParse(String(r.details_json || '{}'), {}),
    })),
  });
});

adminRouter.put('/enquiries/:id', (req: AuthedRequest, res) => {
  const allowed = new Set(['New', 'Contacted', 'In Progress', 'Completed']);
  const status = allowed.has(str(req.body?.status, 30)) ? str(req.body?.status, 30) : 'New';
  const notes = str(req.body?.internalNotes, 2000);
  db.prepare('UPDATE enquiries SET status = ?, internal_notes = ?, updated_at = ? WHERE id = ?').run(status, notes, nowIso(), req.params.id);
  logAudit({ userId: req.user!.id, username: req.user!.username, action: 'enquiry_updated', entityType: 'enquiry', entityId: req.params.id, details: status, ip: getClientIp(req) });
  res.json({ ok: true });
});

adminRouter.delete('/enquiries/:id', (req: AuthedRequest, res) => {
  db.prepare('DELETE FROM enquiries WHERE id = ?').run(req.params.id);
  logAudit({ userId: req.user!.id, username: req.user!.username, action: 'enquiry_deleted', entityType: 'enquiry', entityId: req.params.id, ip: getClientIp(req) });
  res.json({ ok: true });
});

// ===========================================================================
// 14. USERS, SECURITY & AUDIT LOGS
// ===========================================================================
adminRouter.get('/users', (req: AuthedRequest, res) => {
  if (!isAdmin(req, res)) return;
  const users = db
    .prepare(
      `SELECT u.id, u.username, u.display_name, u.email, u.role_id, r.name AS role_name,
              u.must_change_password, u.active, u.last_login_at, u.created_at
       FROM users u JOIN roles r ON r.id = u.role_id ORDER BY u.created_at ASC`
    )
    .all();
  res.json({ users });
});

adminRouter.post('/users', (req: AuthedRequest, res) => {
  if (!isAdmin(req, res)) return;
  const username = str(req.body?.username, 60);
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  const roleId = req.body?.roleId === 'editor' ? 'editor' : 'admin';
  if (username.length < 3 || password.length < 8) {
    res.status(400).json({ error: 'Username (min 3 chars) and password (min 8 chars) required.' });
    return;
  }
  const id = crypto.randomUUID();
  const ts = nowIso();
  try {
    db.prepare(
      `INSERT INTO users (id, username, display_name, email, password_hash, role_id, must_change_password, active, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, 1, 1, ?, ?)`
    ).run(id, username, str(req.body?.displayName, 80) || username, str(req.body?.email, 160), hashPassword(password), roleId, ts, ts);
  } catch {
    res.status(409).json({ error: 'Username already exists.' });
    return;
  }
  logAudit({ userId: req.user!.id, username: req.user!.username, action: 'user_created', entityType: 'user', entityId: id, details: `${username} (${roleId})`, ip: getClientIp(req) });
  res.status(201).json({ id });
});

adminRouter.put('/users/:id', (req: AuthedRequest, res) => {
  if (!isAdmin(req, res)) return;
  if (req.params.id === req.user!.id && req.body?.active === false) {
    res.status(400).json({ error: 'You cannot deactivate your own active account.' });
    return;
  }
  db.prepare('UPDATE users SET active = ?, display_name = ?, email = ?, updated_at = ? WHERE id = ?').run(
    req.body?.active === false ? 0 : 1,
    str(req.body?.displayName, 80),
    str(req.body?.email, 160),
    nowIso(),
    req.params.id
  );
  if (req.body?.active === false) destroyAllUserSessions(req.params.id);
  logAudit({ userId: req.user!.id, username: req.user!.username, action: 'user_updated', entityType: 'user', entityId: req.params.id, ip: getClientIp(req) });
  res.json({ ok: true });
});

adminRouter.get('/audit-logs', (_req, res) => {
  const logs = db.prepare('SELECT * FROM audit_logs ORDER BY created_at DESC LIMIT 120').all();
  res.json({ logs });
});

// ===========================================================================
// 15. BACKUP & RESTORE
// ===========================================================================
function buildBackupPayload() {
  const tables = [
    'pages', 'page_sections', 'media_assets', 'gallery_items', 'videos',
    'accommodation', 'dining_categories', 'menu_items', 'event_categories',
    'navigation_items', 'footer_settings', 'theme_settings', 'seo_metadata',
    'redirects', 'enquiries', 'site_settings',
  ];
  const data: Record<string, unknown[]> = {};
  for (const t of tables) {
    data[t] = db.prepare(`SELECT * FROM ${t}`).all();
  }
  return {
    schemaVersion: 1,
    exportedAt: nowIso(),
    application: 'Sambodhi Retreat CMS',
    data,
  };
}

adminRouter.get('/backups', (_req, res) => {
  const backups = db.prepare('SELECT * FROM backups ORDER BY created_at DESC').all();
  const mediaInventory = db.prepare('SELECT id, filename, category, size_bytes, url, source, created_at FROM media_assets ORDER BY category ASC').all();
  res.json({ backups, mediaCount: mediaInventory.length, mediaInventory });
});

adminRouter.get('/backups/export', (req: AuthedRequest, res) => {
  if (!isAdmin(req, res)) return;
  const payload = buildBackupPayload();
  const file = `sambodhi-backup-${new Date().toISOString().replace(/[:.]/g, '-')}.json`;
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Content-Disposition', `attachment; filename="${file}"`);
  logAudit({ userId: req.user!.id, username: req.user!.username, action: 'backup_exported', entityType: 'backup', ip: getClientIp(req) });
  res.send(JSON.stringify(payload, null, 2));
});

adminRouter.post('/backups/create', (req: AuthedRequest, res) => {
  if (!isAdmin(req, res)) return;
  const payload = buildBackupPayload();
  const id = `bkp-${crypto.randomUUID().slice(0, 8)}`;
  const filename = `${id}-${Date.now()}.json`;
  const target = resolveSafeChildPath(BACKUPS_DIR, filename);
  if (!target) {
    res.status(500).json({ error: 'Invalid backup path.' });
    return;
  }
  const content = JSON.stringify(payload);
  fs.writeFileSync(target, content, 'utf-8');
  const label = str(req.body?.label, 120) || `Snapshot ${new Date().toLocaleString('en-IN')}`;
  db.prepare('INSERT INTO backups (id, label, filename, size_bytes, created_by, created_at) VALUES (?, ?, ?, ?, ?, ?)').run(
    id, label, filename, Buffer.byteLength(content, 'utf-8'), req.user!.username, nowIso()
  );
  logAudit({ userId: req.user!.id, username: req.user!.username, action: 'backup_created', entityType: 'backup', entityId: id, details: label, ip: getClientIp(req) });
  res.status(201).json({ id, label, filename, sizeBytes: Buffer.byteLength(content, 'utf-8') });
});

adminRouter.get('/backups/:id/download', (req: AuthedRequest, res) => {
  if (!isAdmin(req, res)) return;
  const row = db.prepare('SELECT filename FROM backups WHERE id = ?').get(req.params.id) as { filename: string } | undefined;
  if (!row) {
    res.status(404).json({ error: 'Backup not found.' });
    return;
  }
  const target = resolveSafeChildPath(BACKUPS_DIR, row.filename);
  if (!target || !fs.existsSync(target)) {
    res.status(404).json({ error: 'Backup file missing on disk.' });
    return;
  }
  res.download(target, row.filename);
});

adminRouter.post('/backups/restore', (req: AuthedRequest, res) => {
  if (!isAdmin(req, res)) return;
  if (req.body?.confirmed !== true) {
    res.status(400).json({ error: 'Explicit confirmation is required before restoring a backup.' });
    return;
  }

  let payload: { schemaVersion?: number; data?: Record<string, Array<Record<string, unknown>>> } | null = null;
  if (typeof req.body?.backupId === 'string') {
    const row = db.prepare('SELECT filename FROM backups WHERE id = ?').get(req.body.backupId) as { filename: string } | undefined;
    const target = row ? resolveSafeChildPath(BACKUPS_DIR, row.filename) : null;
    if (!target || !fs.existsSync(target)) {
      res.status(404).json({ error: 'Backup snapshot not found.' });
      return;
    }
    payload = safeJsonParse(fs.readFileSync(target, 'utf-8'), null);
  } else if (req.body?.payload && typeof req.body.payload === 'object') {
    payload = req.body.payload;
  }

  if (!payload || payload.schemaVersion !== 1 || !payload.data || !Array.isArray(payload.data.pages)) {
    res.status(400).json({ error: 'Invalid or unverified backup format.' });
    return;
  }

  // Always create an automatic pre-restore safety snapshot
  const safetyContent = JSON.stringify(buildBackupPayload());
  const safetyId = `bkp-pre-${crypto.randomUUID().slice(0, 6)}`;
  const safetyFile = `${safetyId}.json`;
  const safetyPath = resolveSafeChildPath(BACKUPS_DIR, safetyFile);
  if (safetyPath) {
    fs.writeFileSync(safetyPath, safetyContent, 'utf-8');
    db.prepare('INSERT INTO backups (id, label, filename, size_bytes, created_by, created_at) VALUES (?, ?, ?, ?, ?, ?)').run(
      safetyId, 'Auto-backup before restore', safetyFile, Buffer.byteLength(safetyContent, 'utf-8'), req.user!.username, nowIso()
    );
  }

  const restoreOrder = [
    'site_settings', 'theme_settings', 'footer_settings', 'navigation_items',
    'seo_metadata', 'redirects', 'pages', 'page_sections', 'media_assets',
    'gallery_items', 'videos', 'accommodation', 'dining_categories', 'menu_items',
    'event_categories', 'enquiries',
  ];
  const deleteOrder = [...restoreOrder].reverse();

  withTransaction(() => {
    for (const table of deleteOrder) {
      if (Array.isArray(payload!.data![table])) {
        db.exec(`DELETE FROM ${table}`);
      }
    }
    for (const table of restoreOrder) {
      const rows = payload!.data![table];
      if (!Array.isArray(rows) || rows.length === 0) continue;
      for (const r of rows) {
        const cols = Object.keys(r).filter((k) => /^[a-z0-9_]+$/i.test(k));
        if (cols.length === 0) continue;
        const placeholders = cols.map(() => '?').join(', ');
        db.prepare(`INSERT OR REPLACE INTO ${table} (${cols.join(', ')}) VALUES (${placeholders})`).run(
          ...cols.map((c) => {
            const v = r[c];
            if (typeof v === 'string' || typeof v === 'number' || v === null) return v;
            if (typeof v === 'boolean') return v ? 1 : 0;
            return v === undefined ? null : JSON.stringify(v);
          })
        );
      }
    }
  });

  logAudit({ userId: req.user!.id, username: req.user!.username, action: 'backup_restored', entityType: 'backup', details: `Pre-restore snapshot saved as ${safetyId}`, ip: getClientIp(req) });
  res.json({ ok: true, safetyBackupId: safetyId });
});
