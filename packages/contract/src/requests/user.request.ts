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
} from './zod-schemas/user.schema.js';

export type CreateUserRequest = z.infer<typeof createUserSchema>;
export type ChangeUserEmailRequest = z.infer<typeof changeUserEmailSchema>;
export type ResetUserPasswordRequest = z.infer<typeof resetUserPasswordSchema>;
export type UpdateUserProfileRequest = z.infer<typeof updateUserProfileSchema>;
export type AssignUserRoleRequest = z.infer<typeof assignUserRoleSchema>;
export type UserFilterRequest = z.infer<typeof userFilterSchema>;
export type CreateUserRoleRequest = z.infer<typeof createUserRoleSchema>;
export type UpdateUserRoleRequest = z.infer<typeof updateUserRoleSchema>;
