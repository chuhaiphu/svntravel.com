import { PERMISSION_ACTION, PERMISSION_RESOURCE } from '@svntravel/permission';
import { redirect } from 'next/navigation';
import { Suspense } from 'react';

import { getCurrentActorApiPrivate } from '@/apis/actor-apis';
import { getMenusApiPublic } from '@/apis/menu-apis';
import { AppContentSkeleton } from '@/components/cms/_shared/app-content-skeleton/app-content-skeleton';
import { MenusPageContent } from '@/components/cms/menus/menus-page-content/menus-page-content';
import { generateApiError } from '@/utils/generator/generate-api-error';
import { isPermissionGranted } from '@/utils/predicate/is-permission-granted';

export default function CmsMenusPage() {
  return (
    <Suspense fallback={<AppContentSkeleton layout="listDetail" />}>
      <MenusSection />
    </Suspense>
  );
}

async function MenusSection() {
  const currentActorResponse = await getCurrentActorApiPrivate();
  if (!currentActorResponse.data) throw generateApiError(currentActorResponse);

  const canReadMenu = isPermissionGranted(
    currentActorResponse.data.ability.permissions,
    PERMISSION_ACTION.READ,
    PERMISSION_RESOURCE.MENU,
  );
  if (!canReadMenu) redirect('/');

  const menusResponse = await getMenusApiPublic();
  if (!menusResponse.data) throw generateApiError(menusResponse);

  return <MenusPageContent menuTreeList={menusResponse.data} />;
}
