import { describe, expect, it } from '@jest/globals';
import {
  ACTOR_KIND,
  USER_STATUS,
  type CurrentOperatorResponse,
  type CurrentUserResponse,
} from '@svntravel/contract';

import { hasFullAccess } from './has-full-access';

const buildUser = (isOwner: boolean): CurrentUserResponse => ({
  kind: ACTOR_KIND.USER,
  id: 'user-1',
  email: 'user@example.com',
  fullName: null,
  avatarUrl: null,
  status: USER_STATUS.ACTIVE,
  createdAt: '2026-11-08T00:00:00.000Z',
  userRole: { id: 'user-role-1', isOwner, name: isOwner ? 'Owner' : 'Admin' },
  ability: { permissions: [] },
  auths: [],
});

const buildOperator = (isSuperAdmin: boolean): CurrentOperatorResponse => ({
  kind: ACTOR_KIND.OPERATOR,
  id: 'operator-1',
  email: 'operator@example.com',
  fullName: null,
  isSuperAdmin,
  createdAt: '2026-11-08T00:00:00.000Z',
  ability: { permissions: [] },
});

describe('hasFullAccess', () => {
  it('is true for the Super Admin', () => {
    expect(hasFullAccess(buildOperator(true))).toBe(true);
  });

  it('is false for an Operator who is not the Super Admin', () => {
    expect(hasFullAccess(buildOperator(false))).toBe(false);
  });

  it('is true for a User holding an owner role', () => {
    expect(hasFullAccess(buildUser(true))).toBe(true);
  });

  it('is false for a User holding another role', () => {
    expect(hasFullAccess(buildUser(false))).toBe(false);
  });

  it('is false for no actor', () => {
    expect(hasFullAccess(null)).toBe(false);
  });
});
