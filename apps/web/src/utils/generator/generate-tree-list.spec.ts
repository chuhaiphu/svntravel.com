import { describe, expect, it } from '@jest/globals';

import { generateTreeList } from './generate-tree-list';

const buildNode = (id: string, parentId: string | null, position: number) => ({
  id,
  parentId,
  position,
  title: id,
});

describe('generateTreeList', () => {
  it('nests a child under its parent', () => {
    const treeList = generateTreeList([
      buildNode('parent', null, 0),
      buildNode('child', 'parent', 0),
    ]);

    expect(treeList).toHaveLength(1);
    expect(treeList[0].children.map((node) => node.id)).toEqual(['child']);
  });

  it('sorts siblings by position at every depth', () => {
    const treeList = generateTreeList([
      buildNode('second', null, 1),
      buildNode('first', null, 0),
      buildNode('second-child', 'first', 1),
      buildNode('first-child', 'first', 0),
    ]);

    expect(treeList.map((node) => node.id)).toEqual(['first', 'second']);
    expect(treeList[0].children.map((node) => node.id)).toEqual([
      'first-child',
      'second-child',
    ]);
  });

  it('treats a node whose parent is missing as a root', () => {
    const treeList = generateTreeList([buildNode('orphan', 'gone', 0)]);

    expect(treeList.map((node) => node.id)).toEqual(['orphan']);
  });

  it('returns an empty list for no nodes', () => {
    expect(generateTreeList([])).toEqual([]);
  });
});
