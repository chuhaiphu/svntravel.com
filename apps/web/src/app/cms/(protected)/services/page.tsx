import { ARTICLE_KIND, VISIBILITY, type Visibility } from '@svntravel/contract';
import { PERMISSION_ACTION, PERMISSION_RESOURCE } from '@svntravel/permission';
import { redirect } from 'next/navigation';
import { Suspense } from 'react';

import { getCurrentActorApiPrivate } from '@/apis/actor-apis';
import { getArticlesApiPrivate } from '@/apis/article-apis';
import { getArticleCategoriesApiPublic } from '@/apis/article-category-apis';
import { getAllUsersApiPrivate } from '@/apis/user-apis';
import { AppContentSkeleton } from '@/components/cms/_shared/app-content-skeleton/app-content-skeleton';
import { ArticlesPageContent } from '@/components/cms/articles/articles-page-content/articles-page-content';
import { generateApiError } from '@/utils/generator/generate-api-error';
import { parseSortOrder } from '@/utils/parser/parse-sort-order';
import { isPermissionGranted } from '@/utils/predicate/is-permission-granted';

const SORTABLE_FIELD_LIST = ['title', 'updatedAt'] as const;

const VISIBILITY_LIST = Object.values(VISIBILITY);

type ServiceSortField = (typeof SORTABLE_FIELD_LIST)[number];

interface ServiceListParam {
  page?: string;
  limit?: string;
  search?: string;
  sortBy?: string;
  sortOrder?: string;
  articleCategoryId?: string;
  authorUserId?: string;
  visibility?: string;
}

interface CmsServicesPageProps {
  searchParams: Promise<ServiceListParam>;
}

export default function CmsServicesPage({ searchParams }: CmsServicesPageProps) {
  return (
    <Suspense fallback={<AppContentSkeleton layout="table" />}>
      <ServicesSection searchParams={searchParams} />
    </Suspense>
  );
}

async function ServicesSection({ searchParams }: CmsServicesPageProps) {
  const currentActorResponse = await getCurrentActorApiPrivate();
  if (!currentActorResponse.data) throw generateApiError(currentActorResponse);

  const canReadService = isPermissionGranted(
    currentActorResponse.data.ability.permissions,
    PERMISSION_ACTION.READ,
    PERMISSION_RESOURCE.SERVICE,
  );
  if (!canReadService) redirect('/');

  const canReadUser = isPermissionGranted(
    currentActorResponse.data.ability.permissions,
    PERMISSION_ACTION.READ,
    PERMISSION_RESOURCE.USER,
  );

  const param = await searchParams;
  const articleCategoryId = param.articleCategoryId;
  const authorUserId = param.authorUserId;
  const visibility = parseVisibility(param.visibility);

  const [articlePageResponse, articleCategoryResponse, userResponse] = await Promise.all([
    getArticlesApiPrivate({
      kind: ARTICLE_KIND.SERVICE,
      page: Number(param.page) || undefined,
      limit: Number(param.limit) || undefined,
      search: param.search,
      sortBy: parseSortBy(param.sortBy),
      sortOrder: parseSortOrder(param.sortOrder),
      articleCategoryId,
      authorUserId,
      visibility,
    }),
    getArticleCategoriesApiPublic(ARTICLE_KIND.SERVICE).catch(() => null),
    canReadUser ? getAllUsersApiPrivate({ sortBy: 'fullName', sortOrder: 'asc' }) : undefined,
  ]);
  if (!articlePageResponse.data) throw generateApiError(articlePageResponse);

  return (
    <ArticlesPageContent
      kind={ARTICLE_KIND.SERVICE}
      articlePage={articlePageResponse.data}
      articleCategoryList={articleCategoryResponse?.data ?? null}
      userList={userResponse?.data ?? null}
      filter={{ articleCategoryId, authorUserId, visibility }}
    />
  );
}

function parseSortBy(value?: string): ServiceSortField | undefined {
  return SORTABLE_FIELD_LIST.find((field) => field === value);
}

function parseVisibility(value?: string): Visibility | undefined {
  return VISIBILITY_LIST.find((visibility) => visibility === value);
}
