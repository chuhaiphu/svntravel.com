import { describe, expect, it } from '@jest/globals';
import { PERMISSION_ACTION, PERMISSION_RESOURCE } from '@svntravel/permission';

import { PERMISSION_CELL_LIST } from '#src/_common/constants/permission.constant.js';
import { PermissionNotFoundException } from '#src/_common/exceptions/permission.exception.js';
import { UserRolePermissionReadRequiredException } from '#src/_common/exceptions/user.exception.js';

import { PermissionService } from './permission.service.js';
import type { PermissionCellPayload } from './repositories/permission.payload.js';

const tableCellList: PermissionCellPayload[] = [
  { resource: PERMISSION_RESOURCE.ALL, action: PERMISSION_ACTION.MANAGE },
  { resource: PERMISSION_RESOURCE.TOPIC, action: PERMISSION_ACTION.DELETE },
  { resource: PERMISSION_RESOURCE.TOPIC, action: PERMISSION_ACTION.CREATE },
  { resource: PERMISSION_RESOURCE.TOPIC, action: PERMISSION_ACTION.READ },
  { resource: PERMISSION_RESOURCE.TOPIC, action: PERMISSION_ACTION.UPDATE },
  { resource: PERMISSION_RESOURCE.CONTACT_SUBMISSION, action: PERMISSION_ACTION.READ },
];

const passThroughTransactionService = {
  run: <T>(work: () => Promise<T>) => work(),
};

const buildService = (cellList: PermissionCellPayload[] = tableCellList) => {
  const replacedWith: PermissionCellPayload[][] = [];

  const service = new PermissionService(
    {
      findAll: () => Promise.resolve(cellList),
      findIdList: () => Promise.resolve([]),
      replaceAll: (requestedCellList: PermissionCellPayload[]) => {
        replacedWith.push(requestedCellList);
        return Promise.resolve();
      },
    },
    passThroughTransactionService,
  );

  return { service, replacedWith };
};

describe('PermissionService.findAll', () => {
  it('never offers MANAGE ALL as a cell to tick', async () => {
    const { service } = buildService();
    const permissionGroupList = await service.findAll();
    const resourceList = permissionGroupList.flatMap((group) =>
      group.permissionList.map((permission) => permission.resource),
    );

    expect(resourceList).not.toContain(PERMISSION_RESOURCE.ALL);
  });

  it('keeps the catalogue order of the groups and drops a group the table holds no cell of', async () => {
    const { service } = buildService();
    const permissionGroupList = await service.findAll();

    expect(permissionGroupList.map((group) => group.label)).toEqual(['Contacts', 'Topics']);
  });

  it('orders the permissions the way the catalogue does, whatever order the rows arrive in', async () => {
    const { service } = buildService();
    const permissionGroupList = await service.findAll();
    const topicGroup = permissionGroupList.find((group) => group.label === 'Topics');

    expect(topicGroup?.permissionList.map((permission) => permission.action)).toEqual([
      'READ',
      'CREATE',
      'UPDATE',
      'DELETE',
    ]);
  });

  it('drops a permission the table holds no cell for', async () => {
    const { service } = buildService();
    const permissionGroupList = await service.findAll();
    const contactGroup = permissionGroupList.find((group) => group.label === 'Contacts');

    expect(contactGroup?.permissionList).toEqual([
      { action: 'READ', resource: 'CONTACT_SUBMISSION', label: 'View contacts' },
    ]);
  });

  it('labels every permission it returns', async () => {
    const { service } = buildService();
    const permissionGroupList = await service.findAll();

    expect(
      permissionGroupList.every((group) =>
        group.permissionList.every((permission) => permission.label.length > 0),
      ),
    ).toBe(true);
  });

  it('answers with nothing when the table is empty', async () => {
    const { service } = buildService([]);

    expect(await service.findAll()).toEqual([]);
  });
});

describe('PermissionService.syncPermissionCells', () => {
  it('hands the repository the whole cell list the code declares', async () => {
    const { service, replacedWith } = buildService();
    await service.syncPermissionCells();

    expect(replacedWith).toEqual([PERMISSION_CELL_LIST]);
  });
});

describe('PermissionService.assertCellListGrantable', () => {
  it('lets a cell the catalogue offers through', async () => {
    const { service } = buildService();

    await expect(
      service.assertCellListGrantable([
        { action: PERMISSION_ACTION.READ, resource: PERMISSION_RESOURCE.TOPIC },
      ]),
    ).resolves.toBeUndefined();
  });

  it('lets an empty list through, a role that grants nothing', async () => {
    const { service } = buildService();

    await expect(service.assertCellListGrantable([])).resolves.toBeUndefined();
  });

  it('refuses MANAGE ALL, which the wire already refuses', async () => {
    const { service } = buildService();

    await expect(
      service.assertCellListGrantable([
        { action: PERMISSION_ACTION.MANAGE, resource: PERMISSION_RESOURCE.ALL },
      ]),
    ).rejects.toThrow(PermissionNotFoundException);
  });

  it('refuses a cell no row backs, which would otherwise reach the driver as a 500', async () => {
    const { service } = buildService();

    await expect(
      service.assertCellListGrantable([
        { action: PERMISSION_ACTION.CREATE, resource: PERMISSION_RESOURCE.SITE_SETTING },
      ]),
    ).rejects.toThrow(PermissionNotFoundException);
  });

  it('refuses a write cell when READ of the same resource is left out', async () => {
    const { service } = buildService();

    await expect(
      service.assertCellListGrantable([
        { action: PERMISSION_ACTION.UPDATE, resource: PERMISSION_RESOURCE.TOPIC },
      ]),
    ).rejects.toThrow(UserRolePermissionReadRequiredException);
  });

  it('lets a write cell through once READ of the same resource comes with it', async () => {
    const { service } = buildService();

    await expect(
      service.assertCellListGrantable([
        { action: PERMISSION_ACTION.READ, resource: PERMISSION_RESOURCE.TOPIC },
        { action: PERMISSION_ACTION.UPDATE, resource: PERMISSION_RESOURCE.TOPIC },
      ]),
    ).resolves.toBeUndefined();
  });
});
