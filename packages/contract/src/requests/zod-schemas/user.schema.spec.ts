import { describe, expect, it } from '@jest/globals';
import { PERMISSION_ACTION, PERMISSION_RESOURCE } from '@svntravel/permission';
import type { z } from 'zod';

import {
  assignUserRoleSchema,
  changeUserEmailSchema,
  createUserRoleSchema,
  createUserSchema,
  resetUserPasswordSchema,
  updateUserProfileSchema,
  updateUserRoleSchema,
  userFilterSchema,
} from './user.schema.js';
import { PASSWORD_MAX_LENGTH } from '../../constants/auth.constant.js';

const CREATE_USER_INPUT = {
  email: 'mai@svntravel.com',
  password: 'Jena@2026',
  fullName: 'Nguyễn Thị Mai',
  userRoleId: 'role-editor',
};

const READ_TOPIC_CELL = { action: PERMISSION_ACTION.READ, resource: PERMISSION_RESOURCE.TOPIC };

const firstIssueMessage = (result: z.ZodSafeParseResult<unknown>) =>
  result.success ? undefined : result.error.issues[0].message;

const firstIssuePath = (result: z.ZodSafeParseResult<unknown>) =>
  result.success ? [] : result.error.issues[0].path;

describe('createUserSchema', () => {
  it.each([
    ['fullName', '   ', 'Enter a full name'],
    ['userRoleId', '', 'Select a role'],
    ['email', 'mai@', 'Enter an email address in the correct format'],
    ['password', 'Jena@26', 'Password must be 8 characters or more'],
  ])('answers %s sent as %p', (field, value, message) => {
    const result = createUserSchema.safeParse({ ...CREATE_USER_INPUT, [field]: value });

    expect(firstIssueMessage(result)).toBe(message);
  });

  it('accepts a user with no full name', () => {
    const result = createUserSchema.safeParse({ ...CREATE_USER_INPUT, fullName: null });

    expect(result.success).toBe(true);
  });

  it('takes a password at its ceiling and refuses one character more', () => {
    const passwordAtCeiling = 'a'.repeat(PASSWORD_MAX_LENGTH);
    const resultAtCeiling = createUserSchema.safeParse({
      ...CREATE_USER_INPUT,
      password: passwordAtCeiling,
    });
    const resultPastCeiling = createUserSchema.safeParse({
      ...CREATE_USER_INPUT,
      password: `${passwordAtCeiling}a`,
    });

    expect(resultAtCeiling.success).toBe(true);
    expect(firstIssueMessage(resultPastCeiling)).toBe(
      'Password must be 64 characters or fewer',
    );
  });
});

describe('changeUserEmailSchema', () => {
  it('asks for an email in the correct format', () => {
    const result = changeUserEmailSchema.safeParse({ email: 'mai@' });

    expect(firstIssueMessage(result)).toBe('Enter an email address in the correct format');
  });
});

describe('resetUserPasswordSchema', () => {
  it.each([
    ['newPassword', 'Jena@26', 'Password must be 8 characters or more'],
    ['currentPassword', '', 'Enter your current password'],
  ])('answers %s sent as %p', (field, value, message) => {
    const result = resetUserPasswordSchema.safeParse({
      newPassword: 'Jena@2027',
      currentPassword: 'Jena@2026',
      [field]: value,
    });

    expect(firstIssueMessage(result)).toBe(message);
  });
});

describe('updateUserProfileSchema', () => {
  it('asks for a full name sent empty, as the create body does', () => {
    const result = updateUserProfileSchema.safeParse({ fullName: '   ' });

    expect(firstIssueMessage(result)).toBe('Enter a full name');
  });

  it('clears the full name and the avatar with null', () => {
    const result = updateUserProfileSchema.safeParse({ fullName: null, avatarUrl: null });

    expect(result.success && result.data).toEqual({ fullName: null, avatarUrl: null });
  });

  it('rejects an avatar that is not a URL', () => {
    expect(updateUserProfileSchema.safeParse({ avatarUrl: 'avatar.jpg' }).success).toBe(false);
  });
});

describe('assignUserRoleSchema', () => {
  it('asks for a role', () => {
    const result = assignUserRoleSchema.safeParse({ userRoleId: '' });

    expect(firstIssueMessage(result)).toBe('Select a role');
  });
});

describe('userFilterSchema', () => {
  it.each(['email', 'createdAt', 'fullName'])('sorts by %p', (sortBy) => {
    expect(userFilterSchema.safeParse({ sortBy }).success).toBe(true);
  });

  it('rejects a status outside the list', () => {
    expect(userFilterSchema.safeParse({ status: 'LOCKED' }).success).toBe(false);
  });
});

describe('createUserRoleSchema — the permission cells', () => {
  it('refuses MANAGE ALL, which no request grants', () => {
    const result = createUserRoleSchema.safeParse({
      name: 'Editor',
      isOwner: false,
      permissionCellList: [
        { action: PERMISSION_ACTION.MANAGE, resource: PERMISSION_RESOURCE.ALL },
      ],
    });

    expect(firstIssuePath(result)).toEqual(['permissionCellList', 0, 'action']);
  });

  it('refuses the same cell twice', () => {
    const result = createUserRoleSchema.safeParse({
      name: 'Editor',
      isOwner: false,
      permissionCellList: [READ_TOPIC_CELL, READ_TOPIC_CELL],
    });

    expect(firstIssueMessage(result)).toBe('Select each permission only once');
  });

  it('accepts an empty list, a role that grants nothing', () => {
    const result = createUserRoleSchema.safeParse({
      name: 'Editor',
      isOwner: false,
      permissionCellList: [],
    });

    expect(result.success).toBe(true);
  });
});

describe('createUserRoleSchema and updateUserRoleSchema — the Owner flag', () => {
  it('asks whether a new role is an owner role', () => {
    const result = createUserRoleSchema.safeParse({ name: 'Editor', permissionCellList: [] });

    expect(firstIssuePath(result)).toEqual(['isOwner']);
  });

  it('accepts an owner role', () => {
    const result = createUserRoleSchema.safeParse({
      name: 'Co-owner',
      isOwner: true,
      permissionCellList: [],
    });

    expect(result.success).toBe(true);
  });

  it('lets an update leave the flag out', () => {
    expect(updateUserRoleSchema.safeParse({ name: 'Senior Editor' }).success).toBe(true);
  });
});
