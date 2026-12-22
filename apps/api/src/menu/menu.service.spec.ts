import { describe, expect, it } from '@jest/globals';
import { ACTOR_KIND } from '@svntravel/contract';
import { PERMISSION_ACTION, PERMISSION_RESOURCE } from '@svntravel/permission';

import {
  MenuCycleException,
  MenuNotFoundException,
} from '#src/_common/exceptions/menu.exception.js';
import type { Actor } from '#src/auth/auth.interface.js';
import type { UserRepository } from '#src/user/repositories/user.repository.js';

import { MenuService } from './menu.service.js';
import type { MenuPayload } from './repositories/menu.payload.js';
import type { MenuRepository } from './repositories/menu.repository.js';

const ACTOR: Actor = { kind: ACTOR_KIND.USER, userId: 'actor-uuid' };

const buildMenu = (menuId: string, parentId: string | null): MenuPayload => ({
  id: menuId,
  title: menuId,
  description: null,
  customUrl: null,
  parentId,
  position: 0,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
});

const DESTINATIONS_MENU = buildMenu('destinations', null);
const NORTH_MENU = buildMenu('north', 'destinations');

function createService() {
  const menuList = [DESTINATIONS_MENU, NORTH_MENU];
  const writeList: string[] = [];

  const menuRepository = {
    findAll: () => Promise.resolve(menuList),
    findDetail: (menuId: string) =>
      Promise.resolve(menuList.find((menu) => menu.id === menuId) ?? null),
    findAllLinks: () => Promise.resolve(menuList.map(({ id, parentId }) => ({ id, parentId }))),
    findMaxPosition: () => Promise.resolve(0),
    create: (menuInput: { title: string }, parentId: string | null, position: number) => {
      writeList.push(`create ${menuInput.title} under ${parentId} at ${position}`);
      return Promise.resolve({ ...buildMenu(menuInput.title, parentId), position });
    },
    update: (menuId: string, menuInput: Partial<MenuPayload>) => {
      writeList.push(`update ${menuId}`);
      return Promise.resolve({ ...buildMenu(menuId, null), ...menuInput });
    },
    move: (menuId: string, parentId: string | null, position: number) => {
      writeList.push(`move ${menuId} under ${parentId} at ${position}`);
      return Promise.resolve();
    },
    remove: (menuId: string) => {
      writeList.push(`remove ${menuId}`);
      return Promise.resolve();
    },
  } as unknown as MenuRepository;

  const menuService = new MenuService(
    menuRepository,
    {
      findGrantedPermissionCells: () =>
        Promise.resolve([
          { action: PERMISSION_ACTION.MANAGE, resource: PERMISSION_RESOURCE.ALL },
        ]),
    } as unknown as UserRepository,
    { run: <T>(work: () => Promise<T>) => work() },
  );

  return { menuService, writeList };
}

describe('MenuService.findPublicTree', () => {
  it('nests each menu under its parent', async () => {
    const { menuService } = createService();

    const menuTreeList = await menuService.findPublicTree();

    expect(menuTreeList).toMatchObject([
      { id: 'destinations', children: [{ id: 'north', children: [] }] },
    ]);
  });
});

describe('MenuService.findOne', () => {
  it('returns the menu', async () => {
    const { menuService } = createService();

    await expect(menuService.findOne('north', ACTOR)).resolves.toEqual(NORTH_MENU);
  });
});

describe('MenuService.create', () => {
  it('creates a menu under its parent, after the last child', async () => {
    const { menuService, writeList } = createService();

    await menuService.create(ACTOR, { title: 'colouring', parentId: 'destinations' });

    expect(writeList).toEqual(['create colouring under destinations at 1']);
  });

  it('answers MENU_NOT_FOUND for a parent that does not exist, and writes nothing', async () => {
    const { menuService, writeList } = createService();

    await expect(
      menuService.create(ACTOR, { title: 'colouring', parentId: 'pricing' }),
    ).rejects.toBeInstanceOf(MenuNotFoundException);
    expect(writeList).toEqual([]);
  });
});

describe('MenuService.update', () => {
  it('moves a menu to the top level, after the last one there', async () => {
    const { menuService, writeList } = createService();

    await menuService.update('north', ACTOR, { parentId: null });

    expect(writeList).toEqual(['move north under null at 1', 'update north']);
  });

  it('answers MENU_CYCLE for a move under its own descendant, and writes nothing', async () => {
    const { menuService, writeList } = createService();

    await expect(
      menuService.update('destinations', ACTOR, { parentId: 'north' }),
    ).rejects.toBeInstanceOf(MenuCycleException);
    expect(writeList).toEqual([]);
  });
});

describe('MenuService.remove', () => {
  it('removes the menu', async () => {
    const { menuService, writeList } = createService();

    await menuService.remove('north', ACTOR);

    expect(writeList).toEqual(['remove north']);
  });
});
