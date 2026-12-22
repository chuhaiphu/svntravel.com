import { describe, expect, it } from '@jest/globals';
import {
  BLOCK_POSITION,
  PROVINCE,
  VISIBILITY,
  type TourPublicResponse,
} from '@svntravel/contract';

import { generateTourListItem } from './generate-tour-list-item';

const MAIN_IMAGE_URL = 'https://cms-media.svntravel.com/media/sa-pa.jpg';

const TOUR: TourPublicResponse = {
  id: 'sa-pa-trekking-uuid',
  title: 'Sa Pa trekking',
  slug: 'sa-pa-trekking',
  mainImageUrl: MAIN_IMAGE_URL,
  additionalMedia: { gallery: { imageUrls: [MAIN_IMAGE_URL], position: BLOCK_POSITION.TOP } },
  visibility: VISIBILITY.PUBLIC,
  views: 125,
  likes: 9,
  content: { type: 'doc', content: [{ type: 'paragraph', attrs: { textAlign: null } }] },
  provinces: [PROVINCE.LAO_CAI],
  durationDays: 2,
  adultPrice: 3_500_000,
  discountPrice: 2_784_000,
  childPrice: 1_750_000,
  homePosition: 1,
  categories: [{ id: 'trekking-uuid', title: 'Trekking', slug: 'trekking', position: 0 }],
  createdAt: '2026-12-01T00:00:00.000Z',
  updatedAt: '2026-12-02T00:00:00.000Z',
};

describe('generateTourListItem', () => {
  it('keeps only the fields of a tour card', () => {
    expect(generateTourListItem(TOUR)).toStrictEqual({
      id: 'sa-pa-trekking-uuid',
      title: 'Sa Pa trekking',
      slug: 'sa-pa-trekking',
      mainImageUrl: MAIN_IMAGE_URL,
      views: 125,
      adultPrice: 3_500_000,
      discountPrice: 2_784_000,
    });
  });
});
