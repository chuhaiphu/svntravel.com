'use server';

import type {
  CustomTourRequestResponse,
  UpdateCustomTourRequestRequest,
} from '@svntravel/contract';
import { refresh } from 'next/cache';

import {
  deleteCustomTourRequestApiPrivate,
  updateCustomTourRequestApiPrivate,
} from '@/apis/custom-tour-request-apis';
import type { ActionResponse } from '@/interfaces/_base-interfaces';

import { executeApi } from './_base';

export async function updateCustomTourRequestActionPrivate(
  customTourRequestId: string,
  input: UpdateCustomTourRequestRequest,
): Promise<ActionResponse<CustomTourRequestResponse>> {
  const result = await executeApi(() =>
    updateCustomTourRequestApiPrivate(customTourRequestId, input),
  );
  if (result.success) refresh();
  return result;
}

export async function deleteCustomTourRequestActionPrivate(
  customTourRequestId: string,
): Promise<ActionResponse<undefined>> {
  const result = await executeApi(() => deleteCustomTourRequestApiPrivate(customTourRequestId));
  if (result.success) refresh();
  return result;
}
