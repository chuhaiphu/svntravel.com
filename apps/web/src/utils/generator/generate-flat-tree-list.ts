export type FlatTreeNode<T> = T & { depth: number };

/**
 * @param treeList - Nodes with their `children`, e.g.
 *   `[{ id: 'north', children: [{ id: 'ha-giang', children: [] }] }]`.
 * @param depth - The depth of the first level, `0` unless given.
 * @returns Every node in reading order with its `depth`, e.g.
 *   `[{ id: 'north', depth: 0, … }, { id: 'ha-giang', depth: 1, … }]`.
 *
 * @example
 * generateFlatTreeList([{ id: 'north', children: [{ id: 'ha-giang', children: [] }] }]);
 * // → [
 * //   { id: 'north', children: [ … ], depth: 0 },
 * //   { id: 'ha-giang', children: [], depth: 1 },
 * // ]
 */
export function generateFlatTreeList<T extends { children: T[] }>(
  treeList: T[],
  depth = 0,
): FlatTreeNode<T>[] {
  return treeList.flatMap((node) => [
    { ...node, depth },
    ...generateFlatTreeList(node.children, depth + 1),
  ]);
}
