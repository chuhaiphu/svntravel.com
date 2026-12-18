export const ARTICLE_KIND = {
  TOPIC: 'TOPIC',
  SERVICE: 'SERVICE',
} as const;

export type ArticleKind = (typeof ARTICLE_KIND)[keyof typeof ARTICLE_KIND];

export const ARTICLE_CATEGORY_COUNT_MAX = 3;
