import {
  TOUR_CATEGORY_HOME_POSITION_MAX,
  type TourCategoryResponse,
} from '@svntravel/contract';

type PinnedTourCategory = TourCategoryResponse & { homePosition: number };

/**
 * @param tourCategoryList - Every tour category of the website, e.g.
 *   Sa Pa with home position 2, Ha Giang without one and Mekong Delta with home position 1.
 * @returns The categories pinned to the home page, at most 8, ordered by home position, e.g.
 *   Mekong Delta and Sa Pa.
 *   Of two categories with the same position, the one updated last comes first.
 *
 * @example
 * generatePinnedTourCategoryList([
 *   { title: 'Sa Pa', homePosition: 2, … },
 *   { title: 'Ha Giang', homePosition: null, … },
 *   { title: 'Mekong Delta', homePosition: 1, … },
 * ]);
 * // Returns [
 * //   { title: 'Mekong Delta', homePosition: 1, … },
 * //   { title: 'Sa Pa', homePosition: 2, … },
 * // ]
 */
export function generatePinnedTourCategoryList(
  tourCategoryList: TourCategoryResponse[],
): TourCategoryResponse[] {
  const pinnedTourCategoryList = tourCategoryList.filter(
    (tourCategory): tourCategory is PinnedTourCategory => tourCategory.homePosition !== null,
  );

  pinnedTourCategoryList.sort((first, second) => {
    if (first.homePosition !== second.homePosition) {
      return first.homePosition - second.homePosition;
    }
    return Date.parse(second.updatedAt) - Date.parse(first.updatedAt);
  });

  return pinnedTourCategoryList.slice(0, TOUR_CATEGORY_HOME_POSITION_MAX);
}
