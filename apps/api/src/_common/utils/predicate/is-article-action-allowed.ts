import { ARTICLE_KIND, type ArticleKind } from '@svntravel/contract';
import {
  PERMISSION_RESOURCE,
  type PermissionAction,
  type PermissionResource,
} from '@svntravel/permission';

import { isSiteActionAllowed } from './is-site-action-allowed.js';
import type { Access } from '../../constants/access.constant.js';

const PERMISSION_RESOURCE_BY_ARTICLE_KIND: Record<ArticleKind, PermissionResource> = {
  [ARTICLE_KIND.TOPIC]: PERMISSION_RESOURCE.TOPIC,
  [ARTICLE_KIND.SERVICE]: PERMISSION_RESOURCE.SERVICE,
};

export const isArticleActionAllowed = (
  access: Access,
  action: PermissionAction,
  articleKind: ArticleKind,
): boolean => {
  const resource = PERMISSION_RESOURCE_BY_ARTICLE_KIND[articleKind];

  return isSiteActionAllowed(access, action, resource);
};
