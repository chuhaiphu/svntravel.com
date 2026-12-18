import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from '@jest/globals';
import {
  DEFAULT_USER_ROLE_PERMISSIONS,
  PERMISSION_ACTION,
  PERMISSION_RESOURCE,
  PERMISSION_RESOURCE_PARENT_MAP,
  generatePermissionCellKey,
  generateRequiredPermissionCellList,
} from '@svntravel/permission';

import {
  GRANTABLE_PERMISSION_GROUP_LIST,
  PERMISSION_CELL_LIST,
} from '../src/_common/constants/permission.constant.js';
import { DEFAULT_USER_ROLE_LIST } from '../src/_common/constants/user-role.constant.js';

const cellKeyList = PERMISSION_CELL_LIST.map(generatePermissionCellKey);
const cellKeySet = new Set(cellKeyList);
const cellResourceList = PERMISSION_CELL_LIST.map((cell) => cell.resource);
const cellResourceSet = new Set(cellResourceList);

const grantablePermissionList = GRANTABLE_PERMISSION_GROUP_LIST.flatMap(
  (group) => group.permissionList,
);
const grantableCellKeyList = grantablePermissionList.map(generatePermissionCellKey);
const grantableCellKeySet = new Set(grantableCellKeyList);

const groupLabelByCellKeyMap = new Map<string, string>();
for (const group of GRANTABLE_PERMISSION_GROUP_LIST) {
  for (const permission of group.permissionList) {
    const cellKey = generatePermissionCellKey(permission);
    groupLabelByCellKeyMap.set(cellKey, group.label);
  }
}

const ordinaryDefaultRoleList = DEFAULT_USER_ROLE_LIST.filter((role) => !role.isOwner);

const readFileTextList = (directory: string, isWanted: (entry: string) => boolean): string[] =>
  readdirSync(directory).flatMap((entry) => {
    const path = join(directory, entry);
    if (statSync(path).isDirectory()) return readFileTextList(path, isWanted);
    return isWanted(entry) ? [readFileSync(path, 'utf8')] : [];
  });

const sourceDirectory = join(import.meta.dirname, '../src');
const predicateDirectory = join(sourceDirectory, '_common/utils/predicate');
const serviceFileTextList = readFileTextList(sourceDirectory, (entry) =>
  entry.endsWith('.service.ts'),
);
const predicateFileTextList = readFileTextList(
  predicateDirectory,
  (entry) => entry.endsWith('.ts') && !entry.endsWith('.spec.ts'),
);
const askingFileText = [...serviceFileTextList, ...predicateFileTextList].join('\n');

describe('PERMISSION_CELL_LIST', () => {
  it('names no cell twice', () => {
    expect(cellKeySet.size).toBe(PERMISSION_CELL_LIST.length);
  });

  it('holds every cell a default role is seeded with', () => {
    const defaultCellList = Object.values(DEFAULT_USER_ROLE_PERMISSIONS).flat();
    const defaultCellKeyList = defaultCellList.map(generatePermissionCellKey);

    expect(defaultCellKeyList.filter((cellKey) => !cellKeySet.has(cellKey))).toEqual([]);
  });

  it('names only resources some *.service.ts or decision function asks about', () => {
    const askedResourceList = [...cellResourceSet].filter(
      (resource) => resource !== PERMISSION_RESOURCE.ALL,
    );

    expect(
      askedResourceList.filter(
        (resource) => !askingFileText.includes(`PERMISSION_RESOURCE.${resource}`),
      ),
    ).toEqual([]);
  });
});

