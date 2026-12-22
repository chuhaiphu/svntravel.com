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

interface BlogCategoryListParam {
  id?: string;
}

interface CmsBlogCategoriesPageProps {
  searchParams: Promise<BlogCategoryListParam>;
}

export default function CmsBlogCategoriesPage({ searchParams }: CmsBlogCategoriesPageProps) {
  return (
    <Suspense fallback={<AppContentSkeleton layout="listDetail" />}>
      <BlogCategoriesSection searchParams={searchParams} />
    </Suspense>
  );
}

async function BlogCategoriesSection({ searchParams }: CmsBlogCategoriesPageProps) {
  const currentActorResponse = await getCurrentActorApiPrivate();
  if (!currentActorResponse.data) throw generateApiError(currentActorResponse);

  const canReadBlog = isPermissionGranted(
    currentActorResponse.data.ability.permissions,
    PERMISSION_ACTION.READ,
    PERMISSION_RESOURCE.BLOG,
  );
  if (!canReadBlog) redirect('/');

  const param = await searchParams;
  const articleCategoriesResponse = await getArticleCategoriesApiPublic(ARTICLE_KIND.BLOG);
  if (!articleCategoriesResponse.data) throw generateApiError(articleCategoriesResponse);

  return (
    <ArticleCategoriesPageContent
      kind={ARTICLE_KIND.BLOG}
      articleCategoryList={articleCategoriesResponse.data}
      selectedArticleCategoryId={param.id}
    />
  );
}
