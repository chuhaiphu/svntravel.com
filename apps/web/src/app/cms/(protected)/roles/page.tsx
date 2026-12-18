import { PERMISSION_ACTION, PERMISSION_RESOURCE } from '@svntravel/permission';
import { redirect } from 'next/navigation';
import { Suspense } from 'react';

import { getCurrentActorApiPrivate } from '@/apis/actor-apis';
import { getPermissionsApiPrivate } from '@/apis/permission-apis';
import { getUserRolesApiPrivate } from '@/apis/user-role-apis';
import { AppContentSkeleton } from '@/components/cms/_shared/app-content-skeleton/app-content-skeleton';
import { RolesPageContent } from '@/components/cms/roles/roles-page-content/roles-page-content';
import { generateApiError } from '@/utils/generator/generate-api-error';
import { isPermissionGranted } from '@/utils/predicate/is-permission-granted';

export default function CmsRolesPage() {
  return (
    <Suspense fallback={<AppContentSkeleton layout="table" />}>
      <RolesSection />
    </Suspense>
  );
}

async function RolesSection() {
  const currentActorResponse = await getCurrentActorApiPrivate();
  if (!currentActorResponse.data) throw generateApiError(currentActorResponse);

  const canReadUserRole = isPermissionGranted(
    currentActorResponse.data.ability.permissions,
    PERMISSION_ACTION.READ,
    PERMISSION_RESOURCE.USER_ROLE,
  );
  if (!canReadUserRole) redirect('/');

  const [roleResponse, permissionResponse] = await Promise.all([
    getUserRolesApiPrivate(),
    getPermissionsApiPrivate(),
  ]);
  if (!roleResponse.data) throw generateApiError(roleResponse);
  if (!permissionResponse.data) throw generateApiError(permissionResponse);

  return (
    <RolesPageContent
      userRoleList={roleResponse.data}
      permissionGroupList={permissionResponse.data}
    />
  );
}
