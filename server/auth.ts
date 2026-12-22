import crypto from 'crypto';
import type { Request, Response, NextFunction } from 'express';
import { db, nowIso } from './db.ts';

export const SESSION_COOKIE_NAME = 'sambodhi_cms_session';
const SESSION_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours
const RATE_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const RATE_MAX_ATTEMPTS = 8;

const SCRYPT_KEYLEN = 64;
const SCRYPT_N = 16384;
const SCRYPT_R = 8;
const SCRYPT_P = 1;

export interface AuthenticatedUser {
  id: string;
  username: string;
  displayName: string;
  email: string;
  roleId: string;
  roleName: string;
  mustChangePassword: boolean;
}

export interface AuthedRequest extends Request {
  user?: AuthenticatedUser;
  sessionId?: string;
}

export function hashPassword(plain: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto
    .scryptSync(plain, salt, SCRYPT_KEYLEN, { N: SCRYPT_N, r: SCRYPT_R, p: SCRYPT_P })
    .toString('hex');
  return `scrypt$${SCRYPT_N}$${SCRYPT_R}$${SCRYPT_P}$${salt}$${derived}`;
}

export function verifyPassword(plain: string, stored: string): boolean {
  const parts = stored.split('$');
  if (parts.length !== 6 || parts[0] !== 'scrypt') return false;
  const n = Number(parts[1]);
  const r = Number(parts[2]);
  const p = Number(parts[3]);
  const salt = parts[4];
  const expectedHex = parts[5];
  if (!Number.isFinite(n) || !Number.isFinite(r) || !Number.isFinite(p) || !salt || !expectedHex) {
    return false;
  }
  const derived = crypto.scryptSync(plain, salt, expectedHex.length / 2, { N: n, r, p });
  const expected = Buffer.from(expectedHex, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function sha256Hex(value: string): string {
  return crypto.createHash('sha256').update(value).digest('hex');
}

export function parseCookies(header: string | undefined): Record<string, string> {
  const out: Record<string, string> = {};
  if (!header) return out;
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    try {
      out[key] = decodeURIComponent(val);
    } catch {
      out[key] = val;
    }
  }
  return out;
}

function isHttpsRequest(req: Request): boolean {
  const proto = String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim().toLowerCase();
  return req.secure || proto === 'https';
}

export function setSessionCookie(req: Request, res: Response, token: string): void {
  const maxAge = Math.floor(SESSION_TTL_MS / 1000);
  const https = isHttpsRequest(req);
  const parts = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    `Max-Age=${maxAge}`,
  ];
  if (https) {
    parts.push('Secure', 'SameSite=None', 'Partitioned');
  } else {
    parts.push('SameSite=Lax');
  }
  res.setHeader('Set-Cookie', parts.join('; '));
}

export function clearSessionCookie(req: Request, res: Response): void {
  const https = isHttpsRequest(req);
  const parts = [`${SESSION_COOKIE_NAME}=`, 'Path=/', 'HttpOnly', 'Max-Age=0'];
  if (https) {
    parts.push('Secure', 'SameSite=None', 'Partitioned');
  } else {
    parts.push('SameSite=Lax');
  }
  res.setHeader('Set-Cookie', parts.join('; '));
}

export function createSession(userId: string, req: Request): { sessionId: string; token: string } {
  // Clean up expired sessions opportunistically
  db.prepare('DELETE FROM sessions WHERE expires_at <= ?').run(nowIso());

  const sessionId = crypto.randomUUID();
  const token = crypto.randomBytes(32).toString('base64url');
  const tokenHash = sha256Hex(token);
  const createdAt = nowIso();
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS).toISOString();
  const ip = getClientIp(req);
  const ua = String(req.headers['user-agent'] || '').slice(0, 240);

  db.prepare(
    `INSERT INTO sessions (id, user_id, token_hash, expires_at, created_at, ip, user_agent)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  ).run(sessionId, userId, tokenHash, expiresAt, createdAt, ip, ua);

  return { sessionId, token };
}

export function destroySession(sessionId: string): void {
  db.prepare('DELETE FROM sessions WHERE id = ?').run(sessionId);
}

export function destroyAllUserSessions(userId: string): void {
  db.prepare('DELETE FROM sessions WHERE user_id = ?').run(userId);
}

export function getClientIp(req: Request): string {
  const fwd = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
  return fwd || req.ip || req.socket?.remoteAddress || 'unknown';
}

export function logAudit(params: {
  userId?: string | null;
  username: string;
  action: string;
  entityType?: string;
  entityId?: string;
  details?: string;
  ip?: string;
}): void {
  try {
    db.prepare(
      `INSERT INTO audit_logs (id, user_id, username, action, entity_type, entity_id, details, ip, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      crypto.randomUUID(),
      params.userId ?? null,
      params.username,
      params.action,
      params.entityType ?? '',
      params.entityId ?? '',
      (params.details ?? '').slice(0, 500),
      (params.ip ?? '').slice(0, 80),
      nowIso()
    );
  } catch {
    // Do not crash mutations if audit logging hits transient error
  }
}

