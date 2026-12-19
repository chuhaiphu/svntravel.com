/**
 * @param raw - Text a visitor typed, e.g. a name sent from a landing form.
 * @returns The text with the five characters that HTML reads as markup replaced by their
 *   entities, so an email template can place it inside an element or an attribute value.
 *   `&` is replaced first, so the `&` of the other entities is not replaced again.
 *
 * @example
 * generateEscapedHtml('<b>Emma</b> & "Noah"');
 * // → '&lt;b&gt;Emma&lt;/b&gt; &amp; &quot;Noah&quot;'
 */
export const generateEscapedHtml = (raw: string): string =>
  raw
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
