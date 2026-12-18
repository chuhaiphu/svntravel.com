import { Injectable } from '@nestjs/common';
import {
  ACTOR_KIND,
  type CreateMenuRequest,
  type MenuResponse,
  type MenuTreeResponse,
  type UpdateMenuRequest,
} from '@svntravel/contract';
import {
  PERMISSION_ACTION,
  PERMISSION_RESOURCE,
  type PermissionAction,
} from '@svntravel/permission';

import {
  NO_ACCESS,
  SUPER_ADMIN_ACCESS,
  type Access,
} from '#src/_common/constants/access.constant.js';
import { AccessDeniedException } from '#src/_common/exceptions/access.exception.js';
import {
  MenuCycleException,
  MenuNotFoundException,
} from '#src/_common/exceptions/menu.exception.js';
import { generateAccess } from '#src/_common/utils/generator/generate-access.js';
import { generateAncestorIdList } from '#src/_common/utils/generator/generate-ancestor-id-list.js';
import { isSiteActionAllowed } from '#src/_common/utils/predicate/is-site-action-allowed.js';
import type { Actor } from '#src/auth/auth.interface.js';
import { TransactionService } from '#src/persistence/transaction.service.js';
import { UserRepository } from '#src/user/repositories/user.repository.js';

import { toMenuTreeResponseList } from './menu.mapper.js';
import { MenuRepository } from './repositories/menu.repository.js';

@Injectable()
export class MenuService {
  constructor(
    private readonly menuRepository: MenuRepository,
    private readonly userRepository: UserRepository,
    private readonly transactionService: TransactionService,
  ) {}

  private async findAccess(actor: Actor): Promise<Access> {
    if (actor.kind === ACTOR_KIND.OPERATOR) {
      return actor.isSuperAdmin ? SUPER_ADMIN_ACCESS : NO_ACCESS;
    }

    const grantedCellList = await this.userRepository.findGrantedPermissionCells(actor.userId);
    return generateAccess(grantedCellList);
  }

  async findPublicTree(): Promise<MenuTreeResponse[]> {
    const menuList = await this.menuRepository.findAll();

    return toMenuTreeResponseList(menuList);
  }

  async findOne(menuId: string, actor: Actor): Promise<MenuResponse> {
    const loadedMenu = await this.menuRepository.findDetail(menuId);
    if (!loadedMenu) throw new MenuNotFoundException();

    const access = await this.findAccess(actor);
    const isActionAllowed = isSiteActionAllowed(
      access,
      PERMISSION_ACTION.READ,
      PERMISSION_RESOURCE.MENU,
    );
    if (!isActionAllowed) throw new AccessDeniedException();

    return loadedMenu;
  }

  async create(actor: Actor, createMenuRequest: CreateMenuRequest): Promise<MenuResponse> {
    const access = await this.findAccess(actor);
    const isActionAllowed = isSiteActionAllowed(
      access,
      PERMISSION_ACTION.CREATE,
      PERMISSION_RESOURCE.MENU,
    );
    if (!isActionAllowed) throw new AccessDeniedException();

    const { parentId, position, ...plainField } = createMenuRequest;
    const targetParentId = parentId ?? null;

    if (parentId && !(await this.menuRepository.findDetail(parentId))) {
      throw new MenuNotFoundException();
    }

    return this.transactionService.run(async () => {
      const greatest = await this.menuRepository.findMaxPosition(targetParentId);
      const ceiling = greatest + 1;
      const targetPosition = Math.min(position ?? ceiling, ceiling);

      const created = await this.menuRepository.create(plainField, targetParentId, ceiling);
      if (targetPosition === ceiling) return created;

      await this.menuRepository.move(created.id, targetParentId, targetPosition);

      const placed = await this.menuRepository.findDetail(created.id);
      if (!placed) throw new MenuNotFoundException();

      return placed;
    });
  }

  async update(
    menuId: string,
    actor: Actor,
    updateMenuRequest: UpdateMenuRequest,
  ): Promise<MenuResponse> {
    const current = await this.authorizeMenuWrite(menuId, actor, PERMISSION_ACTION.UPDATE);

    const { parentId, position, ...plainField } = updateMenuRequest;
    const nextParentId = parentId === undefined ? current.parentId : parentId;
    const isMoving =
      nextParentId !== current.parentId ||
      (position !== undefined && position !== current.position);

    if (isMoving && nextParentId) await this.assertNoCycle(menuId, nextParentId);

    return this.transactionService.run(async () => {
      if (isMoving) {
        const isSameParent = nextParentId === current.parentId;
        const greatest = await this.menuRepository.findMaxPosition(nextParentId);
        const ceiling = isSameParent ? greatest : greatest + 1;
        const targetPosition = Math.min(position ?? ceiling, ceiling);

        await this.menuRepository.move(menuId, nextParentId, targetPosition);
      }

      return this.menuRepository.update(menuId, plainField);
    });
  }

  async remove(menuId: string, actor: Actor): Promise<void> {
    await this.authorizeMenuWrite(menuId, actor, PERMISSION_ACTION.DELETE);

    await this.transactionService.run(() => this.menuRepository.remove(menuId));
  }

  private async assertNoCycle(menuId: string, nextParentId: string): Promise<void> {
    if (nextParentId === menuId) throw new MenuCycleException();

    const linkList = await this.menuRepository.findAllLinks();
    if (generateAncestorIdList(linkList, nextParentId).includes(menuId))
      throw new MenuCycleException();

    if (!linkList.some((link) => link.id === nextParentId)) throw new MenuNotFoundException();
  }

  private async authorizeMenuWrite(
    menuId: string,
    actor: Actor,
    action: PermissionAction,
  ): Promise<MenuResponse> {
    const loadedMenu = await this.menuRepository.findDetail(menuId);
    if (!loadedMenu) throw new MenuNotFoundException();

    const access = await this.findAccess(actor);
    const isActionAllowed = isSiteActionAllowed(access, action, PERMISSION_RESOURCE.MENU);
    if (!isActionAllowed) throw new AccessDeniedException();

    return loadedMenu;
  }
}
