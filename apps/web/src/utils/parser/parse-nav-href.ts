import { isMailtoOrTelUrl } from '@/utils/predicate/is-mailto-or-tel-url';
import { isOffSiteUrl } from '@/utils/predicate/is-off-site-url';

function parseUrl(customUrl: string | null | undefined): string {
  if (!customUrl) {
    return '/';
  }

  if (customUrl.startsWith('/') || customUrl.startsWith('#') || isMailtoOrTelUrl(customUrl)) {
    return customUrl;
  }

  const isAbsoluteUrl = customUrl.startsWith('http://') || customUrl.startsWith('https://');
  const absoluteUrl = isAbsoluteUrl ? customUrl : `https://${customUrl}`;

  // A menu item saved before the CMS validated its URL can hold text that is not a URL.
  // Chrome turns the space of 'https://contact us' into '%20' instead of refusing the URL.
  const isUrl = URL.canParse(absoluteUrl) && !new URL(absoluteUrl).hostname.includes('%');
  return isUrl ? absoluteUrl : '/';
}

/**
 * @param customUrl - A link an admin typed for a menu item, a banner or a brand, or `null`,
 *   e.g. `'facebook.com'`.
 * @returns The href the link opens, e.g. `'https://facebook.com'`.
 *   A URL of this site keeps only its path, query and hash.
 *   Text that starts with none of `http://`, `https://`, `/`, `#`, `mailto:` and `tel:`
 *   gets `https://` in front.
 *   `null` and text that is not a URL become `'/'`.
 *
 * @example
 * // SITE_ORIGIN = 'https://myshop.com'
 * parseNavHref('https://myshop.com/cart?id=1#top'); // Returns '/cart?id=1#top'
 * parseNavHref('facebook.com');                     // Returns 'https://facebook.com'
 * parseNavHref('#top');                             // Returns '#top'
 * parseNavHref('contact us');                       // Returns '/'
 * parseNavHref(null);                               // Returns '/'
 */
export function parseNavHref(customUrl: string | null): string {
  const url = parseUrl(customUrl);
  // A relative path, a hash, a mailto: or tel: link and an off-site link need no change.
  // Input: '/products'                     return  '/products'
  // Input: '#top'                          return  '#top'
  // Input: 'mailto:contact@svntravel.com'  return  'mailto:contact@svntravel.com'
  // Input: 'https://facebook.com'          return  'https://facebook.com'
  if (
    url.startsWith('/') ||
    url.startsWith('#') ||
    isMailtoOrTelUrl(url) ||
    isOffSiteUrl(url)
  ) {
    return url;
  }

  // Input: 'https://myshop.com/cart?id=1#top'
  // pathname = '/cart'
  // search = '?id=1'
  // hash = '#top'
  const { pathname, search, hash } = new URL(url);

  // Output: '/cart?id=1#top'
  return `${pathname}${search}${hash}`;
}
