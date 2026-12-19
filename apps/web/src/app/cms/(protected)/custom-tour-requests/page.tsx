import { CUSTOM_TOUR_REQUEST_STATUS, type CustomTourRequestStatus } from '@svntravel/contract';
import { PERMISSION_ACTION, PERMISSION_RESOURCE } from '@svntravel/permission';
import { redirect } from 'next/navigation';
import { Suspense } from 'react';

import { getCurrentActorApiPrivate } from '@/apis/actor-apis';
import { getCustomTourRequestsApiPrivate } from '@/apis/custom-tour-request-apis';
import { AppContentSkeleton } from '@/components/cms/_shared/app-content-skeleton/app-content-skeleton';
import { CustomTourRequestsPageContent } from '@/components/cms/custom-tour-requests/custom-tour-requests-page-content/custom-tour-requests-page-content';
import { generateApiError } from '@/utils/generator/generate-api-error';
import { parseSortOrder } from '@/utils/parser/parse-sort-order';
import { isPermissionGranted } from '@/utils/predicate/is-permission-granted';

const SORTABLE_FIELD_LIST = ['customerName', 'departureDate', 'createdAt'] as const;

const CUSTOM_TOUR_REQUEST_STATUS_LIST = Object.values(CUSTOM_TOUR_REQUEST_STATUS);

type CustomTourRequestSortField = (typeof SORTABLE_FIELD_LIST)[number];

interface CustomTourRequestListParam {
  page?: string;
  limit?: string;
  search?: string;
  sortBy?: string;
  sortOrder?: string;
  status?: string;
}

interface CmsCustomTourRequestsPageProps {
  searchParams: Promise<CustomTourRequestListParam>;
}

export default function CmsCustomTourRequestsPage({
  searchParams,
}: CmsCustomTourRequestsPageProps) {
  return (
    <Suspense fallback={<AppContentSkeleton layout="table" />}>
      <CustomTourRequestsSection searchParams={searchParams} />
    </Suspense>
  );
}

async function CustomTourRequestsSection({ searchParams }: CmsCustomTourRequestsPageProps) {
  const currentActorResponse = await getCurrentActorApiPrivate();
  if (!currentActorResponse.data) throw generateApiError(currentActorResponse);

  const canReadCustomTourRequest = isPermissionGranted(
    currentActorResponse.data.ability.permissions,
    PERMISSION_ACTION.READ,
    PERMISSION_RESOURCE.CUSTOM_TOUR_REQUEST,
  );
  if (!canReadCustomTourRequest) redirect('/');

  const param = await searchParams;
  const status = parseStatus(param.status);

  const customTourRequestPageResponse = await getCustomTourRequestsApiPrivate({
    page: Number(param.page) || undefined,
    limit: Number(param.limit) || undefined,
    search: param.search,
    sortBy: parseSortBy(param.sortBy),
    sortOrder: parseSortOrder(param.sortOrder),
    status,
  });
  if (!customTourRequestPageResponse.data)
    throw generateApiError(customTourRequestPageResponse);

  return (
    <CustomTourRequestsPageContent
      customTourRequestPage={customTourRequestPageResponse.data}
      filter={{ status }}
    />
  );
}

function parseSortBy(value?: string): CustomTourRequestSortField | undefined {
  return SORTABLE_FIELD_LIST.find((field) => field === value);
}

function parseStatus(value?: string): CustomTourRequestStatus | undefined {
  return CUSTOM_TOUR_REQUEST_STATUS_LIST.find((status) => status === value);
}
