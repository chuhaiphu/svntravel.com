import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';

import { getSiteSettingApiPublic } from '@/apis/site-setting-apis';
import { getAllToursApiPublic, getTourBySlugApiPublic } from '@/apis/tour-apis';
import { TourDetailPageContent } from '@/components/landing/tours/tour-detail-page-content/tour-detail-page-content';
import { TourDetailPageSkeleton } from '@/components/landing/tours/tour-detail-page-skeleton/tour-detail-page-skeleton';
import {
  SEO_DESCRIPTION_LENGTH_MAX,
  SHARED_OPEN_GRAPH,
} from '@/constants/site-setting-constants';
import { formatRichTextExcerpt } from '@/utils/formatter/format-rich-text-excerpt';

const TOUR_SLUG_PLACEHOLDER = '__placeholder__';

interface TourDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const toursResponse = await getAllToursApiPublic();
  const paramList = (toursResponse.data ?? []).map((tour) => ({ slug: tour.slug }));

  return paramList.length > 0 ? paramList : [{ slug: TOUR_SLUG_PLACEHOLDER }];
}

export async function generateMetadata({ params }: TourDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const tourResponse = await getTourBySlugApiPublic(slug);
  const tour = tourResponse.data;

  if (!tour) return {};

  const description =
    formatRichTextExcerpt(tour.content, SEO_DESCRIPTION_LENGTH_MAX) || undefined;
  const path = `/tours/${tour.slug}`;

  return {
    title: tour.title,
    description,
    openGraph: {
      ...SHARED_OPEN_GRAPH,
      url: path,
      title: tour.title,
      description,
      images: tour.mainImageUrl ? [tour.mainImageUrl] : [],
    },
    alternates: { canonical: path },
  };
}

export default function TourDetailPage({ params }: TourDetailPageProps) {
  return (
    <Suspense fallback={<TourDetailPageSkeleton />}>
      <TourDetailSection params={params} />
    </Suspense>
  );
}

async function TourDetailSection({ params }: TourDetailPageProps) {
  const { slug } = await params;
  const [tourResponse, siteSettingResponse] = await Promise.all([
    getTourBySlugApiPublic(slug),
    getSiteSettingApiPublic(),
  ]);
  if (!tourResponse.data) notFound();

  return (
    <TourDetailPageContent
      tour={tourResponse.data}
      socialList={siteSettingResponse.data?.socials ?? []}
    />
  );
}
