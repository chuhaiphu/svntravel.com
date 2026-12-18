import { describe, expect, it } from '@jest/globals';
import type { RichTextDocument } from '@svntravel/contract';

import { generateRichTextWithImageSource } from './generate-rich-text-with-image-source.js';

const buildImage = (src: string) => ({
  type: 'image' as const,
  attrs: {
    src,
    alt: 'alt',
    title: null,
    width: 320,
    height: null,
    align: 'left' as const,
    caption: null,
  },
});

const buildParagraph = (text: string) => ({
  type: 'paragraph' as const,
  attrs: { textAlign: null },
  content: [{ type: 'text' as const, text }],
});

const toUpperSource = (source: string) => source.toUpperCase();

describe('generateRichTextWithImageSource', () => {
  it('maps the source of every image and keeps every other attribute', () => {
    const document: RichTextDocument = {
      type: 'doc',
      content: [
        buildParagraph('a.png'),
        buildImage('a.png'),
        {
          type: 'bulletList',
          content: [{ type: 'listItem', content: [buildImage('b.png')] }],
        },
        { type: 'blockquote', content: [buildImage('c.png')] },
      ],
    };

    expect(generateRichTextWithImageSource(document, toUpperSource)).toEqual({
      type: 'doc',
      content: [
        buildParagraph('a.png'),
        buildImage('A.PNG'),
        {
          type: 'bulletList',
          content: [{ type: 'listItem', content: [buildImage('B.PNG')] }],
        },
        { type: 'blockquote', content: [buildImage('C.PNG')] },
      ],
    });
  });

  it('leaves the input document untouched', () => {
    const document: RichTextDocument = { type: 'doc', content: [buildImage('a.png')] };
    const snapshot = structuredClone(document);

    generateRichTextWithImageSource(document, toUpperSource);

    expect(document).toEqual(snapshot);
  });

  it('returns an equal document when there is no image', () => {
    const document: RichTextDocument = { type: 'doc', content: [buildParagraph('text')] };

    expect(generateRichTextWithImageSource(document, toUpperSource)).toEqual(document);
  });
});
