import { describe, expect, it } from '@jest/globals';
import type { z } from 'zod';

import {
  changePasswordSchema,
  confirmEmailChangeSchema,
  forgotPasswordSchema,
  logoutSchema,
  refreshSchema,
  requestEmailChangeSchema,
  resetPasswordLinkSchema,
  signInSchema,
} from './auth.schema.js';

const SIGN_IN_INPUT = { email: 'mai@svntravel.com', password: 'Jena@2026' };

const CHANGE_PASSWORD_INPUT = { currentPassword: 'Jena@2026', newPassword: 'Jena@2027' };

const REQUEST_EMAIL_CHANGE_INPUT = {
  email: 'mai.nguyen@svntravel.com',
  currentPassword: 'Jena@2026',
};

const firstIssueMessage = (result: z.ZodSafeParseResult<unknown>) =>
  result.success ? undefined : result.error.issues[0].message;

describe('signInSchema', () => {
  it.each([
    ['email', 'mai@', 'Enter an email address in the correct format'],
    ['password', '', 'Enter your password'],
  ])('answers %s sent as %p', (field, value, message) => {
    const result = signInSchema.safeParse({ ...SIGN_IN_INPUT, [field]: value });

    expect(firstIssueMessage(result)).toBe(message);
  });

  it('accepts an email and a password', () => {
    expect(signInSchema.safeParse(SIGN_IN_INPUT).success).toBe(true);
  });
});

describe.each([
  ['refreshSchema', refreshSchema],
  ['logoutSchema', logoutSchema],
])('%s', (_name, schema) => {
  it.each([
    ['a refresh token', { refreshToken: 'refresh-token' }],
    ['an empty body', {}],
  ])('accepts %s', (_case, input) => {
    expect(schema.safeParse(input).success).toBe(true);
  });

  it.each([
    ['a blank refresh token', { refreshToken: '   ' }],
    ['an unknown field', { refreshToken: 'refresh-token', userId: 'user-1' }],
    ['no body', undefined],
  ])('rejects %s', (_case, input) => {
    expect(schema.safeParse(input).success).toBe(false);
  });
});

describe('forgotPasswordSchema', () => {
  it('asks for an email in the correct format', () => {
    const result = forgotPasswordSchema.safeParse({ email: 'mai' });

    expect(firstIssueMessage(result)).toBe('Enter an email address in the correct format');
  });
});

describe('resetPasswordLinkSchema', () => {
  it('rejects a new password shorter than 8 characters', () => {
    const result = resetPasswordLinkSchema.safeParse({
      token: 'reset-token',
      newPassword: 'Jena@26',
    });

    expect(firstIssueMessage(result)).toBe('Password must be 8 characters or more');
  });

  it('accepts a new password of 8 characters', () => {
    const result = resetPasswordLinkSchema.safeParse({
      token: 'reset-token',
      newPassword: 'Jena@202',
    });

    expect(result.success).toBe(true);
  });
});

describe('changePasswordSchema', () => {
  it.each([
    ['currentPassword', '', 'Enter your current password'],
    ['newPassword', 'Jena@26', 'Password must be 8 characters or more'],
  ])('answers %s sent as %p', (field, value, message) => {
    const result = changePasswordSchema.safeParse({ ...CHANGE_PASSWORD_INPUT, [field]: value });

    expect(firstIssueMessage(result)).toBe(message);
  });
});

describe('requestEmailChangeSchema', () => {
  it.each([
    ['email', 'mai@', 'Enter an email address in the correct format'],
    ['currentPassword', '', 'Enter your current password'],
  ])('answers %s sent as %p', (field, value, message) => {
    const result = requestEmailChangeSchema.safeParse({
      ...REQUEST_EMAIL_CHANGE_INPUT,
      [field]: value,
    });

    expect(firstIssueMessage(result)).toBe(message);
  });
});

describe('confirmEmailChangeSchema', () => {
  it.each(['12345', '1234567', '12345a'])('rejects the code %p', (code) => {
    const result = confirmEmailChangeSchema.safeParse({ code });

    expect(firstIssueMessage(result)).toBe('Code must be 6 digits');
  });

  it('accepts a code of 6 digits', () => {
    expect(confirmEmailChangeSchema.safeParse({ code: '048216' }).success).toBe(true);
  });
});
