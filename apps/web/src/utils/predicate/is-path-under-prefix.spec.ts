import { describe, expect, it } from '@jest/globals';

import { isPathUnderPrefix } from './is-path-under-prefix';

const pathPrefix = '/cms';

describe('isPathUnderPrefix', () => {
  it.each([
    ['the prefix itself', '/cms', true],
    ['a path below the prefix', '/cms/topics', true],
    ['a path two levels below the prefix', '/cms/topics/t1', true],
    ['a path that only starts with the same letters', '/cms-tips', false],
    ['a path outside the prefix', '/blogs', false],
  ])('answers for %s', (_case, pathname, isUnderPrefix) => {
    expect(isPathUnderPrefix(pathname, pathPrefix)).toBe(isUnderPrefix);
  });

  it.each([
    ['the root itself', '/', true],
    ['another path', '/topics', false],
  ])('answers for %s against the root prefix', (_case, pathname, isUnderPrefix) => {
    expect(isPathUnderPrefix(pathname, '/')).toBe(isUnderPrefix);
  });
});
