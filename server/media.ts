import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { execFile } from 'child_process';
import { promisify } from 'util';
import multer from 'multer';
import { db, IMAGES_UPLOAD_DIR, VIDEOS_UPLOAD_DIR } from './db.ts';

const execFileAsync = promisify(execFile);

const ALLOWED_IMAGE_MIMES = new Map<string, string>([
  ['image/jpeg', '.jpg'],
  ['image/jpg', '.jpg'],
  ['image/png', '.png'],
  ['image/webp', '.webp'],
  ['image/avif', '.avif'],
]);

const ALLOWED_VIDEO_MIMES = new Map<string, string>([
  ['video/mp4', '.mp4'],
  ['video/webm', '.webm'],
]);

export function resolveSafeChildPath(baseDir: string, filename: string): string | null {
  const safeBase = path.resolve(baseDir);
  const resolved = path.resolve(safeBase, filename);
  if (!resolved.startsWith(safeBase + path.sep)) {
    return null;
  }
  return resolved;
}

export const imageUpload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, IMAGES_UPLOAD_DIR),
    filename: (_req, file, cb) => {
      const ext = ALLOWED_IMAGE_MIMES.get(file.mimetype.toLowerCase()) || '.jpg';
      cb(null, `${crypto.randomUUID()}${ext}`);
    },
  }),
  limits: {
    fileSize: 15 * 1024 * 1024, // 15 MB per image
    files: 20,
  },
  fileFilter: (_req, file, cb) => {
    const okMime = ALLOWED_IMAGE_MIMES.has(file.mimetype.toLowerCase());
    const okExt = /\.(jpe?g|png|webp|avif)$/i.test(file.originalname);
    if (!okMime || !okExt) {
      cb(new Error('Only JPG, JPEG, PNG, WebP, and AVIF images are allowed.'));
      return;
    }
    cb(null, true);
  },
});

export const videoUpload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, VIDEOS_UPLOAD_DIR),
    filename: (_req, file, cb) => {
      const ext = ALLOWED_VIDEO_MIMES.get(file.mimetype.toLowerCase()) || '.mp4';
      cb(null, `${crypto.randomUUID()}${ext}`);
    },
  }),
  limits: {
    fileSize: 100 * 1024 * 1024, // 100 MB per video
    files: 1,
  },
  fileFilter: (_req, file, cb) => {
    const okMime = ALLOWED_VIDEO_MIMES.has(file.mimetype.toLowerCase());
    const okExt = /\.(mp4|webm)$/i.test(file.originalname);
    if (!okMime || !okExt) {
      cb(new Error('Only MP4 and WebM video files are allowed.'));
      return;
    }
    cb(null, true);
  },
});

export async function generateImageVariants(
  filePath: string,
  filename: string
): Promise<{ width: number | null; height: number | null; webpUrl: string | null; thumbUrl: string | null }> {
  const baseName = path.basename(filename, path.extname(filename));
  const webpFile = `${baseName}.webp`;
  const thumbFile = `${baseName}-thumb.webp`;
  const webpPath = resolveSafeChildPath(IMAGES_UPLOAD_DIR, webpFile);
  const thumbPath = resolveSafeChildPath(IMAGES_UPLOAD_DIR, thumbFile);

  let width: number | null = null;
  let height: number | null = null;
  let webpUrl: string | null = null;
  let thumbUrl: string | null = null;

  try {
    const { stdout } = await execFileAsync('ffprobe', [
      '-v', 'error',
      '-select_streams', 'v:0',
      '-show_entries', 'stream=width,height',
      '-of', 'csv=p=0:s=x',
      filePath,
    ]);
    const parts = stdout.trim().split('x');
    if (parts.length === 2) {
      width = Number(parts[0]) || null;
      height = Number(parts[1]) || null;
    }
  } catch {
    // ffprobe optional
  }

  try {
    if (webpPath) {
      await execFileAsync('ffmpeg', [
        '-y', '-loglevel', 'error',
        '-i', filePath,
        '-vf', "scale='min(1600,iw)':-2",
        '-c:v', 'libwebp',
        '-q:v', '82',
        '-f', 'webp',
        webpPath,
      ]);
      if (fs.existsSync(webpPath)) webpUrl = `/uploads/images/${webpFile}`;
    }
    if (thumbPath) {
      await execFileAsync('ffmpeg', [
        '-y', '-loglevel', 'error',
        '-i', filePath,
        '-vf', "scale='min(480,iw)':-2",
        '-c:v', 'libwebp',
        '-q:v', '78',
        '-f', 'webp',
        thumbPath,
      ]);
      if (fs.existsSync(thumbPath)) thumbUrl = `/uploads/images/${thumbFile}`;
    }
  } catch {
    // Fallback gracefully to original upload URL
  }

  return { width, height, webpUrl, thumbUrl };
}

