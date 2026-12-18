import { PERMISSION_ACTION, PERMISSION_RESOURCE } from '@svntravel/permission';
import { notFound, redirect } from 'next/navigation';
import { Suspense } from 'react';

import { getCurrentActorApiPrivate } from '@/apis/actor-apis';
import { getPageApiPrivate } from '@/apis/page-apis';
import { getAllUsersApiPrivate } from '@/apis/user-apis';
import { AppContentSkeleton } from '@/components/cms/_shared/app-content-skeleton/app-content-skeleton';
import { PageDetailPageContent } from '@/components/cms/pages/page-detail-page-content/page-detail-page-content';
import { generateApiError } from '@/utils/generator/generate-api-error';
import { isPermissionGranted } from '@/utils/predicate/is-permission-granted';

interface CmsPageDetailPageProps {
  params: Promise<{ id: string }>;
}

export default function CmsPageDetailPage({ params }: CmsPageDetailPageProps) {
  return (
    <Suspense fallback={<AppContentSkeleton layout="panel" />}>
      <PageDetailSection params={params} />
    </Suspense>
  );
}

async function PageDetailSection({ params }: CmsPageDetailPageProps) {
  const currentActorResponse = await getCurrentActorApiPrivate();
  if (!currentActorResponse.data) throw generateApiError(currentActorResponse);

  const canReadPage = isPermissionGranted(
    currentActorResponse.data.ability.permissions,
    PERMISSION_ACTION.READ,
    PERMISSION_RESOURCE.PAGE,
  );
  if (!canReadPage) redirect('/');

  const canReadUser = isPermissionGranted(
    currentActorResponse.data.ability.permissions,
    PERMISSION_ACTION.READ,
    PERMISSION_RESOURCE.USER,
  );

  const { id } = await params;

  const [pageResponse, userResponse] = await Promise.all([
    getPageApiPrivate(id),
    canReadUser ? getAllUsersApiPrivate({ sortBy: 'fullName', sortOrder: 'asc' }) : undefined,
  ]);
  if (pageResponse.error === 'PAGE_NOT_FOUND') notFound();
  if (!pageResponse.data) throw generateApiError(pageResponse);

  return (
    <PageDetailPageContent page={pageResponse.data} userList={userResponse?.data ?? null} />
  );
}
