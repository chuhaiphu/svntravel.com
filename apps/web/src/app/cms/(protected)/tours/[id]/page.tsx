import { PERMISSION_ACTION, PERMISSION_RESOURCE } from '@svntravel/permission';
import { notFound, redirect } from 'next/navigation';
import { Suspense } from 'react';

import { getCurrentActorApiPrivate } from '@/apis/actor-apis';
import { getTourApiPrivate } from '@/apis/tour-apis';
import { getTourCategoriesApiPublic } from '@/apis/tour-category-apis';
import { getAllUsersApiPrivate } from '@/apis/user-apis';
import { AppContentSkeleton } from '@/components/cms/_shared/app-content-skeleton/app-content-skeleton';
import { TourDetailPageContent } from '@/components/cms/tours/tour-detail-page-content/tour-detail-page-content';
import { generateApiError } from '@/utils/generator/generate-api-error';
import { isPermissionGranted } from '@/utils/predicate/is-permission-granted';

interface CmsTourDetailPageProps {
  params: Promise<{ id: string }>;
}

export default function CmsTourDetailPage({ params }: CmsTourDetailPageProps) {
  return (
    <Suspense fallback={<AppContentSkeleton layout="panel" />}>
      <TourDetailSection params={params} />
    </Suspense>
  );
}

async function TourDetailSection({ params }: CmsTourDetailPageProps) {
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

  const { id } = await params;

  const [tourResponse, tourCategoriesResponse, userResponse] = await Promise.all([
    getTourApiPrivate(id),
    getTourCategoriesApiPublic().catch(() => null),
    canReadUser ? getAllUsersApiPrivate({ sortBy: 'fullName', sortOrder: 'asc' }) : undefined,
  ]);
  if (tourResponse.error === 'TOUR_NOT_FOUND') notFound();
  if (!tourResponse.data) throw generateApiError(tourResponse);

  return (
    <TourDetailPageContent
      tour={tourResponse.data}
      tourCategoryList={tourCategoriesResponse?.data ?? null}
      userList={userResponse?.data ?? null}
    />
  );
}
