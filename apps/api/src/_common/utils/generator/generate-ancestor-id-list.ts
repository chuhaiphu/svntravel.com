export interface TreeLink {
  id: string;
  parentId: string | null;
}

export const generateAncestorIdList = (linkList: TreeLink[], nodeId: string): string[] => {
  const parentIdByIdMap = new Map(linkList.map((link) => [link.id, link.parentId]));
  const ancestorIdList: string[] = [];
  const visitedIdSet = new Set<string>();

  let currentId = parentIdByIdMap.get(nodeId) ?? null;
  while (currentId && !visitedIdSet.has(currentId)) {
    ancestorIdList.push(currentId);
    visitedIdSet.add(currentId);
    currentId = parentIdByIdMap.get(currentId) ?? null;
  }

  return ancestorIdList;
};
