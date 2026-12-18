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

interface CmsServiceDetailPageProps {
  params: Promise<{ id: string }>;
}

export default function CmsServiceDetailPage({ params }: CmsServiceDetailPageProps) {
  return (
    <Suspense fallback={<AppContentSkeleton layout="panel" />}>
      <ServiceDetailSection params={params} />
    </Suspense>
  );
}

async function ServiceDetailSection({ params }: CmsServiceDetailPageProps) {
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

  const { id } = await params;

  const [serviceResponse, serviceCategoriesResponse, userResponse] = await Promise.all([
    getArticleApiPrivate(id),
    getArticleCategoriesApiPublic(ARTICLE_KIND.SERVICE).catch(() => null),
    canReadUser ? getAllUsersApiPrivate({ sortBy: 'fullName', sortOrder: 'asc' }) : undefined,
  ]);
  if (serviceResponse.error === 'ARTICLE_NOT_FOUND') notFound();
  if (!serviceResponse.data) throw generateApiError(serviceResponse);
  if (serviceResponse.data.kind !== ARTICLE_KIND.SERVICE) notFound();

  return (
    <ArticleDetailPageContent
      kind={ARTICLE_KIND.SERVICE}
      article={serviceResponse.data}
      articleCategoryList={serviceCategoriesResponse?.data ?? null}
      userList={userResponse?.data ?? null}
    />
  );
}
