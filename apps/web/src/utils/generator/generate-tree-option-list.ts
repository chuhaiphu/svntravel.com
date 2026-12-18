export interface TreeOptionSource {
  id: string;
  parentId: string | null;
  title: string;
}

/**
 * @param nodeList - Nodes with `id`, `parentId` and `title`, e.g.
 *   `[{ id: 'services', parentId: null, title: 'services' }, { id: 'visa', parentId: 'services', title: 'visa' }]`.
 * @returns One option per node in the given order, labelled by its title path, e.g.
 *   `[{ value: 'services', label: 'services' }, { value: 'visa', label: 'services › visa' }]`.
 *
 * @example
 * generateTreeOptionList([
 *   { id: 'services', parentId: null, title: 'services' },
 *   { id: 'visa', parentId: 'services', title: 'visa' },
 *   { id: 'e-visa', parentId: 'visa', title: 'e-visa' },
 * ]);
 * // → [
 * //   { value: 'services', label: 'services' },
 * //   { value: 'visa', label: 'services › visa' },
 * //   { value: 'e-visa', label: 'services › visa › e-visa' },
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
