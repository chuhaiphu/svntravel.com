import { z } from 'zod';

import { ALIGN_LIST, HEADING_LEVEL_LIST } from '../../../constants/rich-text.constant.js';
import { removeBidiControlCharacters } from '../../utils/remove-bidi-control-characters.js';

export const richTextLinkHrefField = z
  .string()
  .overwrite(removeBidiControlCharacters)
  .pipe(
    z.union(
      [
        z.url({ protocol: z.regexes.httpProtocol, hostname: z.regexes.domain }),
        z.url({ protocol: /^(mailto|tel)$/ }),
        z.string().regex(/^\/(?![/\\])/),
      ],
      { error: 'Enter a link in the correct format' },
    ),
  );

const textAlignField = z.enum(ALIGN_LIST).nullable();

const imageSizeField = z.int().positive().nullable();

const markSchema = z.discriminatedUnion('type', [
  z.strictObject({ type: z.enum(['bold', 'italic', 'underline', 'strike', 'highlight']) }),
  z.strictObject({
    type: z.literal('link'),
    attrs: z.strictObject({ href: richTextLinkHrefField }),
  }),
]);

const inlineNodeSchema = z.discriminatedUnion('type', [
  z.strictObject({
    type: z.literal('text'),
    text: z.string().min(1),
    marks: z.array(markSchema).optional(),
  }),
  z.strictObject({
    type: z.literal('hardBreak'),
    marks: z.array(markSchema).optional(),
  }),
]);

const listItemNodeSchema = z.strictObject({
  type: z.literal('listItem'),
  get content(): z.ZodArray<typeof blockNodeSchema> {
    return z.array(blockNodeSchema).min(1);
  },
});

const blockquoteNodeSchema = z.strictObject({
  type: z.literal('blockquote'),
  get content(): z.ZodArray<typeof blockNodeSchema> {
    return z.array(blockNodeSchema).min(1);
  },
});

export const blockNodeSchema = z.discriminatedUnion('type', [
  z.strictObject({
    type: z.literal('paragraph'),
    attrs: z.strictObject({ textAlign: textAlignField }),
    content: z.array(inlineNodeSchema).optional(),
  }),
  z.strictObject({
    type: z.literal('heading'),
    attrs: z.strictObject({ textAlign: textAlignField, level: z.literal(HEADING_LEVEL_LIST) }),
    content: z.array(inlineNodeSchema).optional(),
  }),
  z.strictObject({
    type: z.literal('bulletList'),
    content: z.array(listItemNodeSchema).min(1),
  }),
  z.strictObject({
    type: z.literal('orderedList'),
    attrs: z.strictObject({
      start: z.int(),
      type: z.enum(['1', 'a', 'A', 'i', 'I']).nullable(),
    }),
    content: z.array(listItemNodeSchema).min(1),
  }),
  blockquoteNodeSchema,
  z.strictObject({ type: z.literal('horizontalRule') }),
  z.strictObject({
    type: z.literal('image'),
    attrs: z.strictObject({
      src: z.url({
        protocol: z.regexes.httpProtocol,
        error: 'Image address must start with http:// or https://',
      }),
      alt: z.string().nullable(),
      title: z.string().nullable(),
      width: imageSizeField,
      height: imageSizeField,
      align: z.enum(ALIGN_LIST),
      caption: z.string().trim().min(1).nullable(),
    }),
  }),
]);

export const richTextField = z.strictObject({
  type: z.literal('doc'),
  content: z.array(blockNodeSchema).min(1),
});
