const PRICE_FORMATTER = new Intl.NumberFormat('en-US');

/**
 * @param price - A whole amount in VND, e.g. `7980000`.
 * @returns The amount with a comma between every three digits, e.g. `'7,980,000'`.
 *
 * @example
 * formatPrice(7980000); // → '7,980,000'
 * formatPrice(0);       // → '0'
 */
export function formatPrice(price: number): string {
  return PRICE_FORMATTER.format(price);
}
