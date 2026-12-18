import { describe, expect, it } from '@jest/globals';

import { generateMovedList } from './generate-moved-list';

describe('generateMovedList', () => {
  it.each([
    [1, 0, ['b', 'a', 'c', 'd']],
    [0, 1, ['b', 'a', 'c', 'd']],
    [0, 3, ['b', 'c', 'd', 'a']],
    [3, 0, ['d', 'a', 'b', 'c']],
    [2, 2, ['a', 'b', 'c', 'd']],
  ])('moves the item at %p to %p', (fromIndex, toIndex, expected) => {
    expect(generateMovedList(['a', 'b', 'c', 'd'], fromIndex, toIndex)).toEqual(expected);
  });

  it('leaves the given list untouched', () => {
    const list = ['a', 'b', 'c'];

    generateMovedList(list, 0, 2);

    expect(list).toEqual(['a', 'b', 'c']);
  });
});
