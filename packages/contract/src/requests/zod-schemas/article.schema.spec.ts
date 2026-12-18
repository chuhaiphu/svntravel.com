import { describe, expect, it } from '@jest/globals';
import type { z } from 'zod';

import {
  createArticleCategorySchema,
  createArticleSchema,
  publicArticleFilterSchema,
  replaceArticleCategoriesSchema,
  updateArticleCategorySchema,
  updateArticleSchema,
} from './article.schema.js';
import { ARTICLE_CATEGORY_COUNT_MAX, ARTICLE_KIND } from '../../constants/article.constant.js';
import { BLOCK_POSITION } from '../../constants/block-position.constant.js';
import { PROVINCE, PROVINCE_COUNT_MAX } from '../../constants/province.constant.js';
import { VISIBILITY } from '../../constants/visibility.constant.js';

const CREATE_ARTICLE_CATEGORY_INPUT = { title: 'Thủ tục visa', kind: ARTICLE_KIND.SERVICE };

const CREATE_ARTICLE_INPUT = { title: 'Kinh nghiệm du lịch', kind: ARTICLE_KIND.TOPIC };

const PARAGRAPH = {
  type: 'paragraph',
  attrs: { textAlign: null },
  content: [{ type: 'text', text: 'Đi Hà Giang mùa hoa tam giác mạch' }],
};

const IMAGE = {
  type: 'image',
  attrs: {
    src: 'https://cms-media.svntravel.com/media/ha-long-bay.jpg',
    alt: 'Vịnh Hạ Long',
    title: null,
    width: null,
    height: null,
    align: 'center',
    caption: null,
  },
};

const ADDITIONAL_MEDIA = {
  video: { url: 'https://youtu.be/abc', position: BLOCK_POSITION.TOP },
  gallery: {
    imageUrls: ['https://cms-media.svntravel.com/media/image-1.jpg'],
    position: BLOCK_POSITION.BOTTOM,
  },
};

const firstIssueMessage = (result: z.ZodSafeParseResult<unknown>) =>
  result.success ? undefined : result.error.issues[0].message;

const firstIssuePath = (result: z.ZodSafeParseResult<unknown>) =>
  result.success ? [] : result.error.issues[0].path;

const firstIssueCode = (result: z.ZodSafeParseResult<unknown>) =>
  result.success ? undefined : result.error.issues[0].code;

describe('createArticleCategorySchema', () => {
  it('asks for a kind', () => {
    const result = createArticleCategorySchema.safeParse({ title: 'Thủ tục visa' });

    expect(firstIssuePath(result)).toEqual(['kind']);
  });

  it('accepts a category with a title and a kind', () => {
    expect(createArticleCategorySchema.safeParse(CREATE_ARTICLE_CATEGORY_INPUT).success).toBe(
      true,
    );
  });

  it('accepts the largest position an Int column holds', () => {
    const result = createArticleCategorySchema.safeParse({
      ...CREATE_ARTICLE_CATEGORY_INPUT,
      position: 2_147_483_647,
    });

    expect(result.success).toBe(true);
  });

  it.each([
    [2_147_483_648, 'Position must be at most 2147483647'],
    [1.5, 'Enter a whole number'],
  ])('answers a position of %p', (position, message) => {
    const result = createArticleCategorySchema.safeParse({
      ...CREATE_ARTICLE_CATEGORY_INPUT,
      position,
    });

    expect(firstIssueMessage(result)).toBe(message);
  });

  it('refuses additionalMedia, which a new category takes from the database', () => {
    const result = createArticleCategorySchema.safeParse({
      ...CREATE_ARTICLE_CATEGORY_INPUT,
      additionalMedia: {},
    });

    expect(firstIssueCode(result)).toBe('unrecognized_keys');
  });
});

