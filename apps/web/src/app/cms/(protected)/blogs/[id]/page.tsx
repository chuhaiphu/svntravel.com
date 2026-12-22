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

interface CmsBlogDetailPageProps {
  params: Promise<{ id: string }>;
}

export default function CmsBlogDetailPage({ params }: CmsBlogDetailPageProps) {
  return (
    <Suspense fallback={<AppContentSkeleton layout="panel" />}>
      <BlogDetailSection params={params} />
    </Suspense>
  );
}

async function BlogDetailSection({ params }: CmsBlogDetailPageProps) {
  const currentActorResponse = await getCurrentActorApiPrivate();
  if (!currentActorResponse.data) throw generateApiError(currentActorResponse);

  const canReadBlog = isPermissionGranted(
    currentActorResponse.data.ability.permissions,
    PERMISSION_ACTION.READ,
    PERMISSION_RESOURCE.BLOG,
  );
  if (!canReadBlog) redirect('/');

  const canReadUser = isPermissionGranted(
    currentActorResponse.data.ability.permissions,
    PERMISSION_ACTION.READ,
    PERMISSION_RESOURCE.USER,
  );

  const { id } = await params;

  const [blogResponse, blogCategoriesResponse, userResponse] = await Promise.all([
    getArticleApiPrivate(id),
    getArticleCategoriesApiPublic(ARTICLE_KIND.BLOG).catch(() => null),
    canReadUser ? getAllUsersApiPrivate({ sortBy: 'fullName', sortOrder: 'asc' }) : undefined,
  ]);
  if (blogResponse.error === 'ARTICLE_NOT_FOUND') notFound();
  if (!blogResponse.data) throw generateApiError(blogResponse);
  if (blogResponse.data.kind !== ARTICLE_KIND.BLOG) notFound();

  return (
    <ArticleDetailPageContent
      kind={ARTICLE_KIND.BLOG}
      article={blogResponse.data}
      articleCategoryList={blogCategoriesResponse?.data ?? null}
      userList={userResponse?.data ?? null}
    />
  );
}
