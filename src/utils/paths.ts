const BASE_PATH = import.meta.env.BASE_URL.replace(/\/$/, '');

/**
 * Prefix a site-relative path with Astro's configured base path (e.g. '/shopee-harian').
 * Idempotent: already-prefixed paths and external URLs are returned unchanged.
 */
export function withBase(path: string): string {
  if (!path || /^https?:\/\//i.test(path) || path.startsWith('mailto:') || path.startsWith('tel:')) {
    return path;
  }
  if (path.startsWith('#')) {
    return path;
  }
  if (path === '/') {
    return BASE_PATH ? `${BASE_PATH}/` : '/';
  }
  const normalized = path.startsWith('/') ? path : `/${path}`;
  if (BASE_PATH && (normalized === BASE_PATH || normalized.startsWith(`${BASE_PATH}/`) || normalized.startsWith(`${BASE_PATH}#`))) {
    return normalized;
  }
  return `${BASE_PATH}${normalized}`;
}

/**
 * Build an absolute URL respecting Astro's site origin and configured base path.
 */
export function toAbsoluteUrl(path: string, site?: URL): string {
  if (/^https?:\/\//i.test(path)) return path;
  const origin = site?.origin ?? 'https://kianlabs.github.io';
  return new URL(withBase(path), origin).toString();
}
