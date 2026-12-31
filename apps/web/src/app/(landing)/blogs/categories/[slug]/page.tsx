import { ARTICLE_KIND } from '@svntravel/contract';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';

import { getArticlesApiPublic } from '@/apis/article-apis';
import {
  getArticleCategoriesApiPublic,
  getArticleCategoryBySlugApiPublic,
} from '@/apis/article-category-apis';
import { CategoryPageSkeleton } from '@/components/landing/_shared/category-page-skeleton/category-page-skeleton';
import { ArticleCategoryPageContent } from '@/components/landing/articles/article-category-page-content/article-category-page-content';
import { LOAD_MORE_PAGE_SIZE } from '@/constants/filter-constants';
import {
  SEO_DESCRIPTION_LENGTH_MAX,
  SHARED_OPEN_GRAPH,
} from '@/constants/site-setting-constants';
import { formatRichTextExcerpt } from '@/utils/formatter/format-rich-text-excerpt';
import { generateApiError } from '@/utils/generator/generate-api-error';

const BLOG_CATEGORY_SLUG_PLACEHOLDER = '__placeholder__';

interface BlogCategoryPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const blogCategoriesResponse = await getArticleCategoriesApiPublic(ARTICLE_KIND.BLOG);
  const paramList = (blogCategoriesResponse.data ?? []).map((blogCategory) => ({
    slug: blogCategory.slug,
  }));

  return paramList.length > 0 ? paramList : [{ slug: BLOG_CATEGORY_SLUG_PLACEHOLDER }];
}

export async function generateMetadata({ params }: BlogCategoryPageProps): Promise<Metadata> {
  const { slug } = await params;
  const blogCategoryResponse = await getArticleCategoryBySlugApiPublic(ARTICLE_KIND.BLOG, slug);
  const blogCategory = blogCategoryResponse.data;

  if (!blogCategory) return {};

  const description =
    formatRichTextExcerpt(blogCategory.content, SEO_DESCRIPTION_LENGTH_MAX) || undefined;
  const path = `/blogs/categories/${blogCategory.slug}`;

  return {
    title: blogCategory.title,
    description,
    openGraph: {
      ...SHARED_OPEN_GRAPH,
      url: path,
      title: blogCategory.title,
      description,
      images: blogCategory.mainImageUrl ? [blogCategory.mainImageUrl] : [],
    },
    alternates: { canonical: path },
  };
}

export default function BlogCategoryPage({ params }: BlogCategoryPageProps) {
  return (
    <Suspense fallback={<CategoryPageSkeleton />}>
      <BlogCategorySection params={params} />
    </Suspense>
  );
}

async function BlogCategorySection({ params }: BlogCategoryPageProps) {
  const { slug } = await params;
  const blogCategoryResponse = await getArticleCategoryBySlugApiPublic(ARTICLE_KIND.BLOG, slug);
  if (!blogCategoryResponse.data) notFound();

  const blogsResponse = await getArticlesApiPublic({
    kind: ARTICLE_KIND.BLOG,
    articleCategoryId: blogCategoryResponse.data.id,
    page: 1,
    limit: LOAD_MORE_PAGE_SIZE,
  });
  if (!blogsResponse.data) throw generateApiError(blogsResponse);

  return (
    <ArticleCategoryPageContent
      kind={ARTICLE_KIND.BLOG}
      articleCategory={blogCategoryResponse.data}
      articlePage={blogsResponse.data}
    />
  );
}
