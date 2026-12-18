import { z } from 'zod';

import { additionalMediaField } from './_shared/additional-media.schema.js';
import {
  generateSortParam,
  instantField,
  paginationParamSchema,
  refineCreatedAtRange,
  searchParamSchema,
} from './_shared/collection-param.schema.js';
import { richTextField } from './_shared/rich-text.schema.js';
import { hasResolvableSlug, slugField } from './_shared/slug.schema.js';
import { ARTICLE_CATEGORY_COUNT_MAX, ARTICLE_KIND } from '../../constants/article.constant.js';
import { NUMBER_MAX_VALUE } from '../../constants/number-max-value.constant.js';
import { PROVINCE, PROVINCE_COUNT_MAX } from '../../constants/province.constant.js';
import { VISIBILITY } from '../../constants/visibility.constant.js';

const articleCategoryFields = z.strictObject({
  title: z.string().trim().min(1, { error: 'Enter a title' }),
  slug: slugField.optional(),
  content: richTextField.nullish(),
  parentId: z.string().min(1).nullish(),
  position: z
    .int({ error: 'Enter a whole number' })
    .min(0, { error: 'Position cannot be negative' })
    .max(NUMBER_MAX_VALUE.intColumn, {
      error: `Position must be at most ${NUMBER_MAX_VALUE.intColumn}`,
    })
    .optional(),
  mainImageUrl: z.url().nullish(),
  additionalMedia: additionalMediaField.optional(),
});

// A new category takes this field from the default of its database column,
// and updateArticleCategorySchema changes it later.
export const createArticleCategorySchema = articleCategoryFields
  .omit({ additionalMedia: true })
  .extend({ kind: z.enum(ARTICLE_KIND) })
  .refine(hasResolvableSlug, {
    error: 'Title cannot form a URL – enter a URL',
    path: ['title'],
  });

export const updateArticleCategorySchema = articleCategoryFields.partial();

const articleFields = z.strictObject({
  title: z.string().trim().min(1, { error: 'Enter a title' }),
  slug: slugField.optional(),
  content: richTextField.nullish(),
  provinces: z
    .array(z.enum(PROVINCE))
    .max(PROVINCE_COUNT_MAX, {
      error: `You can only add up to ${PROVINCE_COUNT_MAX} provinces`,
    })
    .optional(),
  visibility: z.enum(VISIBILITY).optional(),
  mainImageUrl: z.url().nullish(),
  additionalMedia: additionalMediaField.optional(),
});

// A new article takes these two fields from the defaults of their database columns,
// and updateArticleSchema changes them later.
export const createArticleSchema = articleFields
  .omit({ visibility: true, additionalMedia: true })
  .extend({ kind: z.enum(ARTICLE_KIND) })
  .refine(hasResolvableSlug, {
    error: 'Title cannot form a URL – enter a URL',
    path: ['title'],
  });

export const updateArticleSchema = articleFields.partial().extend({
  authorUserId: z.string().min(1).optional(),
});

export const replaceArticleCategoriesSchema = z.strictObject({
  articleCategoryIdList: z.array(z.string().min(1)).max(ARTICLE_CATEGORY_COUNT_MAX, {
    error: `You can only add up to ${ARTICLE_CATEGORY_COUNT_MAX} categories`,
  }),
});

export const visitorIdField = z.uuid();

export const articleKindQuerySchema = z.strictObject({
  kind: z.enum(ARTICLE_KIND),
});

const articleRangeFieldSchema = {
  createdAtFrom: instantField,
  createdAtTo: instantField,
};

export const articleFilterSchema = z
  .strictObject({
    kind: z.enum(ARTICLE_KIND),
    ...paginationParamSchema,
    ...searchParamSchema,
    ...generateSortParam(['title', 'createdAt', 'updatedAt', 'views', 'likes']),
    ...articleRangeFieldSchema,
    articleCategoryId: z.string().min(1).optional(),
    authorUserId: z.string().min(1).optional(),
    visibility: z.enum(VISIBILITY).optional(),
  })
  .superRefine(refineCreatedAtRange);

export const publicArticleFilterSchema = z
  .strictObject({
    kind: z.enum(ARTICLE_KIND),
    ...paginationParamSchema,
    ...searchParamSchema,
    ...generateSortParam(['title', 'createdAt', 'views', 'likes']),
    ...articleRangeFieldSchema,
    articleCategoryId: z.string().min(1).optional(),
  })
  .superRefine(refineCreatedAtRange);
