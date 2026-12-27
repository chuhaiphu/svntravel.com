/**
 * @param hotelStarRating - A hotel rating from 1 to 5, e.g. `3`.
 * @returns The rating with its unit, e.g. `'3 stars'`.
 *
 * @example
 * formatHotelStarRating(1); // Returns '1 star'
 * formatHotelStarRating(3); // Returns '3 stars'
 */
export function formatHotelStarRating(hotelStarRating: number): string {
  return hotelStarRating === 1 ? '1 star' : `${hotelStarRating} stars`;
}
