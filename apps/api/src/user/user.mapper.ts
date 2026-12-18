import type { EmbeddedUserResponse, UserResponse, UserRoleResponse } from '@svntravel/contract';

import type { StorageService } from '#src/storage/storage.service.js';

import type { UserRolePayload } from './repositories/user-role.payload.js';
import type {
  AuthorPayload,
  EmbeddedUserPayload,
  UserPayload,
} from './repositories/user.payload.js';

export const toEmbeddedUserResponse = (
  user: EmbeddedUserPayload,
  storageService: StorageService,
): EmbeddedUserResponse => ({
  id: user.id,
  email: user.email,
  fullName: user.fullName,
  avatarUrl: user.avatarKey ? storageService.getPublicUrl(user.avatarKey) : null,
  status: user.status,
});

export const toAuthorResponse = (
  author: AuthorPayload | null,
): Pick<EmbeddedUserResponse, 'id' | 'email' | 'fullName'> | null =>
  author ? { id: author.id, email: author.email, fullName: author.fullName } : null;

export const toUserResponse = (
  user: UserPayload,
  storageService: StorageService,
): UserResponse => ({
  ...toEmbeddedUserResponse(user, storageService),
  createdAt: user.createdAt,
  userRole: user.userRole,
});

export const toUserRoleResponse = (userRole: UserRolePayload): UserRoleResponse => ({
  id: userRole.id,
  isOwner: userRole.isOwner,
  name: userRole.name,
  description: userRole.description,
  permissionCellList: userRole.permissionCellList,
  meta: { userCount: userRole.userCount },
});
