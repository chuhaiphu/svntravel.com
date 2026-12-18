import { describe, expect, it } from '@jest/globals';
import { PERMISSION_ACTION, PERMISSION_RESOURCE } from '@svntravel/permission';

import type { Access } from '#src/_common/constants/access.constant.js';

import { isSiteActionAllowed } from './is-site-action-allowed.js';

const { READ, UPDATE } = PERMISSION_ACTION;
const { MENU } = PERMISSION_RESOURCE;

const buildAccess = (cellKeyList: string[]): Access => ({
  grantedCellKeySet: new Set(cellKeyList),
});

describe('isSiteActionAllowed', () => {
  it('allows a cell the role holds', () => {
    const access = buildAccess(['READ:MENU']);

    expect(isSiteActionAllowed(access, READ, MENU)).toBe(true);
  });

  it('refuses a cell the role does not hold', () => {
    const access = buildAccess(['READ:MENU']);

    expect(isSiteActionAllowed(access, UPDATE, MENU)).toBe(false);
  });
});
