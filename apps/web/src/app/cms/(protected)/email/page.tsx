import { PERMISSION_ACTION, PERMISSION_RESOURCE } from '@svntravel/permission';
import { redirect } from 'next/navigation';
import { Suspense } from 'react';

import { getCurrentActorApiPrivate } from '@/apis/actor-apis';
import { getSmtpSettingApiPrivate } from '@/apis/smtp-setting-apis';
import { AppContentSkeleton } from '@/components/cms/_shared/app-content-skeleton/app-content-skeleton';
import { EmailPageContent } from '@/components/cms/email/email-page-content/email-page-content';
import { generateApiError } from '@/utils/generator/generate-api-error';
import { isPermissionGranted } from '@/utils/predicate/is-permission-granted';

export default function CmsEmailPage() {
  return (
    <Suspense fallback={<AppContentSkeleton layout="panel" />}>
      <EmailSection />
    </Suspense>
  );
}

async function EmailSection() {
  const currentActorResponse = await getCurrentActorApiPrivate();
  if (!currentActorResponse.data) throw generateApiError(currentActorResponse);

  const canReadSmtpSetting = isPermissionGranted(
    currentActorResponse.data.ability.permissions,
    PERMISSION_ACTION.READ,
    PERMISSION_RESOURCE.SMTP_SETTING,
  );
  if (!canReadSmtpSetting) redirect('/');

  const smtpSettingResponse = await getSmtpSettingApiPrivate();
  if (smtpSettingResponse.data === undefined) throw generateApiError(smtpSettingResponse);

  return <EmailPageContent smtpSetting={smtpSettingResponse.data} />;
}
