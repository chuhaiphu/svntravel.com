import { Injectable } from '@nestjs/common';
import type { CreateMenuRequest, UpdateMenuRequest } from '@svntravel/contract';

import { UPDATE_POSITION_OFFSET } from '#src/_common/constants/position.constant.js';
import type { TreeLink } from '#src/_common/utils/generator/generate-ancestor-id-list.js';
import type { Prisma } from '#src/persistence/prisma/generated/client.js';
import { PrismaService } from '#src/persistence/prisma/prisma.service.js';
import { rethrowPersistenceError } from '#src/persistence/rethrow-persistence-error.prisma.js';

import type { MenuPayload } from './menu.payload.js';
import { MenuRepository } from './menu.repository.js';

const menuSelect = {
  id: true,
  title: true,
  description: true,
  customUrl: true,
  parentId: true,
  position: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.MenuSelect;

type MenuRow = Prisma.MenuGetPayload<{ select: typeof menuSelect }>;

const toMenuPayload = (row: MenuRow): MenuPayload => ({
  ...row,
  createdAt: row.createdAt.toISOString(),
  updatedAt: row.updatedAt.toISOString(),
});

@Injectable()
export class PrismaMenuRepository extends MenuRepository {
  constructor(private readonly prismaService: PrismaService) {
    super();
  }

  async findAll(): Promise<MenuPayload[]> {
    const rowList = await this.prismaService.client.menu.findMany({
      select: menuSelect,
      orderBy: [{ position: 'asc' }, { id: 'asc' }],
    });

    return rowList.map(toMenuPayload);
  }

  async findDetail(menuId: string): Promise<MenuPayload | null> {
    const row = await this.prismaService.client.menu.findUnique({
      where: { id: menuId },
      select: menuSelect,
    });

    return row ? toMenuPayload(row) : null;
  }

  async findAllLinks(): Promise<TreeLink[]> {
    return this.prismaService.client.menu.findMany({ select: { id: true, parentId: true } });
  }

  async findPlacement(
    menuId: string,
  ): Promise<{ parentId: string | null; position: number } | null> {
    return this.prismaService.client.menu.findUnique({
      where: { id: menuId },
      select: { parentId: true, position: true },
    });
  }

  async findMaxPosition(parentId: string | null): Promise<number> {
    const result = await this.prismaService.client.menu.aggregate({
      where: { parentId },
      _max: { position: true },
    });

    return result._max.position ?? -1;
  }

  async create(
    createMenuRequest: Omit<CreateMenuRequest, 'parentId' | 'position'>,
    parentId: string | null,
    position: number,
  ): Promise<MenuPayload> {
    const row = await this.prismaService.client.menu
      .create({ data: { ...createMenuRequest, parentId, position }, select: menuSelect })
      .catch(rethrowPersistenceError);

    return toMenuPayload(row);
  }

  async update(
    menuId: string,
    updateMenuRequest: Omit<UpdateMenuRequest, 'parentId' | 'position'>,
  ): Promise<MenuPayload> {
    const row = await this.prismaService.client.menu
      .update({ where: { id: menuId }, data: updateMenuRequest, select: menuSelect })
      .catch(rethrowPersistenceError);

    return toMenuPayload(row);
  }

  async move(menuId: string, parentId: string | null, position: number): Promise<void> {
    const placement = await this.findPlacement(menuId);
    if (!placement) return;

    const menu = this.prismaService.client.menu;

    await menu.update({
      where: { id: menuId },
      data: { parentId: null, position: -UPDATE_POSITION_OFFSET },
    });

    await menu.updateMany({
      where: { parentId: placement.parentId, position: { gt: placement.position } },
      data: { position: { increment: UPDATE_POSITION_OFFSET } },
    });
    await menu.updateMany({
      where: {
        parentId: placement.parentId,
        position: { gt: placement.position + UPDATE_POSITION_OFFSET },
      },
      data: { position: { decrement: UPDATE_POSITION_OFFSET + 1 } },
    });

    await menu.updateMany({
      where: { parentId, position: { gte: position } },
      data: { position: { increment: UPDATE_POSITION_OFFSET } },
    });
    await menu.updateMany({
      where: { parentId, position: { gte: position + UPDATE_POSITION_OFFSET } },
      data: { position: { decrement: UPDATE_POSITION_OFFSET - 1 } },
    });

    await menu.update({ where: { id: menuId }, data: { parentId, position } });
  }

  async remove(menuId: string): Promise<void> {
    const placement = await this.findPlacement(menuId);
    if (!placement) return;

    const menu = this.prismaService.client.menu;

    await menu.delete({ where: { id: menuId } });

    await menu.updateMany({
      where: { parentId: placement.parentId, position: { gt: placement.position } },
      data: { position: { increment: UPDATE_POSITION_OFFSET } },
    });
    await menu.updateMany({
      where: {
        parentId: placement.parentId,
        position: { gt: placement.position + UPDATE_POSITION_OFFSET },
      },
      data: { position: { decrement: UPDATE_POSITION_OFFSET + 1 } },
    });
  }
}
