/**
 * @param url - A link's URL, e.g. `'tel:+84901234567'`.
 * @returns `true` when the URL starts with `mailto:` or `tel:`,
 *   so the link opens the visitor's mail or phone app.
 *
 * @example
 * isMailtoOrTelUrl('mailto:hello@myshop.com'); // → true
 * isMailtoOrTelUrl('tel:+84901234567');        // → true
 * isMailtoOrTelUrl('https://myshop.com');      // → false
 */
export function isMailtoOrTelUrl(url: string): boolean {
  return url.startsWith('mailto:') || url.startsWith('tel:');
}
