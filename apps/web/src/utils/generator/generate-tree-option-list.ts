export interface TreeOptionSource {
  id: string;
  parentId: string | null;
  title: string;
}

/**
 * @param nodeList - Nodes with `id`, `parentId` and `title`, e.g.
 *   `[{ id: 'destinations', parentId: null, title: 'destinations' }, { id: 'north', parentId: 'destinations', title: 'north' }]`.
 * @returns One option per node in the given order, labelled by its title path, e.g.
 *   `[{ value: 'destinations', label: 'destinations' }, { value: 'north', label: 'destinations › north' }]`.
 *
 * @example
 * generateTreeOptionList([
 *   { id: 'destinations', parentId: null, title: 'destinations' },
 *   { id: 'north', parentId: 'destinations', title: 'north' },
 *   { id: 'ha-giang', parentId: 'north', title: 'ha-giang' },
 * ]);
 * // → [
 * //   { value: 'destinations', label: 'destinations' },
 * //   { value: 'north', label: 'destinations › north' },
 * //   { value: 'ha-giang', label: 'destinations › north › ha-giang' },
 * // ]
 */
export function generateTreeOptionList<T extends TreeOptionSource>(
  nodeList: T[],
): { value: string; label: string }[] {
  const nodeByIdMap = new Map(nodeList.map((node) => [node.id, node]));

  const generateTitlePath = (node: T): string[] => {
    const parentNode = node.parentId ? nodeByIdMap.get(node.parentId) : undefined;
    return parentNode ? [...generateTitlePath(parentNode), node.title] : [node.title];
  };

  return nodeList.map((node) => ({
    value: node.id,
    label: generateTitlePath(node).join(' › '),
  }));
}
