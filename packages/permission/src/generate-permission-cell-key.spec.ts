import { describe, expect, it } from '@jest/globals';

import { generatePermissionCellKey } from './generate-permission-cell-key.js';
import { PERMISSION_ACTION, PERMISSION_RESOURCE } from './permission.constant.js';

describe('generatePermissionCellKey', () => {
  it('spells a cell the way /auth/user/me spells a permission', () => {
    const cellKey = generatePermissionCellKey({
      action: PERMISSION_ACTION.READ,
      resource: PERMISSION_RESOURCE.SERVICE,
    });

    expect(cellKey).toBe('READ:SERVICE');
  });
});
