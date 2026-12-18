import { describe, expect, it } from '@jest/globals';
import { BLOCK_POSITION } from '@svntravel/contract';

import {
  generateAdditionalMedia,
  type AdditionalMediaFieldValues,
} from './generate-additional-media';

const THUMBNAIL_URL = 'https://cms-media.svntravel.com/media/thumbnail.jpg';
const IMAGE_URL = 'https://cms-media.svntravel.com/media/image-1.jpg';

const EMPTY_FIELD_VALUES: AdditionalMediaFieldValues = {
  videoUrl: '',
  videoThumbnailUrl: null,
  videoPosition: BLOCK_POSITION.BOTTOM,
  additionalImageUrls: [],
  additionalImagesPosition: BLOCK_POSITION.TOP,
};

describe('generateAdditionalMedia', () => {
  it('builds both blocks', () => {
    const additionalMedia = generateAdditionalMedia({
      videoUrl: 'https://youtu.be/abc',
      videoThumbnailUrl: THUMBNAIL_URL,
      videoPosition: BLOCK_POSITION.TOP,
      additionalImageUrls: [IMAGE_URL],
      additionalImagesPosition: BLOCK_POSITION.BOTTOM,
    });

    expect(additionalMedia).toStrictEqual({
      video: {
        url: 'https://youtu.be/abc',
        thumbnailUrl: THUMBNAIL_URL,
        position: BLOCK_POSITION.TOP,
      },
      gallery: { imageUrls: [IMAGE_URL], position: BLOCK_POSITION.BOTTOM },
    });
  });

  it('trims the video link', () => {
    const additionalMedia = generateAdditionalMedia({
      ...EMPTY_FIELD_VALUES,
      videoUrl: '  https://youtu.be/abc  ',
      videoThumbnailUrl: THUMBNAIL_URL,
    });

    expect(additionalMedia).toStrictEqual({
      video: {
        url: 'https://youtu.be/abc',
        thumbnailUrl: THUMBNAIL_URL,
        position: BLOCK_POSITION.BOTTOM,
      },
    });
  });

  it('leaves out a thumbnail that is not chosen', () => {
    const additionalMedia = generateAdditionalMedia({
      ...EMPTY_FIELD_VALUES,
      videoUrl: 'https://youtu.be/abc',
    });

    expect(additionalMedia).toStrictEqual({
      video: { url: 'https://youtu.be/abc', position: BLOCK_POSITION.BOTTOM },
    });
  });

  it('leaves out the video block for a blank link, even with a thumbnail', () => {
    const additionalMedia = generateAdditionalMedia({
      ...EMPTY_FIELD_VALUES,
      videoUrl: '   ',
      videoThumbnailUrl: THUMBNAIL_URL,
      additionalImageUrls: [IMAGE_URL],
    });

    expect(additionalMedia).toStrictEqual({
      gallery: { imageUrls: [IMAGE_URL], position: BLOCK_POSITION.TOP },
    });
  });

  it('leaves out the gallery block when no image is chosen', () => {
    const additionalMedia = generateAdditionalMedia({
      ...EMPTY_FIELD_VALUES,
      videoUrl: 'https://youtu.be/abc',
      additionalImagesPosition: BLOCK_POSITION.BOTTOM,
    });

    expect(additionalMedia).toStrictEqual({
      video: { url: 'https://youtu.be/abc', position: BLOCK_POSITION.BOTTOM },
    });
  });

  it('returns an empty document when every field is empty', () => {
    expect(generateAdditionalMedia(EMPTY_FIELD_VALUES)).toStrictEqual({});
  });
});
