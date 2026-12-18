import { isMailtoOrTelUrl } from '@/utils/predicate/is-mailto-or-tel-url';
import { isOffSiteUrl } from '@/utils/predicate/is-off-site-url';

function parseUrl(customUrl: string | null | undefined): string {
  if (!customUrl) {
    return '/';
  }

  if (
    customUrl.startsWith('http://') ||
    customUrl.startsWith('https://') ||
    customUrl.startsWith('/') ||
    isMailtoOrTelUrl(customUrl)
  ) {
    return customUrl;
  }

  return `https://${customUrl}`;
}

/**
 * @param customUrl - A link an admin typed for a menu item, a banner or a brand, or `null`,
 *   e.g. `'facebook.com'`.
 * @returns The href the link opens, e.g. `'https://facebook.com'`.
 *   A URL of this site keeps only its path, query and hash, `null` becomes `'/'`,
 *   and text that starts with none of `http://`, `https://`, `/`, `mailto:` and `tel:`
 *   gets `https://` in front.
 *
 * @example
 * // SITE_ORIGIN = 'https://myshop.com'
 * parseNavHref('https://myshop.com/cart?id=1#top'); // → '/cart?id=1#top'
 * parseNavHref('facebook.com');                     // → 'https://facebook.com'
 * parseNavHref(null);                               // → '/'
 */
export function parseNavHref(customUrl: string | null): string {
  const url = parseUrl(customUrl);
  // Return immediately if it's already a relative path, a mailto: or tel: link, or an external link
  // Input: '/products'                     return  '/products'
  // Input: 'mailto:contact@svntravel.com'   return  'mailto:contact@svntravel.com'
  // Input: 'https://facebook.com'          return  'https://facebook.com'
  if (url.startsWith('/') || isMailtoOrTelUrl(url) || isOffSiteUrl(url)) return url;

  // Input: 'https://myshop.com/cart?id=1#top'
  // pathname = '/cart'
  // search = '?id=1'
  // hash = '#top'
  const { pathname, search, hash } = new URL(url);

  // Output: '/cart?id=1#top'
  return `${pathname}${search}${hash}`;
}
