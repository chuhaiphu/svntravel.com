import { ARTICLE_KIND, type ArticleKind } from '@svntravel/contract';
import {
  PERMISSION_RESOURCE,
  type PermissionResourceExcludingAll,
} from '@svntravel/permission';

export const ArticleKindDisplay: Record<ArticleKind, string> = {
  [ARTICLE_KIND.BLOG]: 'Blog',
};

export const ArticleKindPluralDisplay: Record<ArticleKind, string> = {
  [ARTICLE_KIND.BLOG]: 'Blogs',
};

export const PERMISSION_RESOURCE_BY_ARTICLE_KIND: Record<
  ArticleKind,
  PermissionResourceExcludingAll
> = {
  [ARTICLE_KIND.BLOG]: PERMISSION_RESOURCE.BLOG,
};

export const CMS_ARTICLES_PATH_BY_ARTICLE_KIND: Record<ArticleKind, string> = {
  [ARTICLE_KIND.BLOG]: '/blogs',
};

export const CMS_ARTICLE_CATEGORIES_PATH_BY_ARTICLE_KIND: Record<ArticleKind, string> = {
  [ARTICLE_KIND.BLOG]: '/blog-categories',
};

export const LANDING_ARTICLES_PATH_BY_ARTICLE_KIND: Record<ArticleKind, string> = {
  [ARTICLE_KIND.BLOG]: '/blogs',
};
