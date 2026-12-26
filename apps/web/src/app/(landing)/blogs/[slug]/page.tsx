import { ARTICLE_KIND } from '@svntravel/contract';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';

import { getAllArticlesApiPublic, getArticleBySlugApiPublic } from '@/apis/article-apis';
import { DetailPageSkeleton } from '@/components/landing/_shared/detail-page-skeleton/detail-page-skeleton';
import { ArticleDetailPageContent } from '@/components/landing/articles/article-detail-page-content/article-detail-page-content';
import {
  SEO_DESCRIPTION_LENGTH_MAX,
  SHARED_OPEN_GRAPH,
} from '@/constants/site-setting-constants';
import { formatRichTextExcerpt } from '@/utils/formatter/format-rich-text-excerpt';

const BLOG_SLUG_PLACEHOLDER = '__placeholder__';

interface BlogDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const blogsResponse = await getAllArticlesApiPublic({ kind: ARTICLE_KIND.BLOG });
  const paramList = (blogsResponse.data ?? []).map((blog) => ({ slug: blog.slug }));

  return paramList.length > 0 ? paramList : [{ slug: BLOG_SLUG_PLACEHOLDER }];
}

export async function generateMetadata({ params }: BlogDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const blogResponse = await getArticleBySlugApiPublic(ARTICLE_KIND.BLOG, slug);
  const blog = blogResponse.data;

  if (!blog) return {};

  const description =
    formatRichTextExcerpt(blog.content, SEO_DESCRIPTION_LENGTH_MAX) || undefined;
  const path = `/blogs/${blog.slug}`;

  return {
    title: blog.title,
    description,
    openGraph: {
      ...SHARED_OPEN_GRAPH,
      url: path,
      title: blog.title,
      description,
      images: blog.mainImageUrl ? [blog.mainImageUrl] : [],
    },
    alternates: { canonical: path },
  };
}

export default function BlogDetailPage({ params }: BlogDetailPageProps) {
  return (
    <Suspense fallback={<DetailPageSkeleton />}>
      <BlogDetailSection params={params} />
    </Suspense>
  );
}

async function BlogDetailSection({ params }: BlogDetailPageProps) {
  const { slug } = await params;
  const blogResponse = await getArticleBySlugApiPublic(ARTICLE_KIND.BLOG, slug);
  if (!blogResponse.data) notFound();

  return <ArticleDetailPageContent kind={ARTICLE_KIND.BLOG} article={blogResponse.data} />;
}
