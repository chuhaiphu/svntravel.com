import { describe, expect, it } from '@jest/globals';
import type { RichTextDocument } from '@svntravel/contract';

import { formatRichTextExcerpt } from './format-rich-text-excerpt';

const DOCUMENT: RichTextDocument = {
  type: 'doc',
  content: [
    {
      type: 'heading',
      attrs: { textAlign: null, level: 2 },
      content: [{ type: 'text', text: 'Thông tin liên hệ' }],
    },
    {
      type: 'paragraph',
      attrs: { textAlign: null },
      content: [
        { type: 'text', text: 'Hotline & Zalo:', marks: [{ type: 'bold' }] },
        { type: 'text', text: ' 0900000000' },
        { type: 'hardBreak' },
        { type: 'text', text: 'TPHCM' },
      ],
    },
    { type: 'horizontalRule' },
    {
      type: 'image',
      attrs: {
        src: 'https://cms-media.svntravel.com/media/ha-long-bay.jpg',
        alt: 'Vịnh Hạ Long',
        title: null,
        width: 480,
        height: 320,
        align: 'center',
        caption: null,
      },
    },
    {
      type: 'bulletList',
      content: [
        {
          type: 'listItem',
          content: [
            {
              type: 'paragraph',
              attrs: { textAlign: null },
              content: [{ type: 'text', text: 'Hà Giang' }],
            },
          ],
        },
        {
          type: 'listItem',
          content: [
            {
              type: 'paragraph',
              attrs: { textAlign: null },
              content: [{ type: 'text', text: 'Sa Pa' }],
            },
          ],
        },
      ],
    },
    {
      type: 'blockquote',
      content: [
        {
          type: 'paragraph',
          attrs: { textAlign: null },
          content: [{ type: 'text', text: 'Hẹn gặp' }],
        },
      ],
    },
  ],
};

describe('formatRichTextExcerpt', () => {
  it('joins the text blocks with one space, keeps marked text together and skips images', () => {
    expect(formatRichTextExcerpt(DOCUMENT, 160)).toBe(
      'Thông tin liên hệ Hotline & Zalo: 0900000000 TPHCM Hà Giang Sa Pa Hẹn gặp',
    );
  });

  it('cuts the text at the maximum length', () => {
    expect(formatRichTextExcerpt(DOCUMENT, 17)).toBe('Thông tin liên hệ');
  });

  it('answers an empty string for no document', () => {
    expect(formatRichTextExcerpt(null, 160)).toBe('');
  });
});
