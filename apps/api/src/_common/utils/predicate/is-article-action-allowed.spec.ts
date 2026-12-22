import { describe, expect, it } from '@jest/globals';
import { ARTICLE_KIND } from '@svntravel/contract';
import { PERMISSION_ACTION } from '@svntravel/permission';

import type { Access } from '#src/_common/constants/access.constant.js';

import { isArticleActionAllowed } from './is-article-action-allowed.js';

const { READ, UPDATE } = PERMISSION_ACTION;

const writerAccess: Access = {
  grantedCellKeySet: new Set(['READ:BLOG', 'READ:TOUR', 'UPDATE:TOUR']),
};

describe('isArticleActionAllowed', () => {
  it('asks the BLOG cells for a blog', () => {
    expect(isArticleActionAllowed(writerAccess, READ, ARTICLE_KIND.BLOG)).toBe(true);
  });

  it('ignores the cells of another resource', () => {
    expect(isArticleActionAllowed(writerAccess, UPDATE, ARTICLE_KIND.BLOG)).toBe(false);
  });
});