describe('updateArticleCategorySchema', () => {
  it.each([
    ['a text content', { type: 'doc', content: [PARAGRAPH] }],
    ['a content with an image', { type: 'doc', content: [PARAGRAPH, IMAGE] }],
    ['no content', null],
  ])('accepts %s', (_case, content) => {
    expect(updateArticleCategorySchema.safeParse({ content }).success).toBe(true);
  });

  it('refuses a kind in the update body', () => {
    expect(updateArticleCategorySchema.safeParse({ kind: ARTICLE_KIND.TOPIC }).success).toBe(
      false,
    );
  });

  it('accepts an additional media', () => {
    const result = updateArticleCategorySchema.safeParse({ additionalMedia: ADDITIONAL_MEDIA });

    expect(result.success).toBe(true);
  });

  it('refuses a null additional media', () => {
    const result = updateArticleCategorySchema.safeParse({ additionalMedia: null });

    expect(firstIssueCode(result)).toBe('invalid_type');
  });
});

describe('createArticleSchema', () => {
  it('asks for a kind', () => {
    const result = createArticleSchema.safeParse({ title: 'Kinh nghiệm du lịch' });

    expect(firstIssuePath(result)).toEqual(['kind']);
  });

  it('accepts an article with a title and a kind', () => {
    expect(createArticleSchema.safeParse(CREATE_ARTICLE_INPUT).success).toBe(true);
  });

  it.each([
    ['visibility', VISIBILITY.PUBLIC],
    ['additionalMedia', {}],
  ])('refuses %s, which a new article takes from the database', (field, value) => {
    const result = createArticleSchema.safeParse({ ...CREATE_ARTICLE_INPUT, [field]: value });

    expect(firstIssueCode(result)).toBe('unrecognized_keys');
  });
});

describe('updateArticleSchema', () => {
  const provinceList = Object.values(PROVINCE).slice(0, PROVINCE_COUNT_MAX + 1);

  it(`accepts ${PROVINCE_COUNT_MAX} provinces`, () => {
    const result = updateArticleSchema.safeParse({ provinces: provinceList.slice(1) });

    expect(result.success).toBe(true);
  });

  it('refuses one province more than the maximum', () => {
    const result = updateArticleSchema.safeParse({ provinces: provinceList });

    expect(firstIssueMessage(result)).toBe(
      `You can only add up to ${PROVINCE_COUNT_MAX} provinces`,
    );
  });

  it('refuses a province outside the list', () => {
    const result = updateArticleSchema.safeParse({ provinces: ['Ho Chi Minh'] });

    expect(firstIssuePath(result)).toEqual(['provinces', 0]);
  });

  it('refuses a kind in the update body', () => {
    expect(updateArticleSchema.safeParse({ kind: ARTICLE_KIND.SERVICE }).success).toBe(false);
  });

  it('accepts a visibility and an additional media', () => {
    const result = updateArticleSchema.safeParse({
      visibility: VISIBILITY.PUBLIC,
      additionalMedia: ADDITIONAL_MEDIA,
    });

    expect(result.success).toBe(true);
  });

  it('refuses a null additional media', () => {
    const result = updateArticleSchema.safeParse({ additionalMedia: null });

    expect(firstIssueCode(result)).toBe('invalid_type');
  });
});

describe('replaceArticleCategoriesSchema', () => {
  const articleCategoryIdList = Array.from(
    { length: ARTICLE_CATEGORY_COUNT_MAX + 1 },
    (_, index) => `category-${index}`,
  );

  it(`accepts ${ARTICLE_CATEGORY_COUNT_MAX} categories`, () => {
    const result = replaceArticleCategoriesSchema.safeParse({
      articleCategoryIdList: articleCategoryIdList.slice(1),
    });

    expect(result.success).toBe(true);
  });

  it('refuses one category more than the maximum', () => {
    const result = replaceArticleCategoriesSchema.safeParse({ articleCategoryIdList });

    expect(firstIssueMessage(result)).toBe(
      `You can only add up to ${ARTICLE_CATEGORY_COUNT_MAX} categories`,
    );
  });
});

describe('publicArticleFilterSchema', () => {
  it('asks for a kind', () => {
    expect(firstIssuePath(publicArticleFilterSchema.safeParse({}))).toEqual(['kind']);
  });

  it('accepts a kind alone', () => {
    expect(publicArticleFilterSchema.safeParse({ kind: ARTICLE_KIND.SERVICE }).success).toBe(
      true,
    );
  });
});
