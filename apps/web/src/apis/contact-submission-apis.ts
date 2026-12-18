import type {
  CreateContactSubmissionRequest,
  ContactSubmissionFilterRequest,
  ContactSubmissionResponse,
  PaginatedResponse,
} from '@svntravel/contract';

import { generateFilterQueryString } from '@/utils/generator/generate-filter-query-string';

import { apiPrivate, apiPublic } from './_base';

export async function createContactSubmissionApiPublic(
  input: CreateContactSubmissionRequest,
  clientIpHeader: Record<string, string>,
) {
  return apiPublic<undefined>('/contact-submissions', {
    method: 'POST',
    headers: clientIpHeader,
    body: JSON.stringify(input),
  });
}

export async function getContactSubmissionsApiPrivate(filter: ContactSubmissionFilterRequest) {
  const queryString = generateFilterQueryString({ ...filter });
  return apiPrivate<PaginatedResponse<ContactSubmissionResponse>>(
    `/cms/contact-submissions${queryString}`,
    { method: 'GET' },
  );
}

export async function deleteContactSubmissionApiPrivate(contactSubmissionId: string) {
  return apiPrivate<undefined>(`/cms/contact-submissions/${contactSubmissionId}`, {
    method: 'DELETE',
  });
}