describe('GRANTABLE_PERMISSION_GROUP_LIST', () => {
  it('starts every non-owner default role with cells the role editor can show', () => {
    const ordinaryDefaultCellList = ordinaryDefaultRoleList.flatMap((role) => role.cellList);
    const ordinaryDefaultCellKeyList = ordinaryDefaultCellList.map(generatePermissionCellKey);

    expect(ordinaryDefaultCellKeyList.length).toBeGreaterThan(0);
    expect(
      ordinaryDefaultCellKeyList.filter((cellKey) => !grantableCellKeySet.has(cellKey)),
    ).toEqual([]);
  });

  it('starts every non-owner default role with the READ cells its cells require', () => {
    const missingRequiredCellKeyList: string[] = [];

    for (const role of ordinaryDefaultRoleList) {
      const roleCellKeyList = role.cellList.map(generatePermissionCellKey);
      const roleCellKeySet = new Set(roleCellKeyList);

      const requiredCellList = role.cellList.flatMap(generateRequiredPermissionCellList);
      const requiredCellKeyList = requiredCellList.map(generatePermissionCellKey);
      for (const requiredCellKey of requiredCellKeyList) {
        if (!roleCellKeySet.has(requiredCellKey))
          missingRequiredCellKeyList.push(`${role.name} ${requiredCellKey}`);
      }
    }

    expect(missingRequiredCellKeyList).toEqual([]);
  });

  it('offers READ on every resource it names', () => {
    const grantableResourceList = grantablePermissionList.map(
      (permission) => permission.resource,
    );
    const grantableResourceSet = new Set(grantableResourceList);
    const resourceWithoutReadList: string[] = [];

    for (const resource of grantableResourceSet) {
      const readCellKey = generatePermissionCellKey({
        action: PERMISSION_ACTION.READ,
        resource,
      });
      if (!grantableCellKeySet.has(readCellKey)) resourceWithoutReadList.push(resource);
    }

    expect(resourceWithoutReadList).toEqual([]);
  });

  it('names a parent that it offers READ on and that is no part itself', () => {
    const invalidParentResourceList: string[] = [];

    for (const parentResource of Object.values(PERMISSION_RESOURCE_PARENT_MAP)) {
      if (!parentResource) continue;

      const parentReadCellKey = generatePermissionCellKey({
        action: PERMISSION_ACTION.READ,
        resource: parentResource,
      });
      const isParentReadGrantable = grantableCellKeySet.has(parentReadCellKey);
      const isParentAPart = PERMISSION_RESOURCE_PARENT_MAP[parentResource] !== undefined;

      if (!isParentReadGrantable || isParentAPart)
        invalidParentResourceList.push(parentResource);
    }

    expect(invalidParentResourceList).toEqual([]);
  });

  it('puts a part in the same group as its parent', () => {
    const strayCellKeyList: string[] = [];

    for (const permission of grantablePermissionList) {
      const parentResource = PERMISSION_RESOURCE_PARENT_MAP[permission.resource];
      if (!parentResource) continue;

      const cellKey = generatePermissionCellKey(permission);
      const parentReadCellKey = generatePermissionCellKey({
        action: PERMISSION_ACTION.READ,
        resource: parentResource,
      });
      const groupLabel = groupLabelByCellKeyMap.get(cellKey);
      const parentGroupLabel = groupLabelByCellKeyMap.get(parentReadCellKey);

      if (groupLabel !== parentGroupLabel) strayCellKeyList.push(cellKey);
    }

    expect(strayCellKeyList).toEqual([]);
  });

  it('holds no empty group, and no group or permission label twice', () => {
    const emptyGroupList = GRANTABLE_PERMISSION_GROUP_LIST.filter(
      (group) => group.permissionList.length === 0,
    );
    const groupLabelList = GRANTABLE_PERMISSION_GROUP_LIST.map((group) => group.label);
    const groupLabelSet = new Set(groupLabelList);
    const permissionLabelList = grantablePermissionList.map((permission) => permission.label);
    const permissionLabelSet = new Set(permissionLabelList);

    expect(emptyGroupList).toEqual([]);
    expect(groupLabelSet.size).toBe(groupLabelList.length);
    expect(permissionLabelSet.size).toBe(permissionLabelList.length);
  });
});

describe('DEFAULT_USER_ROLE_LIST', () => {
  it('declares exactly one owner role', () => {
    expect(DEFAULT_USER_ROLE_LIST.filter((defaultRole) => defaultRole.isOwner)).toHaveLength(1);
  });

  it('seeds the default Owner role with no cell, since its flag grants every permission', () => {
    const ownerRole = DEFAULT_USER_ROLE_LIST.find((defaultRole) => defaultRole.isOwner);

    expect(ownerRole?.cellList).toEqual([]);
  });
});
