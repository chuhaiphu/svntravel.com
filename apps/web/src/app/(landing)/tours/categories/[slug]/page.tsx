import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';

import { getToursApiPublic } from '@/apis/tour-apis';
import {
  getTourCategoriesApiPublic,
  getTourCategoryBySlugApiPublic,
} from '@/apis/tour-category-apis';
import { CategoryPageSkeleton } from '@/components/landing/_shared/category-page-skeleton/category-page-skeleton';
import { TourCategoryPageContent } from '@/components/landing/tours/tour-category-page-content/tour-category-page-content';
import { LOAD_MORE_PAGE_SIZE } from '@/constants/filter-constants';
import {
  SEO_DESCRIPTION_LENGTH_MAX,
  SHARED_OPEN_GRAPH,
} from '@/constants/site-setting-constants';
import { formatRichTextExcerpt } from '@/utils/formatter/format-rich-text-excerpt';
import { generateApiError } from '@/utils/generator/generate-api-error';

const TOUR_CATEGORY_SLUG_PLACEHOLDER = '__placeholder__';

interface TourCategoryPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const tourCategoriesResponse = await getTourCategoriesApiPublic();
  const paramList = (tourCategoriesResponse.data ?? []).map((tourCategory) => ({
    slug: tourCategory.slug,
  }));

  return paramList.length > 0 ? paramList : [{ slug: TOUR_CATEGORY_SLUG_PLACEHOLDER }];
}

export async function generateMetadata({ params }: TourCategoryPageProps): Promise<Metadata> {
  const { slug } = await params;
  const tourCategoryResponse = await getTourCategoryBySlugApiPublic(slug);
  const tourCategory = tourCategoryResponse.data;

  if (!tourCategory) return {};

  const description =
    formatRichTextExcerpt(tourCategory.content, SEO_DESCRIPTION_LENGTH_MAX) || undefined;
  const path = `/tours/categories/${tourCategory.slug}`;

  return {
    title: tourCategory.title,
    description,
    openGraph: {
      ...SHARED_OPEN_GRAPH,
      url: path,
      title: tourCategory.title,
      description,
      images: tourCategory.mainImageUrl ? [tourCategory.mainImageUrl] : [],
    },
    alternates: { canonical: path },
  };
}

export default function TourCategoryPage({ params }: TourCategoryPageProps) {
  return (
    <Suspense fallback={<CategoryPageSkeleton />}>
      <TourCategorySection params={params} />
    </Suspense>
  );
}

async function TourCategorySection({ params }: TourCategoryPageProps) {
  const { slug } = await params;
  const tourCategoryResponse = await getTourCategoryBySlugApiPublic(slug);
  if (!tourCategoryResponse.data) notFound();

  const toursResponse = await getToursApiPublic({
    tourCategoryId: tourCategoryResponse.data.id,
    page: 1,
    limit: LOAD_MORE_PAGE_SIZE,
  });
  if (!toursResponse.data) throw generateApiError(toursResponse);

  return (
    <TourCategoryPageContent
      tourCategory={tourCategoryResponse.data}
      tourPage={toursResponse.data}
    />
  );
}
