import { generatePermissionCellKey } from '@svntravel/permission';
import { z } from 'zod';

import {
  generateSortParam,
  paginationParamSchema,
  searchParamSchema,
} from './_shared/collection-param.schema.js';
import { permissionCellSchema } from './permission.schema.js';
import { PASSWORD_MAX_LENGTH } from '../../constants/auth.constant.js';
import { USER_STATUS } from '../../constants/user.constant.js';
import { hasUniqueItemList } from '../utils/has-unique-item-list.js';

const userWriteFieldSchema = {
  fullName: z.string().trim().min(1, { error: 'Enter a full name' }).nullish(),
  userRoleId: z.string().min(1, { error: 'Select a role' }),
};

const userEmailField = z.email({ error: 'Enter an email address in the correct format' });
const newPasswordField = z
  .string()
  .min(8, { error: 'Password must be 8 characters or more' })
  .max(PASSWORD_MAX_LENGTH, {
    error: `Password must be ${PASSWORD_MAX_LENGTH} characters or fewer`,
  });

export const createUserSchema = z.strictObject({
  ...userWriteFieldSchema,
  email: userEmailField,
  password: newPasswordField,
});

export const changeUserEmailSchema = z.strictObject({
  email: userEmailField,
});

export const resetUserPasswordSchema = z.strictObject({
  newPassword: newPasswordField,
  currentPassword: z
    .string()
    .min(1, { error: 'Enter your current password' })
    .max(PASSWORD_MAX_LENGTH),
});

export const updateUserProfileSchema = z.strictObject({
  fullName: userWriteFieldSchema.fullName,
  avatarUrl: z.url().nullish(),
});

export const assignUserRoleSchema = z.strictObject({
  userRoleId: userWriteFieldSchema.userRoleId,
});

export const userFilterSchema = z.strictObject({
  ...paginationParamSchema,
  ...searchParamSchema,
  ...generateSortParam(['email', 'createdAt', 'fullName']),
  userRoleId: z.string().min(1).optional(),
  status: z.enum(USER_STATUS).optional(),
});

const userRoleFields = z.strictObject({
  name: z.string({ error: 'Enter a name' }).trim().min(1, { error: 'Enter a name' }),
  description: z.string().trim().min(1, { error: 'Enter a description' }).nullish(),
  isOwner: z.boolean(),
  permissionCellList: z
    .array(permissionCellSchema)
    .refine((cellList) => hasUniqueItemList(cellList.map(generatePermissionCellKey)), {
      error: 'Select each permission only once',
    }),
});

export const createUserRoleSchema = userRoleFields;

export const updateUserRoleSchema = userRoleFields.partial();
