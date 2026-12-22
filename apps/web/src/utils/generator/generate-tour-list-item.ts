import type { TourPublicResponse } from '@svntravel/contract';

import type { TourListItem } from '@/interfaces/tour-interfaces';

/**
 * @param tour - A tour of the public API,
 *   with its content, gallery, provinces and categories.
 * @returns Only the fields a tour card shows or links with,
 *   so the browser does not download the content of every listed tour.
 *
 * @example
 * generateTourListItem(tour);
 * // Returns {
 * //   id: 'sa-pa-trekking-uuid',
 * //   title: 'Sa Pa trekking',
 * //   slug: 'sa-pa-trekking',
 * //   mainImageUrl: 'https://cms-media.svntravel.com/media/sa-pa.jpg',
 * //   views: 125,
 * //   adultPrice: 3500000,
 * //   discountPrice: 2784000,
 * // }
 */
export function generateTourListItem(tour: TourPublicResponse): TourListItem {
  return {
    id: tour.id,
    title: tour.title,
    slug: tour.slug,
    mainImageUrl: tour.mainImageUrl,
    views: tour.views,
    adultPrice: tour.adultPrice,
    discountPrice: tour.discountPrice,
  };
}
