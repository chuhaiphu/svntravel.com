import { describe, expect, it } from '@jest/globals';
import { ARTICLE_KIND } from '@svntravel/contract';
import { PERMISSION_ACTION } from '@svntravel/permission';

import type { Access } from '#src/_common/constants/access.constant.js';

import { isArticleActionAllowed } from './is-article-action-allowed.js';

const { READ, UPDATE } = PERMISSION_ACTION;

const writerAccess: Access = {
  grantedCellKeySet: new Set(['READ:TOPIC', 'UPDATE:TOPIC', 'READ:SERVICE']),
};

describe('isArticleActionAllowed', () => {
  it('asks the TOPIC cells for a topic', () => {
    expect(isArticleActionAllowed(writerAccess, UPDATE, ARTICLE_KIND.TOPIC)).toBe(true);
  });

  it('asks the SERVICE cells for a service', () => {
    expect(isArticleActionAllowed(writerAccess, READ, ARTICLE_KIND.SERVICE)).toBe(true);
    expect(isArticleActionAllowed(writerAccess, UPDATE, ARTICLE_KIND.SERVICE)).toBe(false);
  });
});
