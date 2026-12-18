import { describe, expect, it } from '@jest/globals';

import { generateRequiredPermissionCellList } from './generate-required-permission-cell-list.js';
import { PERMISSION_ACTION, PERMISSION_RESOURCE } from './permission.constant.js';

const { CREATE, READ, UPDATE } = PERMISSION_ACTION;
const { MENU, TOPIC, USER, USER_ROLE } = PERMISSION_RESOURCE;

describe('generateRequiredPermissionCellList', () => {
  it('requires nothing for READ of a whole resource', () => {
    const requiredCellList = generateRequiredPermissionCellList({
      action: READ,
      resource: TOPIC,
    });

    expect(requiredCellList).toEqual([]);
  });

  it('requires READ of the same resource for a write cell', () => {
    const requiredCellList = generateRequiredPermissionCellList({
      action: UPDATE,
      resource: MENU,
    });

    expect(requiredCellList).toEqual([{ action: READ, resource: MENU }]);
  });

  it('requires READ USER_ROLE besides for CREATE USER, whose form picks a role', () => {
    const requiredCellList = generateRequiredPermissionCellList({
      action: CREATE,
      resource: USER,
    });

    expect(requiredCellList).toEqual([
      { action: READ, resource: USER },
      { action: READ, resource: USER_ROLE },
    ]);
  });

  it('requires READ of the same resource alone for UPDATE USER', () => {
    const requiredCellList = generateRequiredPermissionCellList({
      action: UPDATE,
      resource: USER,
    });

    expect(requiredCellList).toEqual([{ action: READ, resource: USER }]);
  });
});
