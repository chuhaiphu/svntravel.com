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
} from './zod-schemas/auth.schema.js';

export type SignInRequest = z.infer<typeof signInSchema>;
export type RefreshRequest = z.infer<typeof refreshSchema>;
export type LogoutRequest = z.infer<typeof logoutSchema>;
export type ForgotPasswordRequest = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordLinkRequest = z.infer<typeof resetPasswordLinkSchema>;
export type ChangePasswordRequest = z.infer<typeof changePasswordSchema>;
export type RequestEmailChangeRequest = z.infer<typeof requestEmailChangeSchema>;
export type ConfirmEmailChangeRequest = z.infer<typeof confirmEmailChangeSchema>;
