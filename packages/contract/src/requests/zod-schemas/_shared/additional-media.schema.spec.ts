import { describe, expect, it } from '@jest/globals';
import type { z } from 'zod';

import { additionalMediaField } from './additional-media.schema.js';
import { ADDITIONAL_IMAGE_COUNT_MAX } from '../../../constants/additional-media.constant.js';
import { BLOCK_POSITION } from '../../../constants/block-position.constant.js';

const IMAGE_URL_LIST = Array.from(
  { length: ADDITIONAL_IMAGE_COUNT_MAX + 1 },
  (_, index) => `https://cms-media.svntravel.com/media/image-${index}.jpg`,
);

const firstIssueMessage = (result: z.ZodSafeParseResult<unknown>) =>
  result.success ? undefined : result.error.issues[0].message;

const firstIssuePath = (result: z.ZodSafeParseResult<unknown>) =>
  result.success ? [] : result.error.issues[0].path;

const firstIssueCode = (result: z.ZodSafeParseResult<unknown>) =>
  result.success ? undefined : result.error.issues[0].code;

describe('additionalMediaField', () => {
  it.each([
    ['an empty document', {}],
    [
      'a youtube.com link',
      {
        video: { url: 'https://www.youtube.com/watch?v=abc', position: BLOCK_POSITION.BOTTOM },
      },
    ],
    [
      'a youtu.be link with a thumbnail',
      {
        video: {
          url: 'https://youtu.be/abc',
          thumbnailUrl: 'https://cms-media.svntravel.com/media/thumbnail.jpg',
          position: BLOCK_POSITION.TOP,
        },
      },
    ],
    [
      'a vimeo.com link',
      { video: { url: 'https://vimeo.com/123', position: BLOCK_POSITION.BOTTOM } },
    ],
    [
      `a gallery of ${ADDITIONAL_IMAGE_COUNT_MAX} images`,
      { gallery: { imageUrls: IMAGE_URL_LIST.slice(1), position: BLOCK_POSITION.TOP } },
    ],
  ])('accepts %s', (_case, additionalMedia) => {
    expect(additionalMediaField.safeParse(additionalMedia).success).toBe(true);
  });

  it.each([
    ['an http link', 'http://youtu.be/abc'],
    ['an m.youtube.com link', 'https://m.youtube.com/watch?v=abc'],
    ['a TikTok link', 'https://www.tiktok.com/@svntravel/video/1'],
  ])('refuses %s', (_case, url) => {
    const result = additionalMediaField.safeParse({
      video: { url, position: BLOCK_POSITION.BOTTOM },
    });

    expect(firstIssuePath(result)).toEqual(['video', 'url']);
    expect(firstIssueMessage(result)).toBe(
      'Enter a YouTube or Vimeo link that starts with https://',
    );
  });

  it('removes the bidi control characters of a copied link', () => {
    const result = additionalMediaField.safeParse({
      video: { url: '\u2068https://youtu.be/abc\u2069', position: BLOCK_POSITION.BOTTOM },
    });

    expect(result.data?.video?.url).toBe('https://youtu.be/abc');
  });

  it('refuses an empty gallery', () => {
    const result = additionalMediaField.safeParse({
      gallery: { imageUrls: [], position: BLOCK_POSITION.TOP },
    });

    expect(firstIssuePath(result)).toEqual(['gallery', 'imageUrls']);
    expect(firstIssueMessage(result)).toBe('Select at least one image');
  });

  it('refuses one image more than the maximum', () => {
    const result = additionalMediaField.safeParse({
      gallery: { imageUrls: IMAGE_URL_LIST, position: BLOCK_POSITION.TOP },
    });

    expect(firstIssuePath(result)).toEqual(['gallery', 'imageUrls']);
    expect(firstIssueMessage(result)).toBe(
      `You can only add up to ${ADDITIONAL_IMAGE_COUNT_MAX} images`,
    );
  });

  it('asks for the position of a block', () => {
    const result = additionalMediaField.safeParse({ video: { url: 'https://youtu.be/abc' } });

    expect(firstIssuePath(result)).toEqual(['video', 'position']);
  });

  it('refuses a null block', () => {
    expect(firstIssuePath(additionalMediaField.safeParse({ video: null }))).toEqual(['video']);
  });

  it.each([
    [
      'inside a block',
      {
        video: { url: 'https://youtu.be/abc', position: BLOCK_POSITION.BOTTOM, autoplay: true },
      },
    ],
    ['at the top level', { audio: {} }],
  ])('refuses an unknown property %s', (_case, additionalMedia) => {
    expect(firstIssueCode(additionalMediaField.safeParse(additionalMedia))).toBe(
      'unrecognized_keys',
    );
  });
});
