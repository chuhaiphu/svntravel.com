interface TreeNodeSource {
  id: string;
  parentId: string | null;
  position: number;
}

export type TreeNode<T extends TreeNodeSource> = T & { children: TreeNode<T>[] };

/**
 * @param nodeList - Flat nodes with `id`, `parentId` and `position`, e.g.
 *   `[{ id: 'ha-giang', parentId: 'north', position: 0 }, { id: 'north', parentId: null, position: 0 }]`.
 * @returns The root nodes, each holding its `children`, every level sorted by `position`; a node
 *   whose parent is missing becomes a root, e.g.
 *   `[{ id: 'north', …, children: [{ id: 'ha-giang', …, children: [] }] }]`.
 *
 * @example
 * generateTreeList([
 *   { id: 'ha-giang', parentId: 'north', position: 0 },
 *   { id: 'north', parentId: null, position: 0 },
 * ]);
 * // → [
 * //   {
 * //     id: 'north', parentId: null, position: 0,
 * //     children: [{ id: 'ha-giang', parentId: 'north', position: 0, children: [] }],
 * //   },
 * // ]
 */
export function generateTreeList<T extends TreeNodeSource>(nodeList: T[]): TreeNode<T>[] {
  const nodeByIdMap = new Map<string, TreeNode<T>>(
    nodeList.map((node) => [node.id, { ...node, children: [] }]),
  );

  const rootNodeList: TreeNode<T>[] = [];

  for (const node of nodeList) {
    const treeNode = nodeByIdMap.get(node.id);
    if (!treeNode) continue;

    const parentNode = node.parentId ? nodeByIdMap.get(node.parentId) : undefined;
    if (parentNode) {
      parentNode.children.push(treeNode);
      continue;
    }
    rootNodeList.push(treeNode);
  }

  const sortByPosition = (nodeListToSort: TreeNode<T>[]) => {
    nodeListToSort.sort((first, second) => first.position - second.position);
    for (const childNode of nodeListToSort) sortByPosition(childNode.children);
  };
  sortByPosition(rootNodeList);

  return rootNodeList;
}
