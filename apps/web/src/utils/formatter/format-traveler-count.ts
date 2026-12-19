/**
 * @param travelerCount - The adults and children of one group, e.g. `{ adultCount: 2, childCount: 1 }`.
 * @returns The adults, then the children when the group has any, e.g. `'2 adults, 1 child'`.
 *
 * @example
 * formatTravelerCount({ adultCount: 2, childCount: 1 }); // → '2 adults, 1 child'
 * formatTravelerCount({ adultCount: 4, childCount: 0 }); // → '4 adults'
 * formatTravelerCount({ adultCount: 1, childCount: 2 }); // → '1 adult, 2 children'
 */
export function formatTravelerCount(travelerCount: {
  adultCount: number;
  childCount: number;
}): string {
  const { adultCount, childCount } = travelerCount;
  const adultLabel = adultCount === 1 ? '1 adult' : `${adultCount} adults`;
  if (childCount === 0) return adultLabel;

  const childLabel = childCount === 1 ? '1 child' : `${childCount} children`;
  return `${adultLabel}, ${childLabel}`;
}
