import { ACTOR_KIND } from '@svntravel/contract';
import { PERMISSION_ACTION, PERMISSION_RESOURCE } from '@svntravel/permission';
import type { Route } from 'next';
import { notFound, redirect } from 'next/navigation';
import { Suspense } from 'react';

import { getCurrentActorApiPrivate } from '@/apis/actor-apis';
import { getUserApiPrivate } from '@/apis/user-apis';
import { getUserRolesApiPrivate } from '@/apis/user-role-apis';
import { AppContentSkeleton } from '@/components/cms/_shared/app-content-skeleton/app-content-skeleton';
import { UserDetailPageContent } from '@/components/cms/users/user-detail-page-content/user-detail-page-content';
import { generateApiError } from '@/utils/generator/generate-api-error';
import { isPermissionGranted } from '@/utils/predicate/is-permission-granted';

interface CmsUserDetailPageProps {
  params: Promise<{ id: string }>;
}

export default function CmsUserDetailPage({ params }: CmsUserDetailPageProps) {
  return (
    <Suspense fallback={<AppContentSkeleton layout="panel" />}>
      <UserDetailSection params={params} />
    </Suspense>
  );
}

async function UserDetailSection({ params }: CmsUserDetailPageProps) {
  const currentActorResponse = await getCurrentActorApiPrivate();
  if (!currentActorResponse.data) throw generateApiError(currentActorResponse);

  const { id } = await params;
  const isSelf =
    currentActorResponse.data.kind === ACTOR_KIND.USER && id === currentActorResponse.data.id;
  if (isSelf) redirect('/profile' as Route);

  const canReadUser = isPermissionGranted(
    currentActorResponse.data.ability.permissions,
    PERMISSION_ACTION.READ,
    PERMISSION_RESOURCE.USER,
  );
  if (!canReadUser) redirect('/');

  const canReadUserRole = isPermissionGranted(
    currentActorResponse.data.ability.permissions,
    PERMISSION_ACTION.READ,
    PERMISSION_RESOURCE.USER_ROLE,
  );

  const [userResponse, roleResponse] = await Promise.all([
    getUserApiPrivate(id),
    canReadUserRole ? getUserRolesApiPrivate() : undefined,
  ]);
  if (userResponse.error === 'USER_NOT_FOUND') notFound();
  if (!userResponse.data) throw generateApiError(userResponse);

  return (
    <UserDetailPageContent user={userResponse.data} userRoleList={roleResponse?.data ?? null} />
  );
}
