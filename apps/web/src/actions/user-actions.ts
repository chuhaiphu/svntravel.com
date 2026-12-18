'use server';

import type {
  AssignUserRoleRequest,
  ChangeUserEmailRequest,
  CreateUserRequest,
  ResetUserPasswordRequest,
  UpdateUserProfileRequest,
  UserResponse,
} from '@svntravel/contract';
import { refresh } from 'next/cache';

import {
  assignUserRoleApiPrivate,
  changeUserEmailApiPrivate,
  createUserApiPrivate,
  deleteUserApiPrivate,
  disableUserApiPrivate,
  enableUserApiPrivate,
  resetUserPasswordApiPrivate,
  updateUserApiPrivate,
} from '@/apis/user-apis';
import type { ActionResponse } from '@/interfaces/_base-interfaces';

import { executeApi } from './_base';

export async function createUserActionPrivate(
  input: CreateUserRequest,
): Promise<ActionResponse<UserResponse>> {
  const result = await executeApi(() => createUserApiPrivate(input));

  if (result.success) refresh();

  return result;
}

export async function updateUserActionPrivate(
  userId: string,
  input: UpdateUserProfileRequest,
): Promise<ActionResponse<undefined>> {
  const result = await executeApi(() => updateUserApiPrivate(userId, input));

  if (result.success) refresh();

  return result;
}

export async function assignUserRoleActionPrivate(
  userId: string,
  input: AssignUserRoleRequest,
): Promise<ActionResponse<undefined>> {
  const result = await executeApi(() => assignUserRoleApiPrivate(userId, input));

  if (result.success) refresh();

  return result;
}

export async function changeUserEmailActionPrivate(
  userId: string,
  input: ChangeUserEmailRequest,
): Promise<ActionResponse<undefined>> {
  const result = await executeApi(() => changeUserEmailApiPrivate(userId, input));

  if (result.success) refresh();

  return result;
}

export async function resetUserPasswordActionPrivate(
  userId: string,
  input: ResetUserPasswordRequest,
): Promise<ActionResponse<undefined>> {
  return executeApi(() => resetUserPasswordApiPrivate(userId, input));
}

export async function deleteUserActionPrivate(
  userId: string,
): Promise<ActionResponse<undefined>> {
  const result = await executeApi(() => deleteUserApiPrivate(userId));

  if (result.success) refresh();

  return result;
}

export async function disableUserActionPrivate(
  userId: string,
): Promise<ActionResponse<undefined>> {
  const result = await executeApi(() => disableUserApiPrivate(userId));

  if (result.success) refresh();

  return result;
}

export async function enableUserActionPrivate(
  userId: string,
): Promise<ActionResponse<undefined>> {
  const result = await executeApi(() => enableUserApiPrivate(userId));

  if (result.success) refresh();

  return result;
}
