import { z } from 'zod';

import { additionalMediaField } from './_shared/additional-media.schema.js';
import {
  generateSortParam,
  paginationParamSchema,
  searchParamSchema,
} from './_shared/collection-param.schema.js';
import { richTextField } from './_shared/rich-text.schema.js';
import { hasResolvableSlug, slugField } from './_shared/slug.schema.js';
import { PAGE_TYPE, RESERVED_PAGE_SLUG_SET } from '../../constants/page.constant.js';
import { VISIBILITY } from '../../constants/visibility.constant.js';

const isUnreservedPageSlug = (slug: string): boolean => !RESERVED_PAGE_SLUG_SET.has(slug);

const pageFields = z.strictObject({
  title: z.string().trim().min(1, { error: 'Enter a title' }),
  slug: slugField
    .refine(isUnreservedPageSlug, { error: 'URL is already used by a system page' })
    .optional(),
  type: z.enum(PAGE_TYPE).optional(),
  content: richTextField.nullish(),
  visibility: z.enum(VISIBILITY).optional(),
  mainImageUrl: z.url().nullish(),
  additionalMedia: additionalMediaField.optional(),
});

// A new page takes these three fields from the defaults of their database columns,
// and updatePageSchema changes them later.
export const createPageSchema = pageFields
  .omit({ type: true, visibility: true, additionalMedia: true })
  .refine(hasResolvableSlug, {
    error: 'Title cannot form a URL – enter a URL',
    path: ['title'],
  });

export const updatePageSchema = pageFields.partial().extend({
  authorUserId: z.string().min(1).optional(),
});

export const pageFilterSchema = z.strictObject({
  ...paginationParamSchema,
  ...searchParamSchema,
  ...generateSortParam(['title', 'updatedAt']),
  type: z.enum(PAGE_TYPE).optional(),
  authorUserId: z.string().min(1).optional(),
  visibility: z.enum(VISIBILITY).optional(),
});

export const publicPageFilterSchema = z.strictObject({
  ...paginationParamSchema,
  ...searchParamSchema,
});
