import { describe, expect, it } from '@jest/globals';
import { BLOCK_POSITION, type RichTextDocument } from '@svntravel/contract';

import { generateMediaKeyList } from './generate-media-key-list.js';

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

describe('generateMediaKeyList', () => {
  it('lists every key once, the content images too', () => {
    expect(
      generateMediaKeyList({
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
      }),
    ).toEqual(['a.png', 'b.png', 'c.png', 'd.png']);
  });

  it('lists nothing for an empty additional media', () => {
    expect(generateMediaKeyList({ additionalMedia: {} })).toEqual([]);
  });

  it('lists nothing for a field without images', () => {
    expect(generateMediaKeyList({ mainImageKey: null, content: null })).toEqual([]);
  });
});
