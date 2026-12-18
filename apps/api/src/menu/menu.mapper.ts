import type { MenuTreeResponse } from '@svntravel/contract';

import type { MenuPayload } from './repositories/menu.payload.js';

export const toMenuTreeResponseList = (menuList: MenuPayload[]): MenuTreeResponse[] => {
  const nodeByIdMap = new Map<string, MenuTreeResponse>(
    menuList.map((menu) => [menu.id, { ...menu, children: [] }]),
  );
  const rootList: MenuTreeResponse[] = [];

  for (const node of nodeByIdMap.values()) {
    const parent = node.parentId ? nodeByIdMap.get(node.parentId) : undefined;
    if (parent) parent.children.push(node);
    else rootList.push(node);
  }

  return rootList;
};
