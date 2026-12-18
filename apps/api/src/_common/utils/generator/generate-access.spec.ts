import { describe, expect, it } from '@jest/globals';
import { PERMISSION_ACTION, PERMISSION_RESOURCE } from '@svntravel/permission';

import { generateAccess } from './generate-access.js';

describe('generateAccess', () => {
  it('writes MANAGE out into every action, and ALL into every resource', () => {
    const { grantedCellKeySet: topicCellKeySet } = generateAccess([
      { action: PERMISSION_ACTION.MANAGE, resource: PERMISSION_RESOURCE.TOPIC },
    ]);
    const { grantedCellKeySet: ownerCellKeySet } = generateAccess([
      { action: PERMISSION_ACTION.MANAGE, resource: PERMISSION_RESOURCE.ALL },
    ]);

    expect([...topicCellKeySet]).toEqual([
      'CREATE:TOPIC',
      'READ:TOPIC',
      'UPDATE:TOPIC',
      'DELETE:TOPIC',
    ]);
    expect(ownerCellKeySet.has('UPDATE:SMTP_SETTING')).toBe(true);
    expect(ownerCellKeySet.has('MANAGE:ALL')).toBe(false);
  });
});
