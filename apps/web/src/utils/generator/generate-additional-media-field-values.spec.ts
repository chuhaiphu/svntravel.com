import { describe, expect, it } from '@jest/globals';
import { BLOCK_POSITION } from '@svntravel/contract';

import { generateAdditionalMediaFieldValues } from './generate-additional-media-field-values';

const THUMBNAIL_URL = 'https://cms-media.svntravel.com/media/thumbnail.jpg';
const IMAGE_URL = 'https://cms-media.svntravel.com/media/image-1.jpg';

describe('generateAdditionalMediaFieldValues', () => {
  it('copies both blocks into the five fields', () => {
    const fieldValues = generateAdditionalMediaFieldValues({
      video: {
        url: 'https://youtu.be/abc',
        thumbnailUrl: THUMBNAIL_URL,
        position: BLOCK_POSITION.TOP,
      },
      gallery: { imageUrls: [IMAGE_URL], position: BLOCK_POSITION.BOTTOM },
    });

    expect(fieldValues).toEqual({
      videoUrl: 'https://youtu.be/abc',
      videoThumbnailUrl: THUMBNAIL_URL,
      videoPosition: BLOCK_POSITION.TOP,
      additionalImageUrls: [IMAGE_URL],
      additionalImagesPosition: BLOCK_POSITION.BOTTOM,
    });
  });

  it('gives the starting values for an empty document', () => {
    expect(generateAdditionalMediaFieldValues({})).toEqual({
      videoUrl: '',
      videoThumbnailUrl: null,
      videoPosition: BLOCK_POSITION.BOTTOM,
      additionalImageUrls: [],
      additionalImagesPosition: BLOCK_POSITION.TOP,
    });
  });
});
