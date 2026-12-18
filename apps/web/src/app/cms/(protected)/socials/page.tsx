import { PERMISSION_ACTION, PERMISSION_RESOURCE } from '@svntravel/permission';
import { redirect } from 'next/navigation';
import { Suspense } from 'react';

import { getCurrentActorApiPrivate } from '@/apis/actor-apis';
import { getSiteSettingApiPrivate } from '@/apis/site-setting-apis';
import { AppContentSkeleton } from '@/components/cms/_shared/app-content-skeleton/app-content-skeleton';
import { SocialsPageContent } from '@/components/cms/socials/socials-page-content/socials-page-content';
import { generateApiError } from '@/utils/generator/generate-api-error';
import { isPermissionGranted } from '@/utils/predicate/is-permission-granted';

export default function CmsSocialsPage() {
  return (
    <Suspense fallback={<AppContentSkeleton layout="panel" />}>
      <SocialsSection />
    </Suspense>
  );
}

async function SocialsSection() {
  const currentActorResponse = await getCurrentActorApiPrivate();
  if (!currentActorResponse.data) throw generateApiError(currentActorResponse);

  const canReadSiteSetting = isPermissionGranted(
    currentActorResponse.data.ability.permissions,
    PERMISSION_ACTION.READ,
    PERMISSION_RESOURCE.SITE_SETTING,
  );
  if (!canReadSiteSetting) redirect('/');

  const siteSettingResponse = await getSiteSettingApiPrivate();
  if (!siteSettingResponse.data) throw generateApiError(siteSettingResponse);

  return <SocialsPageContent siteSetting={siteSettingResponse.data} />;
}
