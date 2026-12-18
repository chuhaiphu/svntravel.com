'use server';

import type {
  CreateUserRoleRequest,
  UpdateUserRoleRequest,
  UserRoleResponse,
} from '@svntravel/contract';
import { refresh } from 'next/cache';

import {
  createUserRoleApiPrivate,
  deleteUserRoleApiPrivate,
  updateUserRoleApiPrivate,
} from '@/apis/user-role-apis';
import type { ActionResponse } from '@/interfaces/_base-interfaces';

import { executeApi } from './_base';

export async function createUserRoleActionPrivate(
  input: CreateUserRoleRequest,
): Promise<ActionResponse<UserRoleResponse>> {
  const result = await executeApi(() => createUserRoleApiPrivate(input));

  if (result.success) refresh();

  return result;
}

export async function updateUserRoleActionPrivate(
  userRoleId: string,
  input: UpdateUserRoleRequest,
): Promise<ActionResponse<UserRoleResponse>> {
  const result = await executeApi(() => updateUserRoleApiPrivate(userRoleId, input));

  if (result.success) refresh();

  return result;
}

export async function deleteUserRoleActionPrivate(
  userRoleId: string,
): Promise<ActionResponse<undefined>> {
  const result = await executeApi(() => deleteUserRoleApiPrivate(userRoleId));

  if (result.success) refresh();

  return result;
}
