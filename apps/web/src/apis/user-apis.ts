import {
  PAGE_SIZE_MAX,
  type AssignUserRoleRequest,
  type ChangeUserEmailRequest,
  type CreateUserRequest,
  type HttpResponse,
  type PaginatedResponse,
  type ResetUserPasswordRequest,
  type UpdateUserProfileRequest,
  type UserFilterRequest,
  type UserResponse,
} from '@svntravel/contract';

import { generateFilterQueryString } from '@/utils/generator/generate-filter-query-string';

import { apiPrivate } from './_base';

export async function getUsersApiPrivate(filter: UserFilterRequest) {
  const queryString = generateFilterQueryString({ ...filter });
  return apiPrivate<PaginatedResponse<UserResponse>>(`/cms/users${queryString}`, {
    method: 'GET',
  });
}

export async function getAllUsersApiPrivate(
  filter?: UserFilterRequest,
): Promise<HttpResponse<UserResponse[]>> {
  const firstPageResponse = await getUsersApiPrivate({
    ...filter,
    page: 1,
    limit: PAGE_SIZE_MAX,
  });
  if (!firstPageResponse.data) return { ...firstPageResponse, data: undefined };

  const { items, meta } = firstPageResponse.data;
  if (meta.totalPages <= 1) return { ...firstPageResponse, data: items };

  const restPageResponseList = await Promise.all(
    Array.from({ length: meta.totalPages - 1 }, (_, index) =>
      getUsersApiPrivate({ ...filter, page: index + 2, limit: PAGE_SIZE_MAX }),
    ),
  );
  const failedPageResponse = restPageResponseList.find((pageResponse) => !pageResponse.data);
  if (failedPageResponse) return { ...failedPageResponse, data: undefined };

  return {
    ...firstPageResponse,
    data: [
      items,
      ...restPageResponseList.map((pageResponse) => pageResponse.data?.items ?? []),
    ].flat(),
  };
}

export async function getUserApiPrivate(userId: string) {
  return apiPrivate<UserResponse>(`/cms/users/${userId}`, { method: 'GET' });
}

export async function createUserApiPrivate(input: CreateUserRequest) {
  return apiPrivate<UserResponse>('/cms/users', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export async function updateUserApiPrivate(userId: string, input: UpdateUserProfileRequest) {
  return apiPrivate<undefined>(`/cms/users/${userId}`, {
    method: 'PATCH',
    body: JSON.stringify(input),
  });
}

export async function assignUserRoleApiPrivate(userId: string, input: AssignUserRoleRequest) {
  return apiPrivate<undefined>(`/cms/users/${userId}/role`, {
    method: 'PUT',
    body: JSON.stringify(input),
  });
}

export async function changeUserEmailApiPrivate(userId: string, input: ChangeUserEmailRequest) {
  return apiPrivate<undefined>(`/cms/users/${userId}/change-email`, {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export async function resetUserPasswordApiPrivate(
  userId: string,
  input: ResetUserPasswordRequest,
) {
  return apiPrivate<undefined>(`/cms/users/${userId}/reset-password`, {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export async function deleteUserApiPrivate(userId: string) {
  return apiPrivate<undefined>(`/cms/users/${userId}`, { method: 'DELETE' });
}

export async function disableUserApiPrivate(userId: string) {
  return apiPrivate<undefined>(`/cms/users/${userId}/disable`, { method: 'POST' });
}

export async function enableUserApiPrivate(userId: string) {
  return apiPrivate<undefined>(`/cms/users/${userId}/enable`, { method: 'POST' });
}
