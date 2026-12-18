import { describe, expect, it } from '@jest/globals';

import { hasUniqueItemList } from './has-unique-item-list.js';

describe('hasUniqueItemList', () => {
  it.each([
    [['user-hoa', 'user-lan'], true],
    [[1, 3, 5], true],
    [['user-hoa', 'user-hoa'], false],
    [[1, 1], false],
  ])('answers %p with %p', (itemList, isUnique) => {
    expect(hasUniqueItemList(itemList)).toBe(isUnique);
  });
});