// Login brute-force protection
const loginAttempts = new Map<string, number[]>();

export function checkLoginRateLimit(key: string): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const prev = (loginAttempts.get(key) ?? []).filter((ts) => now - ts < RATE_WINDOW_MS);
  loginAttempts.set(key, prev);
  if (prev.length >= RATE_MAX_ATTEMPTS) {
    const oldest = prev[0];
    return { allowed: false, retryAfterSec: Math.ceil((RATE_WINDOW_MS - (now - oldest)) / 1000) };
  }
  return { allowed: true, retryAfterSec: 0 };
}

export function recordFailedLogin(key: string): void {
  const now = Date.now();
  const prev = (loginAttempts.get(key) ?? []).filter((ts) => now - ts < RATE_WINDOW_MS);
  prev.push(now);
  loginAttempts.set(key, prev);
}

export function clearFailedLogins(key: string): void {
  loginAttempts.delete(key);
}

export function resolveSessionUser(req: Request): { user: AuthenticatedUser; sessionId: string } | null {
  const cookies = parseCookies(req.headers.cookie);
  const rawToken = cookies[SESSION_COOKIE_NAME];
  if (!rawToken) return null;

  const tokenHash = sha256Hex(rawToken);
  const row = db
    .prepare(
      `SELECT s.id AS session_id, s.expires_at,
              u.id, u.username, u.display_name, u.email, u.role_id, u.must_change_password, u.active,
              r.name AS role_name
       FROM sessions s
       JOIN users u ON u.id = s.user_id
       JOIN roles r ON r.id = u.role_id
       WHERE s.token_hash = ?`
    )
    .get(tokenHash) as Record<string, unknown> | undefined;

  if (!row) return null;
  if (!row.active || String(row.expires_at) <= nowIso()) {
    db.prepare('DELETE FROM sessions WHERE id = ?').run(String(row.session_id));
    return null;
  }

  return {
    sessionId: String(row.session_id),
    user: {
      id: String(row.id),
      username: String(row.username),
      displayName: String(row.display_name),
      email: String(row.email),
      roleId: String(row.role_id),
      roleName: String(row.role_name),
      mustChangePassword: Boolean(row.must_change_password),
    },
  };
}

export function requireAuth(req: AuthedRequest, res: Response, next: NextFunction): void {
  const resolved = resolveSessionUser(req);
  if (!resolved) {
    res.status(401).json({ error: 'Authentication required. Please sign in.' });
    return;
  }
  req.user = resolved.user;
  req.sessionId = resolved.sessionId;
  next();
}

export function requireCsrf(req: Request, res: Response, next: NextFunction): void {
  const method = req.method.toUpperCase();
  if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') {
    next();
    return;
  }

  const customHeader = String(req.headers['x-requested-with'] || '');
  if (customHeader === 'SambodhiCMS') {
    next();
    return;
  }

  const origin = req.headers.origin;
  const host = String(req.headers['x-forwarded-host'] || req.headers.host || '').split(',')[0].trim();
  if (origin && host) {
    try {
      const originHost = new URL(origin).host;
      if (originHost === host) {
        next();
        return;
      }
    } catch {
      // fall through
    }
  }

  res.status(403).json({ error: 'Cross-site request validation failed.' });
}

export function ensureDefaultRoles(): void {
  const upsert = db.prepare(
    `INSERT OR IGNORE INTO roles (id, name, description, permissions_json) VALUES (?, ?, ?, ?)`
  );
  upsert.run('admin', 'Administrator', 'Full CMS access', JSON.stringify(['*']));
  upsert.run(
    'editor',
    'Editor',
    'Manage content, media, and SEO without user/security administration',
    JSON.stringify(['pages', 'media', 'gallery', 'videos', 'accommodation', 'dining', 'events', 'seo', 'enquiries'])
  );
}

export function ensureEnvAdminSeed(): void {
  ensureDefaultRoles();
  const countRow = db.prepare('SELECT COUNT(*) AS cnt FROM users').get() as { cnt: number };
  if (countRow.cnt > 0) return;

  const envPassword = process.env.ADMIN_INITIAL_PASSWORD?.trim();
  if (!envPassword) {
    return; // Will use first-run inline setup form on /admin/login
  }

  const username = (process.env.ADMIN_INITIAL_USERNAME || 'Harshraj').trim();
  const ts = nowIso();
  db.prepare(
    `INSERT INTO users (id, username, display_name, email, password_hash, role_id, must_change_password, active, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, 'admin', 1, 1, ?, ?)`
  ).run(crypto.randomUUID(), username, username, '', hashPassword(envPassword), ts, ts);

  logAudit({
    username: 'system',
    action: 'admin_seeded_from_env',
    entityType: 'user',
    details: `Initial administrator account "${username}" provisioned with password change required on first login.`,
  });
}

export function hasAnyAdminUser(): boolean {
  const row = db.prepare('SELECT COUNT(*) AS cnt FROM users WHERE active = 1').get() as { cnt: number };
  return row.cnt > 0;
}
