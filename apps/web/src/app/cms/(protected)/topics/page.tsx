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

type TopicSortField = (typeof SORTABLE_FIELD_LIST)[number];

interface TopicListParam {
  page?: string;
  limit?: string;
  search?: string;
  sortBy?: string;
  sortOrder?: string;
  articleCategoryId?: string;
  authorUserId?: string;
  visibility?: string;
}

interface CmsTopicsPageProps {
  searchParams: Promise<TopicListParam>;
}

export default function CmsTopicsPage({ searchParams }: CmsTopicsPageProps) {
  return (
    <Suspense fallback={<AppContentSkeleton layout="table" />}>
      <TopicsSection searchParams={searchParams} />
    </Suspense>
  );
}

async function TopicsSection({ searchParams }: CmsTopicsPageProps) {
  const currentActorResponse = await getCurrentActorApiPrivate();
  if (!currentActorResponse.data) throw generateApiError(currentActorResponse);

  const canReadTopic = isPermissionGranted(
    currentActorResponse.data.ability.permissions,
    PERMISSION_ACTION.READ,
    PERMISSION_RESOURCE.TOPIC,
  );
  if (!canReadTopic) redirect('/');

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
      kind: ARTICLE_KIND.TOPIC,
      page: Number(param.page) || undefined,
      limit: Number(param.limit) || undefined,
      search: param.search,
      sortBy: parseSortBy(param.sortBy),
      sortOrder: parseSortOrder(param.sortOrder),
      articleCategoryId,
      authorUserId,
      visibility,
    }),
    getArticleCategoriesApiPublic(ARTICLE_KIND.TOPIC).catch(() => null),
    canReadUser ? getAllUsersApiPrivate({ sortBy: 'fullName', sortOrder: 'asc' }) : undefined,
  ]);
  if (!articlePageResponse.data) throw generateApiError(articlePageResponse);

  return (
    <ArticlesPageContent
      kind={ARTICLE_KIND.TOPIC}
      articlePage={articlePageResponse.data}
      articleCategoryList={articleCategoryResponse?.data ?? null}
      userList={userResponse?.data ?? null}
      filter={{ articleCategoryId, authorUserId, visibility }}
    />
  );
}

function parseSortBy(value?: string): TopicSortField | undefined {
  return SORTABLE_FIELD_LIST.find((field) => field === value);
}

function parseVisibility(value?: string): Visibility | undefined {
  return VISIBILITY_LIST.find((visibility) => visibility === value);
}
