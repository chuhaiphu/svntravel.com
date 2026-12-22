import { describe, expect, it } from '@jest/globals';

import { calculateTourCount } from './calculate-tour-count.js';

const linkList = [
  { id: 'north', parentId: null },
  { id: 'sa-pa', parentId: 'north' },
  { id: 'sa-pa-trekking', parentId: 'sa-pa' },
  { id: 'south', parentId: null },
];

const buildTourLinkList = (tourCategoryId: string, tourIdList: string[]) =>
  tourIdList.map((tourId) => ({ tourCategoryId, tourId }));

describe('calculateTourCount', () => {
  it('adds the tours of a sub-category, and counts a tour in both once', () => {
    const tourLinkList = [
      ...buildTourLinkList('north', ['tour-1', 'tour-2', 'tour-3', 'tour-4', 'tour-5']),
      ...buildTourLinkList('sa-pa', ['tour-5', 'tour-6', 'tour-7', 'tour-8']),
    ];

    expect(calculateTourCount(linkList, tourLinkList, 'north')).toBe(8);
    expect(calculateTourCount(linkList, tourLinkList, 'sa-pa')).toBe(4);
  });

  it('reaches every level below the category', () => {
    const tourLinkList = buildTourLinkList('sa-pa-trekking', ['tour-1']);

    expect(calculateTourCount(linkList, tourLinkList, 'north')).toBe(1);
  });

  it('leaves out the tours of the parent and of other branches', () => {
    const tourLinkList = [
      ...buildTourLinkList('north', ['tour-1']),
      ...buildTourLinkList('south', ['tour-2']),
    ];

    expect(calculateTourCount(linkList, tourLinkList, 'sa-pa')).toBe(0);
  });
});
