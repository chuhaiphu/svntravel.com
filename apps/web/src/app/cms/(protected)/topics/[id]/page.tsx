import { ARTICLE_KIND } from '@svntravel/contract';
import { PERMISSION_ACTION, PERMISSION_RESOURCE } from '@svntravel/permission';
import { notFound, redirect } from 'next/navigation';
import { Suspense } from 'react';

import { getCurrentActorApiPrivate } from '@/apis/actor-apis';
import { getArticleApiPrivate } from '@/apis/article-apis';
import { getArticleCategoriesApiPublic } from '@/apis/article-category-apis';
import { getAllUsersApiPrivate } from '@/apis/user-apis';
import { AppContentSkeleton } from '@/components/cms/_shared/app-content-skeleton/app-content-skeleton';
import { ArticleDetailPageContent } from '@/components/cms/articles/article-detail-page-content/article-detail-page-content';
import { generateApiError } from '@/utils/generator/generate-api-error';
import { isPermissionGranted } from '@/utils/predicate/is-permission-granted';

interface CmsTopicDetailPageProps {
  params: Promise<{ id: string }>;
}

export default function CmsTopicDetailPage({ params }: CmsTopicDetailPageProps) {
  return (
    <Suspense fallback={<AppContentSkeleton layout="panel" />}>
      <TopicDetailSection params={params} />
    </Suspense>
  );
}

async function TopicDetailSection({ params }: CmsTopicDetailPageProps) {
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

  const { id } = await params;

  const [topicResponse, topicCategoriesResponse, userResponse] = await Promise.all([
    getArticleApiPrivate(id),
    getArticleCategoriesApiPublic(ARTICLE_KIND.TOPIC).catch(() => null),
    canReadUser ? getAllUsersApiPrivate({ sortBy: 'fullName', sortOrder: 'asc' }) : undefined,
  ]);
  if (topicResponse.error === 'ARTICLE_NOT_FOUND') notFound();
  if (!topicResponse.data) throw generateApiError(topicResponse);
  if (topicResponse.data.kind !== ARTICLE_KIND.TOPIC) notFound();

  return (
    <ArticleDetailPageContent
      kind={ARTICLE_KIND.TOPIC}
      article={topicResponse.data}
      articleCategoryList={topicCategoriesResponse?.data ?? null}
      userList={userResponse?.data ?? null}
    />
  );
}
