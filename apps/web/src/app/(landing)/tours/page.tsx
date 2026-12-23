import type { Metadata } from 'next';

import { getToursApiPublic } from '@/apis/tour-apis';
import { getTourCategoriesApiPublic } from '@/apis/tour-category-apis';
import { ToursPageContent } from '@/components/landing/tours/tours-page-content/tours-page-content';
import { LOAD_MORE_PAGE_SIZE } from '@/constants/filter-constants';
import { SHARED_OPEN_GRAPH } from '@/constants/site-setting-constants';

export const metadata: Metadata = {
  title: 'Tours',
  openGraph: { ...SHARED_OPEN_GRAPH, url: '/tours', title: 'Tours' },
  alternates: { canonical: '/tours' },
};

export default async function ToursPage() {
  const [tourCategoriesResponse, toursResponse] = await Promise.all([
    getTourCategoriesApiPublic(),
    getToursApiPublic({ page: 1, limit: LOAD_MORE_PAGE_SIZE }),
  ]);

  return (
    <ToursPageContent
      tourCategoryList={tourCategoriesResponse.data ?? []}
      tourList={toursResponse.data?.items ?? []}
      tourCount={toursResponse.data?.meta.total ?? 0}
    />
  );
}
