import type { CreateMenuRequest, UpdateMenuRequest } from '@svntravel/contract';

import type { TreeLink } from '#src/_common/utils/generator/generate-ancestor-id-list.js';

import type { MenuPayload } from './menu.payload.js';

export abstract class MenuRepository {
  abstract findAll(): Promise<MenuPayload[]>;

  abstract findDetail(menuId: string): Promise<MenuPayload | null>;

  abstract findAllLinks(): Promise<TreeLink[]>;

  abstract findPlacement(
    menuId: string,
  ): Promise<{ parentId: string | null; position: number } | null>;

  abstract findMaxPosition(parentId: string | null): Promise<number>;

  abstract create(
    createMenuRequest: Omit<CreateMenuRequest, 'parentId' | 'position'>,
    parentId: string | null,
    position: number,
  ): Promise<MenuPayload>;

  abstract update(
    menuId: string,
    updateMenuRequest: Omit<UpdateMenuRequest, 'parentId' | 'position'>,
  ): Promise<MenuPayload>;

  abstract move(menuId: string, parentId: string | null, position: number): Promise<void>;

  abstract remove(menuId: string): Promise<void>;
}
