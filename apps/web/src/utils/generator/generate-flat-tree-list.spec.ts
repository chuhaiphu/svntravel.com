import { describe, expect, it } from '@jest/globals';

import { generateFlatTreeList } from './generate-flat-tree-list';

interface Node {
  id: string;
  children: Node[];
}

describe('generateFlatTreeList', () => {
  it('returns an empty list for an empty tree', () => {
    expect(generateFlatTreeList<Node>([])).toEqual([]);
  });

  it('lists every node depth first, parents before their children', () => {
    const treeList: Node[] = [
      { id: 'a', children: [{ id: 'a1', children: [{ id: 'a1x', children: [] }] }] },
      { id: 'b', children: [] },
    ];

    expect(generateFlatTreeList(treeList).map((node) => node.id)).toEqual([
      'a',
      'a1',
      'a1x',
      'b',
    ]);
  });

  it('marks every node with its depth, roots at zero', () => {
    const treeList: Node[] = [
      { id: 'a', children: [{ id: 'a1', children: [{ id: 'a1x', children: [] }] }] },
      { id: 'b', children: [] },
    ];

    expect(generateFlatTreeList(treeList).map((node) => [node.id, node.depth])).toEqual([
      ['a', 0],
      ['a1', 1],
      ['a1x', 2],
      ['b', 0],
    ]);
  });
});
