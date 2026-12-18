import { PAGE_TYPE, VISIBILITY, type PageType, type Visibility } from '@svntravel/contract';
import { PERMISSION_ACTION, PERMISSION_RESOURCE } from '@svntravel/permission';
import { redirect } from 'next/navigation';
import { Suspense } from 'react';

import { getCurrentActorApiPrivate } from '@/apis/actor-apis';
import { getPagesApiPrivate } from '@/apis/page-apis';
import { getAllUsersApiPrivate } from '@/apis/user-apis';
import { AppContentSkeleton } from '@/components/cms/_shared/app-content-skeleton/app-content-skeleton';
import { PagesPageContent } from '@/components/cms/pages/pages-page-content/pages-page-content';
import { generateApiError } from '@/utils/generator/generate-api-error';
import { parseSortOrder } from '@/utils/parser/parse-sort-order';
import { isPermissionGranted } from '@/utils/predicate/is-permission-granted';

const SORTABLE_FIELD_LIST = ['title', 'updatedAt'] as const;

const PAGE_TYPE_LIST = Object.values(PAGE_TYPE);

const VISIBILITY_LIST = Object.values(VISIBILITY);

type PageSortField = (typeof SORTABLE_FIELD_LIST)[number];

interface PageListParam {
  page?: string;
  limit?: string;
  search?: string;
  sortBy?: string;
  sortOrder?: string;
  type?: string;
  authorUserId?: string;
  visibility?: string;
}

interface CmsPagesPageProps {
  searchParams: Promise<PageListParam>;
}

export default function CmsPagesPage({ searchParams }: CmsPagesPageProps) {
  return (
    <Suspense fallback={<AppContentSkeleton layout="table" />}>
      <PagesSection searchParams={searchParams} />
    </Suspense>
  );
}

async function PagesSection({ searchParams }: CmsPagesPageProps) {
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

  const param = await searchParams;
  const type = parsePageType(param.type);
  const authorUserId = param.authorUserId;
  const visibility = parseVisibility(param.visibility);

  const [pagePageResponse, userResponse] = await Promise.all([
    getPagesApiPrivate({
      page: Number(param.page) || undefined,
      limit: Number(param.limit) || undefined,
      search: param.search,
      sortBy: parseSortBy(param.sortBy),
      sortOrder: parseSortOrder(param.sortOrder),
      type,
      authorUserId,
      visibility,
    }),
    canReadUser ? getAllUsersApiPrivate({ sortBy: 'fullName', sortOrder: 'asc' }) : undefined,
  ]);
  if (!pagePageResponse.data) throw generateApiError(pagePageResponse);

  return (
    <PagesPageContent
      pagePage={pagePageResponse.data}
      userList={userResponse?.data ?? null}
      filter={{ type, authorUserId, visibility }}
    />
  );
}

function parseSortBy(value?: string): PageSortField | undefined {
  return SORTABLE_FIELD_LIST.find((field) => field === value);
}

function parsePageType(value?: string): PageType | undefined {
  return PAGE_TYPE_LIST.find((pageType) => pageType === value);
}

function parseVisibility(value?: string): Visibility | undefined {
  return VISIBILITY_LIST.find((visibility) => visibility === value);
}
