import type {
  CustomTourRequestFilterRequest,
  CustomTourRequestResponse,
  PaginatedResponse,
  UpdateCustomTourRequestRequest,
} from '@svntravel/contract';

import { generateFilterQueryString } from '@/utils/generator/generate-filter-query-string';

import { apiPrivate } from './_base';

export async function getCustomTourRequestsApiPrivate(filter: CustomTourRequestFilterRequest) {
  const queryString = generateFilterQueryString({ ...filter });
  return apiPrivate<PaginatedResponse<CustomTourRequestResponse>>(
    `/cms/custom-tour-requests${queryString}`,
    { method: 'GET' },
  );
}

export async function updateCustomTourRequestApiPrivate(
  customTourRequestId: string,
  input: UpdateCustomTourRequestRequest,
) {
  return apiPrivate<CustomTourRequestResponse>(
    `/cms/custom-tour-requests/${customTourRequestId}`,
    {
      method: 'PATCH',
      body: JSON.stringify(input),
    },
  );
}

export async function deleteCustomTourRequestApiPrivate(customTourRequestId: string) {
  return apiPrivate<undefined>(`/cms/custom-tour-requests/${customTourRequestId}`, {
    method: 'DELETE',
  });
}
