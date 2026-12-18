import { PERMISSION_ACTION, PERMISSION_RESOURCE } from '@svntravel/permission';
import { notFound, redirect } from 'next/navigation';
import { Suspense } from 'react';

import { getCurrentActorApiPrivate } from '@/apis/actor-apis';
import { getMediaApiPrivate } from '@/apis/media-apis';
import { AppContentSkeleton } from '@/components/cms/_shared/app-content-skeleton/app-content-skeleton';
import { MediaDetailPageContent } from '@/components/cms/media/media-detail-page-content/media-detail-page-content';
import { generateApiError } from '@/utils/generator/generate-api-error';
import { isPermissionGranted } from '@/utils/predicate/is-permission-granted';

interface CmsMediaDetailPageProps {
  params: Promise<{ id: string }>;
}

export default function CmsMediaDetailPage({ params }: CmsMediaDetailPageProps) {
  return (
    <Suspense fallback={<AppContentSkeleton layout="panel" />}>
      <MediaDetailSection params={params} />
    </Suspense>
  );
}

async function MediaDetailSection({ params }: CmsMediaDetailPageProps) {
  const currentActorResponse = await getCurrentActorApiPrivate();
  if (!currentActorResponse.data) throw generateApiError(currentActorResponse);

  const canReadMedia = isPermissionGranted(
    currentActorResponse.data.ability.permissions,
    PERMISSION_ACTION.READ,
    PERMISSION_RESOURCE.MEDIA,
  );
  if (!canReadMedia) redirect('/');

  const { id } = await params;

  const mediaResponse = await getMediaApiPrivate(id);
  if (mediaResponse.error === 'MEDIA_NOT_FOUND') notFound();
  if (!mediaResponse.data) throw generateApiError(mediaResponse);

  return <MediaDetailPageContent media={mediaResponse.data} />;
}
