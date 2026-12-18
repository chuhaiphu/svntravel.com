import { describe, expect, it } from '@jest/globals';
import type { RichTextDocument } from '@svntravel/contract';

import { generateRichTextImageSourceList } from './generate-rich-text-image-source-list.js';

const buildImage = (src: string) => ({
  type: 'image' as const,
  attrs: {
    src,
    alt: null,
    title: null,
    width: null,
    height: null,
    align: 'center' as const,
    caption: null,
  },
});

const buildParagraph = (text: string) => ({
  type: 'paragraph' as const,
  attrs: { textAlign: null },
  content: [{ type: 'text' as const, text }],
});

describe('generateRichTextImageSourceList', () => {
  it('reads images at the root, inside nested lists and inside a quote, in order', () => {
    const document: RichTextDocument = {
      type: 'doc',
      content: [
        buildImage('a.png'),
        {
          type: 'bulletList',
          content: [
            {
              type: 'listItem',
              content: [
                buildParagraph('item'),
                {
                  type: 'orderedList',
                  attrs: { start: 1, type: null },
                  content: [{ type: 'listItem', content: [buildImage('b.png')] }],
                },
              ],
            },
          ],
        },
        { type: 'blockquote', content: [buildImage('c.png')] },
      ],
    };

    expect(generateRichTextImageSourceList(document)).toEqual(['a.png', 'b.png', 'c.png']);
  });

  it('answers nothing for a document without images', () => {
    const document: RichTextDocument = { type: 'doc', content: [buildParagraph('a.png')] };

    expect(generateRichTextImageSourceList(document)).toEqual([]);
  });
});
