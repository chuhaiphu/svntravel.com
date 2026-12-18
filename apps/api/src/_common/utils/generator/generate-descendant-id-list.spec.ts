import { describe, expect, it } from '@jest/globals';

import { generateDescendantIdList } from './generate-descendant-id-list.js';

const linkList = [
  { id: 'root', parentId: null },
  { id: 'a', parentId: 'root' },
  { id: 'a1', parentId: 'a' },
  { id: 'a1x', parentId: 'a1' },
  { id: 'b', parentId: 'root' },
];

describe('generateDescendantIdList', () => {
  it('walks every level below the node, nearest level first', () => {
    expect(generateDescendantIdList(linkList, 'root')).toEqual(['a', 'b', 'a1', 'a1x']);
    expect(generateDescendantIdList(linkList, 'a')).toEqual(['a1', 'a1x']);
  });

  it('answers nothing for a leaf', () => {
    expect(generateDescendantIdList(linkList, 'a1x')).toEqual([]);
  });

  it('answers nothing for a node the list does not know', () => {
    expect(generateDescendantIdList(linkList, 'ghost')).toEqual([]);
  });

  it('stops on a cycle instead of looping forever', () => {
    const cyclicLinkList = [
      { id: 'x', parentId: 'y' },
      { id: 'y', parentId: 'x' },
    ];

    expect(generateDescendantIdList(cyclicLinkList, 'x')).toEqual(['y']);
  });
});
