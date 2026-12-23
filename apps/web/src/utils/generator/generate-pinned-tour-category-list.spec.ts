import { describe, expect, it } from '@jest/globals';
import {
  TOUR_CATEGORY_HOME_POSITION_MAX,
  type TourCategoryResponse,
} from '@svntravel/contract';

import { generatePinnedTourCategoryList } from './generate-pinned-tour-category-list';

function generateTourCategory(
  title: string,
  homePosition: number | null,
  updatedAt = '2026-12-01T00:00:00.000Z',
): TourCategoryResponse {
  return {
    id: `${title}-uuid`,
    title,
    slug: title,
    position: 0,
    content: null,
    parentId: null,
    mainImageUrl: null,
    additionalMedia: {},
    homePosition,
    createdAt: '2026-12-01T00:00:00.000Z',
    updatedAt,
    meta: { tourCount: 0 },
  };
}

function generateTitleList(tourCategoryList: TourCategoryResponse[]): string[] {
  return generatePinnedTourCategoryList(tourCategoryList).map(({ title }) => title);
}

describe('generatePinnedTourCategoryList', () => {
  it('keeps the pinned categories in the order of their home position', () => {
    expect(
      generateTitleList([
        generateTourCategory('sa-pa', 2),
        generateTourCategory('ha-giang', null),
        generateTourCategory('mekong-delta', 1),
      ]),
    ).toEqual(['mekong-delta', 'sa-pa']);
  });

  it('puts the category updated last first when two share a position', () => {
    expect(
      generateTitleList([
        generateTourCategory('sa-pa', 1, '2026-12-01T00:00:00.000Z'),
        generateTourCategory('mekong-delta', 1, '2026-12-02T00:00:00.000Z'),
      ]),
    ).toEqual(['mekong-delta', 'sa-pa']);
  });

  it('returns no more categories than the home page has positions', () => {
    const tourCategoryList = Array.from({ length: TOUR_CATEGORY_HOME_POSITION_MAX + 1 }, () =>
      generateTourCategory('mekong-delta', 1),
    );

    expect(generatePinnedTourCategoryList(tourCategoryList)).toHaveLength(
      TOUR_CATEGORY_HOME_POSITION_MAX,
    );
  });

  it('leaves the given list as it is', () => {
    const tourCategoryList = [generateTourCategory('sa-pa', 2), generateTourCategory('hue', 1)];

    generatePinnedTourCategoryList(tourCategoryList);

    expect(tourCategoryList.map(({ title }) => title)).toEqual(['sa-pa', 'hue']);
  });
});
