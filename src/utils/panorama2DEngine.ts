/**
 * Pure 2D Photographic Equirectangular Panorama Engine (Zero WebGL, Zero 3D Models).
 *
 * Uses rectilinear spherical ray projection onto an HTML5 2D Canvas so genuine
 * 2:1 equirectangular photographs support smooth 360 deg horizontal rotation and
 * full 180 deg vertical pitch (ceiling to floor) with straight architectural lines
 * and crisp photographic sharpness.
 */

export interface PanoramaSourceSet {
  /** Fallback JPEG or primary high-res 2:1 equirectangular image */
  src: string;
  /** Optional AVIF high-res 2:1 URL */
  avifSrc?: string;
  /** Optional WebP high-res 2:1 URL */
  webpSrc?: string;
  /** Optional mobile-sized 2:1 URL (e.g. 2048x1024) */
  mobileSrc?: string;
  /** Optional lightweight preview 2:1 URL loaded first during progressive load */
  previewSrc?: string;
}

export interface DecodedPanoramaTexture {
  width: number;
  height: number;
  pixels: Uint32Array;
  aspectRatio: number;
  isValidEquirectangular: boolean;
}

export interface CameraBasis2D {
  fx: number;
  fy: number;
  fz: number;
  rx: number;
  ry: number;
  rz: number;
  ux: number;
  uy: number;
  uz: number;
}

const formatCache: { avif?: boolean; webp?: boolean } = {};

export function supportsImageFormat(type: 'image/avif' | 'image/webp'): boolean {
  if (type === 'image/avif' && typeof formatCache.avif === 'boolean') return formatCache.avif;
  if (type === 'image/webp' && typeof formatCache.webp === 'boolean') return formatCache.webp;
  try {
    const canvas = document.createElement('canvas');
    canvas.width = 2;
    canvas.height = 2;
    const supported = canvas.toDataURL(type).startsWith(`data:${type}`);
    if (type === 'image/avif') formatCache.avif = supported;
    else formatCache.webp = supported;
    return supported;
  } catch {
    return false;
  }
}

export function selectResponsivePanoramaUrl(
  sources: PanoramaSourceSet,
  isSmallScreen: boolean
): string {
  if (isSmallScreen && sources.mobileSrc) return sources.mobileSrc;
  if (sources.avifSrc && supportsImageFormat('image/avif')) return sources.avifSrc;
  if (sources.webpSrc && supportsImageFormat('image/webp')) return sources.webpSrc;
  return sources.src;
}

export function clampNumber(value: number, min: number, max: number): number {
  return value < min ? min : value > max ? max : value;
}

export function shortestAngleDelta(fromRad: number, toRad: number): number {
  return Math.atan2(Math.sin(toRad - fromRad), Math.cos(toRad - fromRad));
}

/**
 * Fetches an image cleanly with AbortController & honest byte progress when Content-Length is present.
 */
