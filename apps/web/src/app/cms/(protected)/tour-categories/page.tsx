import { PERMISSION_ACTION, PERMISSION_RESOURCE } from '@svntravel/permission';
import { redirect } from 'next/navigation';
import { Suspense } from 'react';

import { getCurrentActorApiPrivate } from '@/apis/actor-apis';
import { getTourCategoriesApiPublic } from '@/apis/tour-category-apis';
import { AppContentSkeleton } from '@/components/cms/_shared/app-content-skeleton/app-content-skeleton';
import { TourCategoriesPageContent } from '@/components/cms/tour-categories/tour-categories-page-content/tour-categories-page-content';
import { generateApiError } from '@/utils/generator/generate-api-error';
import { isPermissionGranted } from '@/utils/predicate/is-permission-granted';

interface TourCategoryListParam {
  id?: string;
}

interface CmsTourCategoriesPageProps {
  searchParams: Promise<TourCategoryListParam>;
}

export default function CmsTourCategoriesPage({ searchParams }: CmsTourCategoriesPageProps) {
  return (
    <Suspense fallback={<AppContentSkeleton layout="listDetail" />}>
      <TourCategoriesSection searchParams={searchParams} />
    </Suspense>
  );
}

async function TourCategoriesSection({ searchParams }: CmsTourCategoriesPageProps) {
  const currentActorResponse = await getCurrentActorApiPrivate();
  if (!currentActorResponse.data) throw generateApiError(currentActorResponse);

  const canReadTour = isPermissionGranted(
    currentActorResponse.data.ability.permissions,
    PERMISSION_ACTION.READ,
    PERMISSION_RESOURCE.TOUR,
  );
  if (!canReadTour) redirect('/');

  const param = await searchParams;
  const tourCategoriesResponse = await getTourCategoriesApiPublic();
  if (!tourCategoriesResponse.data) throw generateApiError(tourCategoriesResponse);

  return (
    <TourCategoriesPageContent
      tourCategoryList={tourCategoriesResponse.data}
      selectedTourCategoryId={param.id}
    />
  );
}
