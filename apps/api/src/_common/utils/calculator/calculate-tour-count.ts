import type { TreeLink } from '../generator/generate-ancestor-id-list.js';
import { generateDescendantIdList } from '../generator/generate-descendant-id-list.js';

export interface TourCategoryTourLink {
  tourCategoryId: string;
  tourId: string;
}

/**
 * @param linkList - Every tour category with its parent, e.g.
 *   `[{ id: 'north', parentId: null }, { id: 'sa-pa', parentId: 'north' }]`.
 * @param tourLinkList - Every pair of a tour category and a tour in it, e.g.
 *   `[{ tourCategoryId: 'north', tourId: 'ha-giang-loop' }, { tourCategoryId: 'sa-pa', tourId: 'fansipan-trek' }]`.
 * @param tourCategoryId - The tour category to count for, e.g. `'north'`.
 * @returns How many tours the category and all of its descendants hold, e.g. `2`.
 *   A tour in several of these categories counts once.
 *
 * @example
 * // North holds 5 tours and its sub-category Sa Pa holds 4 tours, and 1 tour is in both.
 * calculateTourCount(linkList, tourLinkList, 'north');
 * // Returns 8, which is 5 + 4 - 1
 */
export const calculateTourCount = (
  linkList: TreeLink[],
  tourLinkList: TourCategoryTourLink[],
  tourCategoryId: string,
): number => {
  const descendantIdList = generateDescendantIdList(linkList, tourCategoryId);
  const tourCategoryIdSet = new Set([tourCategoryId, ...descendantIdList]);
  const countedTourLinkList = tourLinkList.filter((tourLink) =>
    tourCategoryIdSet.has(tourLink.tourCategoryId),
  );
  const tourIdSet = new Set(countedTourLinkList.map((tourLink) => tourLink.tourId));

  return tourIdSet.size;
};
