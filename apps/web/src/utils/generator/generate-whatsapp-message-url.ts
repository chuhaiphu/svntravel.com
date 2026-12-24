/**
 * @param whatsappUrl - The WhatsApp link of the site settings,
 *   e.g. `'https://wa.me/84912345678'`.
 * @param message - The text that waits in the message box of the chat,
 *   e.g. `'Tour "Hạ Long & Sa Pa"'`.
 * @returns The same link with the message in its `text` parameter.
 *   Each space becomes `%20`, as in the examples of WhatsApp,
 *   because `URLSearchParams` writes a space as `+`.
 *
 * @example
 * generateWhatsappMessageUrl('https://wa.me/84912345678', 'Tour "Hạ Long & Sa Pa"');
 * // → 'https://wa.me/84912345678?text=Tour%20%22H%E1%BA%A1%20Long%20%26%20Sa%20Pa%22'
 */
export function generateWhatsappMessageUrl(whatsappUrl: string, message: string): string {
  const url = new URL(whatsappUrl);
  url.searchParams.set('text', message);
  url.search = url.searchParams.toString().replaceAll('+', '%20');

  return url.toString();
}
