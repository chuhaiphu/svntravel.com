import { describe, expect, it } from '@jest/globals';
import { BLOCK_POSITION, MEDIA_TYPE, type RichTextDocument } from '@svntravel/contract';

import { MediaNotFoundException } from '#src/_common/exceptions/media.exception.js';
import type { StorageService } from '#src/storage/storage.service.js';

import { toAdditionalMedia, toMediaKeyField, toMediaResponse } from './media.mapper.js';
import type { MediaPayload } from './repositories/media.payload.js';

const PUBLIC_BASE_URL = 'https://cms-media.svntravel.com';

const storageService = {
  getKeyFromPublicUrl: (publicUrl: string) =>
    publicUrl.startsWith(`${PUBLIC_BASE_URL}/`)
      ? publicUrl.slice(PUBLIC_BASE_URL.length + 1)
      : null,
} as unknown as StorageService;

const toUrl = (key: string) => `${PUBLIC_BASE_URL}/${key}`;

const buildDocument = (src: string): RichTextDocument => ({
  type: 'doc',
  content: [
    {
      type: 'image',
      attrs: {
        src,
        alt: null,
        title: null,
        width: null,
        height: null,
        align: 'center',
        caption: null,
      },
    },
  ],
});

describe('toMediaKeyField', () => {
  it('turns every url into its key, the content images too', () => {
    const mediaKeyField = toMediaKeyField(
      {
        mainImageUrl: toUrl('a.png'),
        additionalMedia: {
          video: {
            url: 'https://youtu.be/abc',
            thumbnailUrl: toUrl('b.png'),
            position: BLOCK_POSITION.BOTTOM,
          },
          gallery: {
            imageUrls: [toUrl('c.png'), toUrl('a.png')],
            position: BLOCK_POSITION.TOP,
          },
        },
        content: buildDocument(toUrl('d.png')),
      },
      storageService,
    );

    expect(mediaKeyField).toEqual({
      mainImageKey: 'a.png',
      additionalMedia: {
        video: {
          url: 'https://youtu.be/abc',
          thumbnailKey: 'b.png',
          position: BLOCK_POSITION.BOTTOM,
        },
        gallery: { imageKeys: ['c.png', 'a.png'], position: BLOCK_POSITION.TOP },
      },
      content: buildDocument('d.png'),
    });
  });

  it('keeps an absent block absent and leaves out a missing thumbnail', () => {
    const mediaKeyField = toMediaKeyField(
      {
        additionalMedia: {
          video: { url: 'https://youtu.be/abc', position: BLOCK_POSITION.TOP },
        },
      },
      storageService,
    );

    expect(mediaKeyField).toStrictEqual({
      additionalMedia: { video: { url: 'https://youtu.be/abc', position: BLOCK_POSITION.TOP } },
    });
  });

  it('keeps an absent field absent and a null field null', () => {
    expect(toMediaKeyField({ mainImageUrl: null, content: null }, storageService)).toEqual({
      mainImageKey: null,
      content: null,
    });
  });

  it('refuses a url on another host', () => {
    expect(() =>
      toMediaKeyField({ mainImageUrl: 'https://example.com/a.png' }, storageService),
    ).toThrow(MediaNotFoundException);
  });

  it('refuses a gallery url on another host', () => {
    const additionalMedia = {
      gallery: { imageUrls: ['https://example.com/c.png'], position: BLOCK_POSITION.TOP },
    };

    expect(() => toMediaKeyField({ additionalMedia }, storageService)).toThrow(
      MediaNotFoundException,
    );
  });
});

describe('toMediaResponse', () => {
  const urlStorageService = {
    getPublicUrl: (key: string) => toUrl(key),
  } as unknown as StorageService;

  const media: MediaPayload = {
    id: 'media-1',
    name: 'avatar.jpg',
    title: null,
    description: null,
    key: 'avatar.jpg',
    type: MEDIA_TYPE.IMAGE,
    mimeType: 'image/jpeg',
    size: null,
    uploadedBy: { id: 'uploader', email: 'uploader@svntravel.com', fullName: 'Uploader' },
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  };

  it('shows the uploader and the public url, without the storage key', () => {
    const mediaResponse = toMediaResponse(media, urlStorageService);

    expect(mediaResponse.uploadedBy).toEqual({
      id: 'uploader',
      email: 'uploader@svntravel.com',
      fullName: 'Uploader',
    });
    expect(mediaResponse.url).toBe(toUrl('avatar.jpg'));
    expect(mediaResponse).not.toHaveProperty('key');
  });
});

describe('toAdditionalMedia', () => {
  const urlStorageService = {
    getPublicUrl: (key: string) => toUrl(key),
  } as unknown as StorageService;

  it('turns every key into its public url', () => {
    const additionalMedia = toAdditionalMedia(
      {
        video: {
          url: 'https://youtu.be/abc',
          thumbnailKey: 'b.png',
          position: BLOCK_POSITION.BOTTOM,
        },
        gallery: { imageKeys: ['c.png', 'a.png'], position: BLOCK_POSITION.TOP },
      },
      urlStorageService,
    );

    expect(additionalMedia).toStrictEqual({
      video: {
        url: 'https://youtu.be/abc',
        thumbnailUrl: toUrl('b.png'),
        position: BLOCK_POSITION.BOTTOM,
      },
      gallery: { imageUrls: [toUrl('c.png'), toUrl('a.png')], position: BLOCK_POSITION.TOP },
    });
  });

  it('keeps an empty additional media empty', () => {
    expect(toAdditionalMedia({}, urlStorageService)).toStrictEqual({});
  });
});
