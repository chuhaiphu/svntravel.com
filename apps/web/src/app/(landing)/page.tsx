import { TOUR_HOME_POSITION_MAX } from '@svntravel/contract';
import type { Metadata } from 'next';

import { getSiteSettingApiPublic } from '@/apis/site-setting-apis';
import { getToursApiPublic } from '@/apis/tour-apis';
import { getTourCategoriesApiPublic } from '@/apis/tour-category-apis';
import { HomePageContent } from '@/components/landing/home/home-page-content/home-page-content';
import {
  FALLBACK_SEO_DESCRIPTION,
  FALLBACK_SITE_NAME,
  SHARED_OPEN_GRAPH,
} from '@/constants/site-setting-constants';

export async function generateMetadata(): Promise<Metadata> {
  const siteSettingResponse = await getSiteSettingApiPublic();
  const siteSetting = siteSettingResponse.data;

  const siteName = siteSetting?.siteName || FALLBACK_SITE_NAME;
  const seoTitle = siteSetting?.seoTitle || FALLBACK_SITE_NAME;
  const description = siteSetting?.seoDescription || FALLBACK_SEO_DESCRIPTION;
  const firstBanner = siteSetting?.banners[0];

  return {
    title: seoTitle,
    description,
    openGraph: {
      ...SHARED_OPEN_GRAPH,
      siteName,
      url: '/',
      title: seoTitle,
      description,
      images: firstBanner ? [firstBanner.imageUrl] : [],
    },
    alternates: { canonical: '/' },
  };
}

export default async function HomePage() {
  const [siteSettingResponse, tourCategoriesResponse, toursResponse] = await Promise.all([
    getSiteSettingApiPublic(),
    getTourCategoriesApiPublic(),
    getToursApiPublic({
      sortBy: 'homePosition',
      sortOrder: 'asc',
      limit: TOUR_HOME_POSITION_MAX,
    }),
  ]);

  return (
    <HomePageContent
      siteSetting={siteSettingResponse.data}
      tourCategoryList={tourCategoriesResponse.data ?? []}
      tourList={toursResponse.data?.items ?? []}
    />
  );
}
