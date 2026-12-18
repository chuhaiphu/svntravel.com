import { describe, expect, it } from '@jest/globals';

import { toMenuTreeResponseList } from './menu.mapper.js';
import type { MenuPayload } from './repositories/menu.payload.js';

const node = (id: string, parentId: string | null, position: number): MenuPayload => ({
  id,
  title: id,
  description: null,
  customUrl: null,
  parentId,
  position,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
});

describe('toMenuTreeResponseList', () => {
  it('nests every node under its parent and keeps the repository order', () => {
    const flatList = [
      node('root', null, 0),
      node('a', 'root', 0),
      node('b', 'root', 1),
      node('a1', 'a', 0),
      node('a2', 'a', 1),
    ];

    const treeList = toMenuTreeResponseList(flatList);

    expect(treeList.map((tree) => tree.id)).toEqual(['root']);
    expect(treeList[0].children.map((child) => child.id)).toEqual(['a', 'b']);
    expect(treeList[0].children[0].children.map((child) => child.id)).toEqual(['a1', 'a2']);
    expect(treeList[0].children[1].children).toEqual([]);
  });

  it('treats a node whose parent is missing as a root instead of dropping it', () => {
    const treeList = toMenuTreeResponseList([node('orphan', 'ghost', 0)]);

    expect(treeList.map((tree) => tree.id)).toEqual(['orphan']);
  });

  it('builds an empty forest from an empty list', () => {
    expect(toMenuTreeResponseList([])).toEqual([]);
  });
});
