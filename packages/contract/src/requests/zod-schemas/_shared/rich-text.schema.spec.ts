import { describe, expect, it } from '@jest/globals';
import type { z } from 'zod';

import { richTextField, richTextLinkHrefField } from './rich-text.schema.js';

const PARAGRAPH = {
  type: 'paragraph',
  attrs: { textAlign: null },
  content: [{ type: 'text', text: 'Thuê xe máy đi Hà Giang' }],
};

const IMAGE = {
  type: 'image',
  attrs: {
    src: 'https://cms-media.svntravel.com/media/ha-long-bay.jpg',
    alt: 'Vịnh Hạ Long',
    title: null,
    width: 480,
    height: 320,
    align: 'right',
    caption: null,
  },
};

const firstIssueMessage = (result: z.ZodSafeParseResult<unknown>) =>
  result.success ? undefined : result.error.issues[0].message;

const parseBlock = (block: unknown) =>
  richTextField.safeParse({ type: 'doc', content: [block] }).success;

const generateLinkedParagraph = (linkAttrs: unknown) => ({
  type: 'paragraph',
  attrs: { textAlign: null },
  content: [{ type: 'text', text: 'Đặt lịch', marks: [{ type: 'link', attrs: linkAttrs }] }],
});

describe('richTextField', () => {
  it('accepts every node and mark the editor writes', () => {
    const document = {
      type: 'doc',
      content: [
        {
          type: 'heading',
          attrs: { textAlign: 'center', level: 1 },
          content: [{ type: 'text', text: 'Svntravel' }],
        },
        {
          type: 'heading',
          attrs: { textAlign: null, level: 3 },
          content: [{ type: 'text', text: 'Dịch vụ' }],
        },
        {
          type: 'paragraph',
          attrs: { textAlign: 'right' },
          content: [
            {
              type: 'text',
              text: 'Đặt lịch',
              marks: [
                { type: 'bold' },
                { type: 'italic' },
                { type: 'underline' },
                { type: 'strike' },
                { type: 'highlight' },
              ],
            },
            { type: 'hardBreak' },
            {
              type: 'text',
              text: 'tại đây',
              marks: [{ type: 'link', attrs: { href: '/lien-he' } }],
            },
          ],
        },
        { type: 'paragraph', attrs: { textAlign: null } },
        {
          type: 'bulletList',
          content: [
            {
              type: 'listItem',
              content: [
                PARAGRAPH,
                {
                  type: 'orderedList',
                  attrs: { start: 3, type: 'i' },
                  content: [{ type: 'listItem', content: [PARAGRAPH] }],
                },
              ],
            },
          ],
        },
        { type: 'blockquote', content: [PARAGRAPH] },
        { type: 'horizontalRule' },
        IMAGE,
        {
          ...IMAGE,
          attrs: {
            ...IMAGE.attrs,
            alt: '',
            width: null,
            height: null,
            align: 'center',
            caption: 'Hoàng hôn trên vịnh',
          },
        },
      ],
    };

    expect(richTextField.safeParse(document).success).toBe(true);
  });

  it('refuses a document with no block', () => {
    expect(richTextField.safeParse({ type: 'doc', content: [] }).success).toBe(false);
  });

  it.each([
    ['an image without every attribute', { type: 'image', attrs: { src: IMAGE.attrs.src } }],
    [
      'an image with a relative src',
      { ...IMAGE, attrs: { ...IMAGE.attrs, src: '/media/ha-long-bay.jpg' } },
    ],
    [
      'an image with a javascript src',
      { ...IMAGE, attrs: { ...IMAGE.attrs, src: 'javascript:alert(1)' } },
    ],
    [
      'an image with a data src',
      { ...IMAGE, attrs: { ...IMAGE.attrs, src: 'data:image/png;base64,iVBORw0KGgo=' } },
    ],
    ['an image with a negative width', { ...IMAGE, attrs: { ...IMAGE.attrs, width: -480 } }],
    ['a justified image', { ...IMAGE, attrs: { ...IMAGE.attrs, align: 'justify' } }],
    [
      'an image without a caption',
      {
        type: 'image',
        attrs: {
          src: IMAGE.attrs.src,
          alt: null,
          title: null,
          width: null,
          height: null,
          align: 'center',
        },
      },
    ],
    ['an image with an empty caption', { ...IMAGE, attrs: { ...IMAGE.attrs, caption: '' } }],
    ['an image with a blank caption', { ...IMAGE, attrs: { ...IMAGE.attrs, caption: '   ' } }],
    [
      'a code block',
      { type: 'codeBlock', attrs: { language: null }, content: PARAGRAPH.content },
    ],
    ['a heading of level 4', { type: 'heading', attrs: { textAlign: null, level: 4 } }],
    ['a justified paragraph', { type: 'paragraph', attrs: { textAlign: 'justify' } }],
    ['a paragraph without attrs', { type: 'paragraph', content: PARAGRAPH.content }],
    ['an unknown attribute', { type: 'paragraph', attrs: { textAlign: null, indent: 1 } }],
    ['an empty text node', { ...PARAGRAPH, content: [{ type: 'text', text: '' }] }],
    ['an empty list', { type: 'bulletList', content: [] }],
    [
      'a code mark',
      { ...PARAGRAPH, content: [{ type: 'text', text: 'npm', marks: [{ type: 'code' }] }] },
    ],
    ['a link carrying target', generateLinkedParagraph({ href: '/lien-he', target: '_blank' })],
    ['a javascript link', generateLinkedParagraph({ href: 'javascript:alert(1)' })],
  ])('refuses %s', (_label, block) => {
    expect(parseBlock(block)).toBe(false);
  });

  it('accepts an image on the local host the dev media library serves from', () => {
    expect(
      parseBlock({
        ...IMAGE,
        attrs: { ...IMAGE.attrs, src: 'http://localhost:8000/media/b89b5d21d8bc6154.jpg' },
      }),
    ).toBe(true);
  });

  it('names a bad image source', () => {
    const result = richTextField.safeParse({
      type: 'doc',
      content: [{ ...IMAGE, attrs: { ...IMAGE.attrs, src: '/media/ha-long-bay.jpg' } }],
    });

    expect(firstIssueMessage(result)).toBe('Image address must start with http:// or https://');
  });
});

describe('richTextLinkHrefField', () => {
  it.each([
    'https://svntravel.com/blogs/kinh-nghiem-du-lich-ha-giang',
    'http://m.me/1926675050924056',
    'mailto:contact@svntravel.com',
    'tel:0900000000',
    '/lien-he',
    '/',
  ])('accepts %s', (href) => {
    expect(richTextLinkHrefField.safeParse(href).success).toBe(true);
  });

  it.each([
    'javascript:alert(1)',
    'Svntravel.com',
    '#muc-luc',
    '//evil.example',
    '/\\evil.example',
    'http:svntravel.com',
    'ftp://svntravel.com/bang-gia.pdf',
    'https://localhost',
  ])('refuses %s', (href) => {
    expect(richTextLinkHrefField.safeParse(href).success).toBe(false);
  });

  it('removes the bidi control characters of a copied phone number', () => {
    const result = richTextLinkHrefField.safeParse('https://wa.me/\u202a84912345678\u202c');

    expect(result.data).toBe('https://wa.me/84912345678');
  });

  it('names the refusal', () => {
    expect(firstIssueMessage(richTextLinkHrefField.safeParse('#muc-luc'))).toBe(
      'Enter a link in the correct format',
    );
  });
});
