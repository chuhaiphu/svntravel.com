import type { Metadata } from 'next';
import { Suspense } from 'react';

import { getToursApiPublic } from '@/apis/tour-apis';
import { getTourCategoriesApiPublic } from '@/apis/tour-category-apis';
import { CategoryPageSkeleton } from '@/components/landing/_shared/category-page-skeleton/category-page-skeleton';
import { ToursPageContent } from '@/components/landing/tours/tours-page-content/tours-page-content';
import { LOAD_MORE_PAGE_SIZE } from '@/constants/filter-constants';
import { SHARED_OPEN_GRAPH } from '@/constants/site-setting-constants';
import { generateApiError } from '@/utils/generator/generate-api-error';
import { parseProvinceList } from '@/utils/parser/parse-province-list';

export const metadata: Metadata = {
  title: 'Tours',
  openGraph: { ...SHARED_OPEN_GRAPH, url: '/tours', title: 'Tours' },
  alternates: { canonical: '/tours' },
};

interface ToursPageProps {
  searchParams: Promise<{ provinces?: string | string[] }>;
}

export default function ToursPage({ searchParams }: ToursPageProps) {
  return (
    <Suspense fallback={<CategoryPageSkeleton />}>
      <ToursSection searchParams={searchParams} />
    </Suspense>
  );
}

async function ToursSection({ searchParams }: ToursPageProps) {
  const { provinces } = await searchParams;
  const provinceList = parseProvinceList(provinces);

  const [tourCategoriesResponse, toursResponse] = await Promise.all([
    getTourCategoriesApiPublic(),
    getToursApiPublic({ provinces: provinceList, page: 1, limit: LOAD_MORE_PAGE_SIZE }),
  ]);
  if (!toursResponse.data) throw generateApiError(toursResponse);

  return (
    <ToursPageContent
      tourCategoryList={tourCategoriesResponse.data ?? []}
      provinceList={provinceList}
      tourPage={toursResponse.data}
    />
  );
}
