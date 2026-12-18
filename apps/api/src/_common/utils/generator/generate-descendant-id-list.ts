import type { TreeLink } from './generate-ancestor-id-list.js';

export const generateDescendantIdList = (linkList: TreeLink[], nodeId: string): string[] => {
  const childIdListByParentIdMap = new Map<string, string[]>();
  for (const link of linkList) {
    if (!link.parentId) continue;

    const childIdList = childIdListByParentIdMap.get(link.parentId) ?? [];
    childIdList.push(link.id);
    childIdListByParentIdMap.set(link.parentId, childIdList);
  }

  const descendantIdList: string[] = [];
  const visitedIdSet = new Set<string>([nodeId]);
  const pendingIdList = [...(childIdListByParentIdMap.get(nodeId) ?? [])];

  for (let index = 0; index < pendingIdList.length; index += 1) {
    const currentId = pendingIdList[index];
    if (visitedIdSet.has(currentId)) continue;

    visitedIdSet.add(currentId);
    descendantIdList.push(currentId);
    pendingIdList.push(...(childIdListByParentIdMap.get(currentId) ?? []));
  }

  return descendantIdList;
};
