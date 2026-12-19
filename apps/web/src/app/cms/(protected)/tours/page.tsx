import { VISIBILITY, type Visibility } from '@svntravel/contract';
import { PERMISSION_ACTION, PERMISSION_RESOURCE } from '@svntravel/permission';
import { redirect } from 'next/navigation';
import { Suspense } from 'react';

import { getCurrentActorApiPrivate } from '@/apis/actor-apis';
import { getToursApiPrivate } from '@/apis/tour-apis';
import { getTourCategoriesApiPublic } from '@/apis/tour-category-apis';
import { getAllUsersApiPrivate } from '@/apis/user-apis';
import { AppContentSkeleton } from '@/components/cms/_shared/app-content-skeleton/app-content-skeleton';
import { ToursPageContent } from '@/components/cms/tours/tours-page-content/tours-page-content';
import { generateApiError } from '@/utils/generator/generate-api-error';
import { parseSortOrder } from '@/utils/parser/parse-sort-order';
import { isPermissionGranted } from '@/utils/predicate/is-permission-granted';

const SORTABLE_FIELD_LIST = ['title', 'updatedAt'] as const;

const VISIBILITY_LIST = Object.values(VISIBILITY);

type TourSortField = (typeof SORTABLE_FIELD_LIST)[number];

interface TourListParam {
  page?: string;
  limit?: string;
  search?: string;
  sortBy?: string;
  sortOrder?: string;
  tourCategoryId?: string;
  authorUserId?: string;
  visibility?: string;
}

interface CmsToursPageProps {
  searchParams: Promise<TourListParam>;
}

export default function CmsToursPage({ searchParams }: CmsToursPageProps) {
  return (
    <Suspense fallback={<AppContentSkeleton layout="table" />}>
      <ToursSection searchParams={searchParams} />
    </Suspense>
  );
}

async function ToursSection({ searchParams }: CmsToursPageProps) {
  const currentActorResponse = await getCurrentActorApiPrivate();
  if (!currentActorResponse.data) throw generateApiError(currentActorResponse);

  const canReadTour = isPermissionGranted(
    currentActorResponse.data.ability.permissions,
    PERMISSION_ACTION.READ,
    PERMISSION_RESOURCE.TOUR,
  );
  if (!canReadTour) redirect('/');

  const canReadUser = isPermissionGranted(
    currentActorResponse.data.ability.permissions,
    PERMISSION_ACTION.READ,
    PERMISSION_RESOURCE.USER,
  );

  const param = await searchParams;
  const tourCategoryId = param.tourCategoryId;
  const authorUserId = param.authorUserId;
  const visibility = parseVisibility(param.visibility);

  const [tourPageResponse, tourCategoryResponse, userResponse] = await Promise.all([
    getToursApiPrivate({
      page: Number(param.page) || undefined,
      limit: Number(param.limit) || undefined,
      search: param.search,
      sortBy: parseSortBy(param.sortBy),
      sortOrder: parseSortOrder(param.sortOrder),
      tourCategoryId,
      authorUserId,
      visibility,
    }),
    getTourCategoriesApiPublic().catch(() => null),
    canReadUser ? getAllUsersApiPrivate({ sortBy: 'fullName', sortOrder: 'asc' }) : undefined,
  ]);
  if (!tourPageResponse.data) throw generateApiError(tourPageResponse);

  return (
    <ToursPageContent
      tourPage={tourPageResponse.data}
      tourCategoryList={tourCategoryResponse?.data ?? null}
      userList={userResponse?.data ?? null}
      filter={{ tourCategoryId, authorUserId, visibility }}
    />
  );
}

function parseSortBy(value?: string): TourSortField | undefined {
  return SORTABLE_FIELD_LIST.find((field) => field === value);
}

function parseVisibility(value?: string): Visibility | undefined {
  return VISIBILITY_LIST.find((visibility) => visibility === value);
}
