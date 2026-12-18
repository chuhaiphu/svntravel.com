'use server';

import type { CreateContactSubmissionRequest } from '@svntravel/contract';
import { refresh } from 'next/cache';

import {
  createContactSubmissionApiPublic,
  deleteContactSubmissionApiPrivate,
} from '@/apis/contact-submission-apis';
import type { ActionResponse } from '@/interfaces/_base-interfaces';

import { executeApi, readClientIpHeader } from './_base';

export async function createContactSubmissionActionPublic(
  input: CreateContactSubmissionRequest,
): Promise<ActionResponse<undefined>> {
  const clientIpHeader = await readClientIpHeader();

  return executeApi(() => createContactSubmissionApiPublic(input, clientIpHeader));
}

export async function deleteContactSubmissionActionPrivate(
  contactSubmissionId: string,
): Promise<ActionResponse<undefined>> {
  const result = await executeApi(() => deleteContactSubmissionApiPrivate(contactSubmissionId));
  if (result.success) refresh();
  return result;
}
