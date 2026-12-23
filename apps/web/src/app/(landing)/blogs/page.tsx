import { ARTICLE_KIND } from '@svntravel/contract';
import type { Metadata } from 'next';

import { getArticlesApiPublic } from '@/apis/article-apis';
import { getArticleCategoriesApiPublic } from '@/apis/article-category-apis';
import { ArticlesPageContent } from '@/components/landing/articles/articles-page-content/articles-page-content';
import { LOAD_MORE_PAGE_SIZE } from '@/constants/filter-constants';
import { SHARED_OPEN_GRAPH } from '@/constants/site-setting-constants';

export const metadata: Metadata = {
  title: 'Blogs',
  openGraph: { ...SHARED_OPEN_GRAPH, url: '/blogs', title: 'Blogs' },
  alternates: { canonical: '/blogs' },
};

export default async function BlogsPage() {
  const [blogCategoriesResponse, blogsResponse] = await Promise.all([
    getArticleCategoriesApiPublic(ARTICLE_KIND.BLOG),
    getArticlesApiPublic({ kind: ARTICLE_KIND.BLOG, page: 1, limit: LOAD_MORE_PAGE_SIZE }),
  ]);

  return (
    <ArticlesPageContent
      kind={ARTICLE_KIND.BLOG}
      articleCategoryList={blogCategoriesResponse.data ?? []}
      articleList={blogsResponse.data?.items ?? []}
      articleCount={blogsResponse.data?.meta.total ?? 0}
    />
  );
}
