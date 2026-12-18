import { z } from 'zod';

import { PASSWORD_MAX_LENGTH } from '../../constants/auth.constant.js';

export const signInSchema = z.strictObject({
  email: z.email({ error: 'Enter an email address in the correct format' }),
  password: z.string().min(1, { error: 'Enter your password' }).max(PASSWORD_MAX_LENGTH),
});

const bodyRefreshTokenField = z.string().trim().min(1).optional();

export const refreshSchema = z.strictObject({ refreshToken: bodyRefreshTokenField });
export const logoutSchema = z.strictObject({ refreshToken: bodyRefreshTokenField });

export const forgotPasswordSchema = z.strictObject({
  email: z.email({ error: 'Enter an email address in the correct format' }),
});

const newPasswordField = z
  .string()
  .min(8, { error: 'Password must be 8 characters or more' })
  .max(PASSWORD_MAX_LENGTH, {
    error: `Password must be ${PASSWORD_MAX_LENGTH} characters or fewer`,
  });

export const resetPasswordLinkSchema = z.strictObject({
  token: z.string().min(1),
  newPassword: newPasswordField,
});

export const changePasswordSchema = z.strictObject({
  currentPassword: z
    .string()
    .min(1, { error: 'Enter your current password' })
    .max(PASSWORD_MAX_LENGTH),
  newPassword: newPasswordField,
});

export const requestEmailChangeSchema = z.strictObject({
  email: z.email({ error: 'Enter an email address in the correct format' }),
  currentPassword: z
    .string()
    .min(1, { error: 'Enter your current password' })
    .max(PASSWORD_MAX_LENGTH),
});

export const confirmEmailChangeSchema = z.strictObject({
  code: z.string().regex(/^\d{6}$/, { error: 'Code must be 6 digits' }),
});
