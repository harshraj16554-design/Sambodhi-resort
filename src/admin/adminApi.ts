export interface AdminUser {
  id: string;
  username: string;
  displayName: string;
  email: string;
  roleId: string;
  roleName: string;
  mustChangePassword: boolean;
}

export class AdminApiError extends Error {
  status: number;
  data: unknown;
  constructor(message: string, status: number, data?: unknown) {
    super(message);
    this.status = status;
    this.data = data;
  }
}

export async function adminFetch<T = Record<string, unknown>>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const headers = new Headers(options.headers);
  headers.set('X-Requested-With', 'SambodhiCMS');
  if (options.body && !(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const res = await fetch(`/api/admin${path}`, {
    ...options,
    headers,
    credentials: 'include',
  });

  const text = await res.text();
  let json: unknown = {};
  if (text) {
    try {
      json = JSON.parse(text);
    } catch {
      json = { error: text };
    }
  }

  if (!res.ok) {
    const errMsg =
      typeof json === 'object' && json && 'error' in json && typeof (json as { error?: unknown }).error === 'string'
        ? (json as { error: string }).error
        : `Request failed (${res.status})`;
    throw new AdminApiError(errMsg, res.status, json);
  }

  return json as T;
}

export function adminUploadWithProgress<T = Record<string, unknown>>(
  path: string,
  formData: FormData,
  onProgress: (percent: number) => void
): Promise<T> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', `/api/admin${path}`);
    xhr.withCredentials = true;
    xhr.setRequestHeader('X-Requested-With', 'SambodhiCMS');

    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) {
        onProgress(Math.round((e.loaded / e.total) * 100));
      }
    };

    xhr.onload = () => {
      let data: unknown = {};
      try {
        data = JSON.parse(xhr.responseText || '{}');
      } catch {
        data = { error: xhr.responseText };
      }
      if (xhr.status >= 200 && xhr.status < 300) {
        resolve(data as T);
      } else {
        const msg =
          typeof data === 'object' && data && 'error' in data && typeof (data as { error?: unknown }).error === 'string'
            ? (data as { error: string }).error
            : `Upload failed (${xhr.status})`;
        reject(new AdminApiError(msg, xhr.status, data));
      }
    };

    xhr.onerror = () => reject(new AdminApiError('Network error during upload.', 0));
    xhr.send(formData);
  });
}

export const MEDIA_CATEGORIES = [
  'Resort',
  'Accommodation',
  'Dining',
  'Bit & Bits Café',
  'Weddings',
  'Celebrations',
  'Corporate Events',
  'Private Gatherings',
] as const;

export const GALLERY_CATEGORIES = ['Resort', 'Accommodation', 'Dining', 'Events'] as const;

export function formatBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
