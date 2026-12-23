/**
 * @param text - A text on one line, e.g. `'Cruise the rivers, visit floating markets.'`.
 * @param maxLength - The longest excerpt without its three dots, e.g. `20`.
 * @returns The same text when it fits.
 *   Otherwise the whole words that fit, without the punctuation after the last one, and three dots.
 *
 * @example
 * formatTextExcerpt('Cruise the rivers, visit floating markets.', 50);
 * // Returns 'Cruise the rivers, visit floating markets.'
 * formatTextExcerpt('Cruise the rivers, visit floating markets.', 20);
 * // Returns 'Cruise the rivers...'
 */
export function formatTextExcerpt(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;

  const lastSpaceIndex = text.lastIndexOf(' ', maxLength);
  const cutIndex = lastSpaceIndex > 0 ? lastSpaceIndex : maxLength;
  const excerpt = text.slice(0, cutIndex).replace(/[\s.,;:!?–—-]+$/, '');
  return `${excerpt}...`;
}
