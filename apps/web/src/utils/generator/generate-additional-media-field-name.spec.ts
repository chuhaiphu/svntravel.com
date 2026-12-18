import { describe, expect, it } from '@jest/globals';

import { generateAdditionalMediaFieldName } from './generate-additional-media-field-name';

describe('generateAdditionalMediaFieldName', () => {
  it.each([
    [['additionalMedia', 'video', 'url'], 'videoUrl'],
    [['additionalMedia', 'video', 'thumbnailUrl'], 'videoThumbnailUrl'],
    [['additionalMedia', 'video', 'position'], 'videoPosition'],
    [['additionalMedia', 'gallery', 'imageUrls'], 'additionalImageUrls'],
    [['additionalMedia', 'gallery', 'imageUrls', 2], 'additionalImageUrls'],
    [['additionalMedia', 'gallery', 'position'], 'additionalImagesPosition'],
  ])('shows an issue at %p in the field %p', (issuePath, fieldName) => {
    expect(generateAdditionalMediaFieldName(issuePath)).toBe(fieldName);
  });

  it.each([[['title']], [['additionalMedia', 'video']]])(
    'gives no field for an issue at %p',
    (issuePath) => {
      expect(generateAdditionalMediaFieldName(issuePath)).toBeNull();
    },
  );
});
