import { SITE_ORIGIN } from '@/constants/app-constants';

/**
 * @param url - A link's URL, e.g. `'https://facebook.com/myshop'`.
 * @returns `true` when the URL is absolute and its origin differs from `SITE_ORIGIN`.
 *
 * @example
 * // SITE_ORIGIN = 'https://myshop.com'
 * isOffSiteUrl('https://facebook.com/myshop'); // → true
 * isOffSiteUrl('https://myshop.com/cart');     // → false
 * isOffSiteUrl('/cart');                       // → false
 */
export function isOffSiteUrl(url: string): boolean {
  const isAbsoluteUrl = url.startsWith('http://') || url.startsWith('https://');

  // If it's absolute, compare its origin against our current site's origin
  return isAbsoluteUrl && new URL(url).origin !== SITE_ORIGIN;
}
