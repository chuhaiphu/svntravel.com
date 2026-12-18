import { PERMISSION_ACTION, PERMISSION_RESOURCE } from '@svntravel/permission';
import { redirect } from 'next/navigation';
import { Suspense } from 'react';

import { getCurrentActorApiPrivate } from '@/apis/actor-apis';
import { getMediaListApiPrivate } from '@/apis/media-apis';
import { AppContentSkeleton } from '@/components/cms/_shared/app-content-skeleton/app-content-skeleton';
import { MediaPageContent } from '@/components/cms/media/media-page-content/media-page-content';
import { DEFAULT_MEDIA_PAGE_SIZE, MEDIA_PAGE_SIZE_LIST } from '@/constants/media-constants';
import { generateApiError } from '@/utils/generator/generate-api-error';
import { parseSortOrder } from '@/utils/parser/parse-sort-order';
import { isPermissionGranted } from '@/utils/predicate/is-permission-granted';

const SORTABLE_FIELD_LIST = ['name', 'createdAt'] as const;

type MediaSortField = (typeof SORTABLE_FIELD_LIST)[number];

interface MediaListParam {
  page?: string;
  limit?: string;
  search?: string;
  sortBy?: string;
  sortOrder?: string;
}

interface CmsMediaPageProps {
  searchParams: Promise<MediaListParam>;
}

export default function CmsMediaPage({ searchParams }: CmsMediaPageProps) {
  return (
    <Suspense fallback={<AppContentSkeleton layout="tileGrid" />}>
      <MediaSection searchParams={searchParams} />
    </Suspense>
  );
}

async function MediaSection({ searchParams }: CmsMediaPageProps) {
  const currentActorResponse = await getCurrentActorApiPrivate();
  if (!currentActorResponse.data) throw generateApiError(currentActorResponse);

  const canReadMedia = isPermissionGranted(
    currentActorResponse.data.ability.permissions,
    PERMISSION_ACTION.READ,
    PERMISSION_RESOURCE.MEDIA,
  );
  if (!canReadMedia) redirect('/');

  const param = await searchParams;
  const sortBy = parseSortBy(param.sortBy);

  const mediaPageResponse = await getMediaListApiPrivate({
    page: Number(param.page) || undefined,
    limit: parseLimit(param.limit) ?? DEFAULT_MEDIA_PAGE_SIZE,
    search: param.search,
    sortBy,
    sortOrder: parseSortOrder(param.sortOrder),
  });
  if (!mediaPageResponse.data) throw generateApiError(mediaPageResponse);

  return <MediaPageContent mediaPage={mediaPageResponse.data} sortBy={sortBy} />;
}

function parseSortBy(value?: string): MediaSortField | undefined {
  return SORTABLE_FIELD_LIST.find((field) => field === value);
}

function parseLimit(value?: string): number | undefined {
  return MEDIA_PAGE_SIZE_LIST.find((pageSize) => pageSize === Number(value));
}
