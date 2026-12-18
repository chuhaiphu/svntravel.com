import { ARTICLE_KIND } from '@svntravel/contract';
import { PERMISSION_ACTION, PERMISSION_RESOURCE } from '@svntravel/permission';
import { redirect } from 'next/navigation';
import { Suspense } from 'react';

import { getCurrentActorApiPrivate } from '@/apis/actor-apis';
import { getArticleCategoriesApiPublic } from '@/apis/article-category-apis';
import { AppContentSkeleton } from '@/components/cms/_shared/app-content-skeleton/app-content-skeleton';
import { ArticleCategoriesPageContent } from '@/components/cms/article-categories/article-categories-page-content/article-categories-page-content';
import { generateApiError } from '@/utils/generator/generate-api-error';
import { isPermissionGranted } from '@/utils/predicate/is-permission-granted';

interface TopicCategoryListParam {
  id?: string;
}

interface CmsTopicCategoriesPageProps {
  searchParams: Promise<TopicCategoryListParam>;
}

export default function CmsTopicCategoriesPage({ searchParams }: CmsTopicCategoriesPageProps) {
  return (
    <Suspense fallback={<AppContentSkeleton layout="listDetail" />}>
      <TopicCategoriesSection searchParams={searchParams} />
    </Suspense>
  );
}

async function TopicCategoriesSection({ searchParams }: CmsTopicCategoriesPageProps) {
  const currentActorResponse = await getCurrentActorApiPrivate();
  if (!currentActorResponse.data) throw generateApiError(currentActorResponse);

  const canReadTopic = isPermissionGranted(
    currentActorResponse.data.ability.permissions,
    PERMISSION_ACTION.READ,
    PERMISSION_RESOURCE.TOPIC,
  );
  if (!canReadTopic) redirect('/');

  const param = await searchParams;
  const articleCategoriesResponse = await getArticleCategoriesApiPublic(ARTICLE_KIND.TOPIC);
  if (!articleCategoriesResponse.data) throw generateApiError(articleCategoriesResponse);

  return (
    <ArticleCategoriesPageContent
      kind={ARTICLE_KIND.TOPIC}
      articleCategoryList={articleCategoriesResponse.data}
      selectedArticleCategoryId={param.id}
    />
  );
}
