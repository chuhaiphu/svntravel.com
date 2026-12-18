import { ARTICLE_KIND, type ArticleKind } from '@svntravel/contract';
import {
  PERMISSION_RESOURCE,
  type PermissionResourceExcludingAll,
} from '@svntravel/permission';

export const ArticleKindDisplay: Record<ArticleKind, string> = {
  [ARTICLE_KIND.TOPIC]: 'Topic',
  [ARTICLE_KIND.SERVICE]: 'Service',
};

export const ArticleKindPluralDisplay: Record<ArticleKind, string> = {
  [ARTICLE_KIND.TOPIC]: 'Topics',
  [ARTICLE_KIND.SERVICE]: 'Services',
};

export const PERMISSION_RESOURCE_BY_ARTICLE_KIND: Record<
  ArticleKind,
  PermissionResourceExcludingAll
> = {
  [ARTICLE_KIND.TOPIC]: PERMISSION_RESOURCE.TOPIC,
  [ARTICLE_KIND.SERVICE]: PERMISSION_RESOURCE.SERVICE,
};

export const CMS_ARTICLES_PATH_BY_ARTICLE_KIND: Record<ArticleKind, string> = {
  [ARTICLE_KIND.TOPIC]: '/topics',
  [ARTICLE_KIND.SERVICE]: '/services',
};

export const CMS_ARTICLE_CATEGORIES_PATH_BY_ARTICLE_KIND: Record<ArticleKind, string> = {
  [ARTICLE_KIND.TOPIC]: '/topic-categories',
  [ARTICLE_KIND.SERVICE]: '/service-categories',
};

export const LANDING_ARTICLES_PATH_BY_ARTICLE_KIND: Record<ArticleKind, string> = {
  [ARTICLE_KIND.TOPIC]: '/blogs',
  [ARTICLE_KIND.SERVICE]: '/services',
};