export async function fetchImageElementWithProgress(
  url: string,
  signal: AbortSignal,
  onProgress?: (percent: number | null) => void
): Promise<HTMLImageElement> {
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);

  const totalHeader = res.headers.get('content-length');
  const totalBytes = totalHeader ? Number(totalHeader) : 0;

  let blob: Blob;
  if (res.body && totalBytes > 0) {
    const reader = res.body.getReader();
    const chunks: Uint8Array<ArrayBuffer>[] = [];
    let loaded = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (value) {
        const copy = new Uint8Array(value.byteLength);
        copy.set(value);
        chunks.push(copy);
        loaded += value.byteLength;
        onProgress?.(Math.min(100, Math.round((loaded / totalBytes) * 100)));
      }
    }
    blob = new Blob(chunks, { type: res.headers.get('content-type') || 'image/jpeg' });
  } else {
    onProgress?.(null);
    blob = await res.blob();
  }

  const objectUrl = URL.createObjectURL(blob);
  try {
    return await decodeObjectUrlToImage(objectUrl);
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export async function decodeBlobToImage(blob: Blob): Promise<HTMLImageElement> {
  const objectUrl = URL.createObjectURL(blob);
  try {
    return await decodeObjectUrlToImage(objectUrl);
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

function decodeObjectUrlToImage(url: string): Promise<HTMLImageElement> {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Image decode failed'));
    img.src = url;
  });
}

/**
 * Converts an HTMLImageElement into a packed Uint32Array texture buffer for ultra-fast
 * 60fps 2D rectilinear spherical sampling without WebGL overhead.
 */
export function buildPanoramaTexture(
  img: HTMLImageElement,
  maxWidth = 4096
): DecodedPanoramaTexture {
  const naturalW = img.naturalWidth || img.width;
  const naturalH = img.naturalHeight || img.height;
  const aspectRatio = naturalH > 0 ? naturalW / naturalH : 0;
  // Genuine equirectangular panoramas always have a ~2:1 aspect ratio
  const isValidEquirectangular = Math.abs(aspectRatio - 2.0) <= 0.25 && naturalW >= 800;

  const scale = naturalW > maxWidth ? maxWidth / naturalW : 1;
  const width = Math.max(2, Math.round(naturalW * scale));
  const height = Math.max(2, Math.round(naturalH * scale));

  const offscreen = document.createElement('canvas');
  offscreen.width = width;
  offscreen.height = height;
  const ctx = offscreen.getContext('2d', { willReadFrequently: true });
  if (!ctx) {
    throw new Error('2D context unavailable');
  }
  ctx.drawImage(img, 0, 0, width, height);
  const imgData = ctx.getImageData(0, 0, width, height);
  const pixels = new Uint32Array(imgData.data.buffer);

  return {
    width,
    height,
    pixels,
    aspectRatio,
    isValidEquirectangular,
  };
}

/**
 * Computes orthonormal look basis vectors from yaw (rad) and pitch (rad).
 * yaw = 0 faces center of 2:1 equirectangular image (u = 0.5).
 * pitch > 0 tilts toward the ceiling (zenith); pitch < 0 tilts toward the floor (nadir).
 */
export function computePanoramaBasis(yawRad: number, pitchRad: number): CameraBasis2D {
  const cosPitch = Math.cos(pitchRad);
  const sinPitch = Math.sin(pitchRad);
  const sinYaw = Math.sin(yawRad);
  const cosYaw = Math.cos(yawRad);

  // Forward unit vector
  const fx = cosPitch * sinYaw;
  const fy = sinPitch;
  const fz = cosPitch * cosYaw;

  // World up = (0, 1, 0); Right = normalize(worldUp x forward) or forward x worldUp:
  // Dragging canvas right -> camera pans left -> right screen direction = (cosYaw, 0, -sinYaw)
  const rx = cosYaw;
  const ry = 0;
  const rz = -sinYaw;

  // Camera up = right x forward
  const ux = ry * fz - rz * fy;
  const uy = rz * fx - rx * fz;
  const uz = rx * fy - ry * fx;

  return { fx, fy, fz, rx, ry, rz, ux, uy, uz };
}

/**
 * Projects a spherical landmark (yawDeg, pitchDeg) onto 2D viewport screen coordinates.
 */
export function projectSphericalPointToScreen(
  pointYawDeg: number,
  pointPitchDeg: number,
  basis: CameraBasis2D,
  fovDeg: number,
  viewportW: number,
  viewportH: number
): { visible: boolean; x: number; y: number } {
  const yaw = (pointYawDeg * Math.PI) / 180;
  const pitch = (pointPitchDeg * Math.PI) / 180;
  const cp = Math.cos(pitch);
  const px = cp * Math.sin(yaw);
  const py = Math.sin(pitch);
  const pz = cp * Math.cos(yaw);

  const zCam = px * basis.fx + py * basis.fy + pz * basis.fz;
  if (zCam <= 0.1) return { visible: false, x: -9999, y: -9999 };

  const xCam = px * basis.rx + py * basis.ry + pz * basis.rz;
  const yCam = px * basis.ux + py * basis.uy + pz * basis.uz;

  const tanHalfY = Math.tan(((fovDeg * Math.PI) / 180) * 0.5);
  const tanHalfX = tanHalfY * (viewportW / Math.max(1, viewportH));

  const ndcX = xCam / (zCam * tanHalfX);
  const ndcY = yCam / (zCam * tanHalfY);

  return {
    visible: true,
    x: (ndcX * 0.5 + 0.5) * viewportW,
    y: (-ndcY * 0.5 + 0.5) * viewportH,
  };
}

/**
 * Renders a razor-sharp 2D rectilinear perspective view from a 2:1 equirectangular
 * pixel buffer onto the destination ImageData using adaptive 8x8 ray interpolation
 * (dropping to exact per-pixel spherical projection near zenith/nadir poles or u=0/1 seams).
 */
export function renderEquirectangularFrame(
  texture: DecodedPanoramaTexture,
  destImageData: ImageData,
  basis: CameraBasis2D,
  fovDeg: number,
  highQualityFilter: boolean
): void {
  const outW = destImageData.width;
  const outH = destImageData.height;
  const outPixels = new Uint32Array(destImageData.data.buffer);

  const srcW = texture.width;
  const srcH = texture.height;
  const src = texture.pixels;

  const tanHalfY = Math.tan(((fovDeg * Math.PI) / 180) * 0.5);
  const tanHalfX = tanHalfY * (outW / Math.max(1, outH));

  const { fx, fy, fz, rx, ry, rz, ux, uy, uz } = basis;
  const invTwoPi = 1 / (Math.PI * 2);
  const invPi = 1 / Math.PI;
  const maxSrcY = srcH - 1;

  const BLOCK = 8;

  const rayToUV = (ndcX: number, ndcY: number): [number, number, number] => {
    const sx = ndcX * tanHalfX;
    const sy = ndcY * tanHalfY;
    const vx = fx + sx * rx + sy * ux;
    const vy = fy + sx * ry + sy * uy;
    const vz = fz + sx * rz + sy * uz;
    const invLen = 1 / Math.hypot(vx, vy, vz);
    const nx = vx * invLen;
    const ny = vy * invLen;
    const nz = vz * invLen;
    let u = 0.5 + Math.atan2(nx, nz) * invTwoPi;
    if (u >= 1) u -= 1;
    if (u < 0) u += 1;
    const v = 0.5 - Math.asin(ny > 1 ? 1 : ny < -1 ? -1 : ny) * invPi;
    return [u, v, ny];
  };

  for (let by = 0; by < outH; by += BLOCK) {
    const bwEndY = by + BLOCK < outH ? by + BLOCK : outH;
    const blockH = bwEndY - by;
    const ndcY0 = 1 - ((by + 0.5) / outH) * 2;
    const ndcY1 = 1 - ((bwEndY - 0.5) / outH) * 2;

    for (let bx = 0; bx < outW; bx += BLOCK) {
      const bwEndX = bx + BLOCK < outW ? bx + BLOCK : outW;
      const blockW = bwEndX - bx;
      const ndcX0 = ((bx + 0.5) / outW) * 2 - 1;
      const ndcX1 = ((bwEndX - 0.5) / outW) * 2 - 1;

      const [u00, v00, ny00] = rayToUV(ndcX0, ndcY0);
      const [u10, v10, ny10] = rayToUV(ndcX1, ndcY0);
      const [u01, v01, ny01] = rayToUV(ndcX0, ndcY1);
      const [u11, v11, ny11] = rayToUV(ndcX1, ndcY1);

      const nearPole =
        Math.abs(ny00) > 0.85 ||
        Math.abs(ny10) > 0.85 ||
        Math.abs(ny01) > 0.85 ||
        Math.abs(ny11) > 0.85;

      const crossesSeam =
        Math.abs(u10 - u00) > 0.35 ||
        Math.abs(u01 - u00) > 0.35 ||
        Math.abs(u11 - u10) > 0.35 ||
        Math.abs(u11 - u01) > 0.35;

      if (nearPole || crossesSeam || blockW < 2 || blockH < 2) {
        // Exact per-pixel projection around seams & zenith/nadir poles (zero distortion!)
        for (let py = by; py < bwEndY; py++) {
          const ndcY = 1 - ((py + 0.5) / outH) * 2;
          const rowOffset = py * outW;
          for (let px = bx; px < bwEndX; px++) {
            const ndcX = ((px + 0.5) / outW) * 2 - 1;
            const [u, v] = rayToUV(ndcX, ndcY);
            const sxFloat = u * srcW;
            const syFloat = clampNumber(v * maxSrcY, 0, maxSrcY);
            const ix = ((sxFloat | 0) % srcW + srcW) % srcW;
            const iy = syFloat | 0;
            outPixels[rowOffset + px] = src[iy * srcW + ix];
          }
        }
      } else {
        // Ultra-fast 8x8 bilinear UV interpolation across flat rectilinear patches
        const invW = 1 / Math.max(1, blockW - 1);
        const invH = 1 / Math.max(1, blockH - 1);

        for (let ly = 0; ly < blockH; ly++) {
          const ty = ly * invH;
          const uLeft = u00 + (u01 - u00) * ty;
          const uRight = u10 + (u11 - u10) * ty;
          const vLeft = v00 + (v01 - v00) * ty;
          const vRight = v10 + (v11 - v10) * ty;
          const du = (uRight - uLeft) * invW;
          const dv = (vRight - vLeft) * invW;

          let u = uLeft;
          let v = vLeft;
          const rowOffset = (by + ly) * outW + bx;

          if (!highQualityFilter) {
            for (let lx = 0; lx < blockW; lx++) {
              const ix = ((u * srcW) | 0) % srcW;
              const iy = clampNumber((v * maxSrcY) | 0, 0, maxSrcY);
              outPixels[rowOffset + lx] = src[iy * srcW + (ix < 0 ? ix + srcW : ix)];
              u += du;
              v += dv;
            }
          } else {
            // Crisp 2x2 bilinear pixel blend when stationary or zoomed
            for (let lx = 0; lx < blockW; lx++) {
              const fxSrc = u * srcW;
              const fySrc = clampNumber(v * maxSrcY, 0, maxSrcY);
              const x0 = ((fxSrc | 0) % srcW + srcW) % srcW;
              const y0 = fySrc | 0;
              const x1 = x0 + 1 < srcW ? x0 + 1 : 0;
              const y1 = y0 + 1 < srcH ? y0 + 1 : y0;
              const wx = fxSrc - (fxSrc | 0);
              const wy = fySrc - y0;
              const w00 = (1 - wx) * (1 - wy);
              const w10 = wx * (1 - wy);
              const w01 = (1 - wx) * wy;
              const w11 = wx * wy;

              const c00 = src[y0 * srcW + x0];
              const c10 = src[y0 * srcW + x1];
              const c01 = src[y1 * srcW + x0];
              const c11 = src[y1 * srcW + x1];

              const r =
                ((c00 & 0xff) * w00 +
                  (c10 & 0xff) * w10 +
                  (c01 & 0xff) * w01 +
                  (c11 & 0xff) * w11) |
                0;
              const g =
                ((((c00 >> 8) & 0xff) * w00 +
                  ((c10 >> 8) & 0xff) * w10 +
                  ((c01 >> 8) & 0xff) * w01 +
                  ((c11 >> 8) & 0xff) * w11) |
                  0) <<
                8;
              const b =
                ((((c00 >> 16) & 0xff) * w00 +
                  ((c10 >> 16) & 0xff) * w10 +
                  ((c01 >> 16) & 0xff) * w01 +
                  ((c11 >> 16) & 0xff) * w11) |
                  0) <<
                16;

              outPixels[rowOffset + lx] = (0xff << 24) | b | g | r;
              u += du;
              v += dv;
            }
          }
        }
      }
    }
  }
}
