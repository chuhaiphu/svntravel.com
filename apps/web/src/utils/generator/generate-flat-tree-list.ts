export type FlatTreeNode<T> = T & { depth: number };

/**
 * @param treeList - Nodes with their `children`, e.g.
 *   `[{ id: 'visa', children: [{ id: 'e-visa', children: [] }] }]`.
 * @param depth - The depth of the first level, `0` unless given.
 * @returns Every node in reading order with its `depth`, e.g.
 *   `[{ id: 'visa', depth: 0, … }, { id: 'e-visa', depth: 1, … }]`.
 *
 * @example
 * generateFlatTreeList([{ id: 'visa', children: [{ id: 'e-visa', children: [] }] }]);
 * // → [
 * //   { id: 'visa', children: [ … ], depth: 0 },
 * //   { id: 'e-visa', children: [], depth: 1 },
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
