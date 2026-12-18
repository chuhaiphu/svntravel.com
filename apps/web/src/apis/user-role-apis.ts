import type {
  CreateUserRoleRequest,
  UpdateUserRoleRequest,
  UserRoleResponse,
} from '@svntravel/contract';

import { apiPrivate } from './_base';

export async function getUserRolesApiPrivate() {
  return apiPrivate<UserRoleResponse[]>('/cms/user-roles', { method: 'GET' });
}

export async function createUserRoleApiPrivate(input: CreateUserRoleRequest) {
  return apiPrivate<UserRoleResponse>('/cms/user-roles', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export async function updateUserRoleApiPrivate(
  userRoleId: string,
  input: UpdateUserRoleRequest,
) {
  return apiPrivate<UserRoleResponse>(`/cms/user-roles/${userRoleId}`, {
    method: 'PATCH',
    body: JSON.stringify(input),
  });
}

export async function deleteUserRoleApiPrivate(userRoleId: string) {
  return apiPrivate<undefined>(`/cms/user-roles/${userRoleId}`, { method: 'DELETE' });
}
