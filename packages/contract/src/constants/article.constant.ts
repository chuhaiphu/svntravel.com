export const ARTICLE_KIND = {
  BLOG: 'BLOG',
} as const;

export type ArticleKind = (typeof ARTICLE_KIND)[keyof typeof ARTICLE_KIND];

export const ARTICLE_CATEGORY_COUNT_MAX = 3;