export async function extractVideoMetadata(
  videoPath: string,
  videoFilename: string
): Promise<{ durationSeconds: number | null; durationLabel: string; posterUrl: string }> {
  let durationSeconds: number | null = null;
  let durationLabel = '';
  let posterUrl = '';

  try {
    const { stdout } = await execFileAsync('ffprobe', [
      '-v', 'error',
      '-show_entries', 'format=duration',
      '-of', 'default=noprint_wrappers=1:nokey=1',
      videoPath,
    ]);
    const d = parseFloat(stdout.trim());
    if (Number.isFinite(d) && d > 0) {
      durationSeconds = Math.round(d * 10) / 10;
      const mins = Math.floor(d / 60);
      const secs = Math.round(d % 60);
      durationLabel = `${mins}:${secs.toString().padStart(2, '0')}`;
    }
  } catch {
    // ffprobe optional
  }

  const baseName = path.basename(videoFilename, path.extname(videoFilename));
  const posterFile = `${baseName}-poster.jpg`;
  const posterPath = resolveSafeChildPath(IMAGES_UPLOAD_DIR, posterFile);

  if (posterPath) {
    try {
      await execFileAsync('ffmpeg', [
        '-y', '-loglevel', 'error',
        '-ss', '00:00:01',
        '-i', videoPath,
        '-vframes', '1',
        '-vf', "scale='min(1280,iw)':-2",
        posterPath,
      ]);
      if (fs.existsSync(posterPath)) {
        posterUrl = `/uploads/images/${posterFile}`;
      }
    } catch {
      // Poster extraction optional
    }
  }

  return { durationSeconds, durationLabel, posterUrl };
}

export function findMediaReferences(url: string): string[] {
  const refs: string[] = [];
  if (!url) return refs;

  const galleryRows = db
    .prepare('SELECT id, title, category FROM gallery_items WHERE image_url = ?')
    .all(url) as { id: string; title: string; category: string }[];
  for (const r of galleryRows) refs.push(`Gallery (${r.category}): ${r.title || r.id}`);

  const accRows = db
    .prepare('SELECT name FROM accommodation WHERE image_url = ? OR gallery_json LIKE ?')
    .all(url, `%${url}%`) as { name: string }[];
  for (const r of accRows) refs.push(`Accommodation: ${r.name}`);

  const menuRows = db
    .prepare('SELECT venue, name FROM menu_items WHERE image_url = ?')
    .all(url) as { venue: string; name: string }[];
  for (const r of menuRows) refs.push(`Menu (${r.venue}): ${r.name}`);

  const evtRows = db
    .prepare('SELECT title FROM event_categories WHERE image_url = ? OR gallery_json LIKE ?')
    .all(url, `%${url}%`) as { title: string }[];
  for (const r of evtRows) refs.push(`Event: ${r.title}`);

  const secRows = db
    .prepare(
      `SELECT p.title AS page_title, s.label
       FROM page_sections s JOIN pages p ON p.id = s.page_id
       WHERE s.draft_json LIKE ? OR s.published_json LIKE ?`
    )
    .all(`%${url}%`, `%${url}%`) as { page_title: string; label: string }[];
  for (const r of secRows) refs.push(`Page "${r.page_title}": ${r.label}`);

  return refs;
}
