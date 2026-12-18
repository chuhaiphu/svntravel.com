import { describe, expect, it } from '@jest/globals';

import { DEFAULT_USER_ROLE_PERMISSIONS } from './default-user-role-permissions.js';
import { generatePermissionCellKey } from './generate-permission-cell-key.js';
import {
  ACTION_LIST_EXCLUDING_MANAGE,
  PERMISSION_ACTION,
  PERMISSION_RESOURCE,
  RESOURCE_LIST_EXCLUDING_ALL,
} from './permission.constant.js';

describe('the two axes', () => {
  it('spells every action key the same as its value', () => {
    for (const [key, value] of Object.entries(PERMISSION_ACTION)) {
      expect(key).toBe(value);
    }
  });

  it('spells every resource key the same as its value', () => {
    for (const [key, value] of Object.entries(PERMISSION_RESOURCE)) {
      expect(key).toBe(value);
    }
  });
});

describe('the grantable subset', () => {
  it('leaves MANAGE out of the actions a role screen may tick', () => {
    expect(ACTION_LIST_EXCLUDING_MANAGE).not.toContain(PERMISSION_ACTION.MANAGE);
    expect(ACTION_LIST_EXCLUDING_MANAGE).toHaveLength(4);
  });

  it('leaves ALL out of the resources a role screen may tick', () => {
    expect(RESOURCE_LIST_EXCLUDING_ALL).not.toContain(PERMISSION_RESOURCE.ALL);
    expect(RESOURCE_LIST_EXCLUDING_ALL).toHaveLength(10);
  });
});

describe('the default matrix', () => {
  it('gives the admin template no cell over USER or USER_ROLE', () => {
    const accountResourceList: string[] = [
      PERMISSION_RESOURCE.USER,
      PERMISSION_RESOURCE.USER_ROLE,
    ];

    expect(
      DEFAULT_USER_ROLE_PERMISSIONS.ADMIN.filter((cell) =>
        accountResourceList.includes(cell.resource),
      ),
    ).toEqual([]);
  });

  it('starts the admin template with grantable cells only', () => {
    for (const cell of DEFAULT_USER_ROLE_PERMISSIONS.ADMIN) {
      expect(ACTION_LIST_EXCLUDING_MANAGE).toContain(cell.action);
      expect(RESOURCE_LIST_EXCLUDING_ALL).toContain(cell.resource);
    }
  });

  it('never lists the same cell twice for one template', () => {
    for (const cellList of Object.values(DEFAULT_USER_ROLE_PERMISSIONS)) {
      const cellKeyList = cellList.map(generatePermissionCellKey);
      const cellKeySet = new Set(cellKeyList);
      expect(cellKeySet.size).toBe(cellList.length);
    }
  });

  it('rests every write cell of a template on the READ cell of its row', () => {
    for (const cellList of Object.values(DEFAULT_USER_ROLE_PERMISSIONS)) {
      const cellKeyList = cellList.map(generatePermissionCellKey);
      const cellKeySet = new Set(cellKeyList);

      for (const cell of cellList) {
        if (
          cell.action === PERMISSION_ACTION.READ ||
          cell.action === PERMISSION_ACTION.MANAGE
        ) {
          continue;
        }

        const readCellKey = generatePermissionCellKey({
          action: PERMISSION_ACTION.READ,
          resource: cell.resource,
        });
        expect(cellKeySet.has(readCellKey)).toBe(true);
      }
    }
  });
});
