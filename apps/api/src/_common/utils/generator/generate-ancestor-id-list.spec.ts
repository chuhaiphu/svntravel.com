import { describe, expect, it } from '@jest/globals';

import { generateAncestorIdList } from './generate-ancestor-id-list.js';

const linkList = [
  { id: 'root', parentId: null },
  { id: 'a', parentId: 'root' },
  { id: 'a1', parentId: 'a' },
  { id: 'a1x', parentId: 'a1' },
  { id: 'b', parentId: 'root' },
];

describe('generateAncestorIdList', () => {
  it('walks up to the root, nearest parent first', () => {
    expect(generateAncestorIdList(linkList, 'a1x')).toEqual(['a1', 'a', 'root']);
  });

  it('answers nothing for the root', () => {
    expect(generateAncestorIdList(linkList, 'root')).toEqual([]);
  });

  it('answers nothing for a node the list does not know', () => {
    expect(generateAncestorIdList(linkList, 'ghost')).toEqual([]);
  });

  it('stops on a cycle instead of looping forever', () => {
    const cyclicLinkList = [
      { id: 'x', parentId: 'y' },
      { id: 'y', parentId: 'x' },
    ];

    expect(generateAncestorIdList(cyclicLinkList, 'x')).toEqual(['y', 'x']);
  });
});
