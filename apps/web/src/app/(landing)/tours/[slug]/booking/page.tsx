import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { Suspense } from 'react';

import { getCaptchaSettingApiPublic } from '@/apis/captcha-setting-apis';
import { getAllToursApiPublic, getTourBySlugApiPublic } from '@/apis/tour-apis';
import { TourBookingPageContent } from '@/components/landing/tours/tour-booking-page-content/tour-booking-page-content';
import { TourBookingPageSkeleton } from '@/components/landing/tours/tour-booking-page-skeleton/tour-booking-page-skeleton';
import { SHARED_OPEN_GRAPH } from '@/constants/site-setting-constants';

const TOUR_SLUG_PLACEHOLDER = '__placeholder__';

interface TourBookingPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const toursResponse = await getAllToursApiPublic();
  const paramList = (toursResponse.data ?? []).map((tour) => ({ slug: tour.slug }));

  return paramList.length > 0 ? paramList : [{ slug: TOUR_SLUG_PLACEHOLDER }];
}

export async function generateMetadata({ params }: TourBookingPageProps): Promise<Metadata> {
  const { slug } = await params;
  const tourResponse = await getTourBySlugApiPublic(slug);
  const tour = tourResponse.data;

  if (!tour) return {};

  const title = `Book ${tour.title}`;

  return {
    title,
    openGraph: {
      ...SHARED_OPEN_GRAPH,
      url: `/tours/${tour.slug}/booking`,
      title,
      images: tour.mainImageUrl ? [tour.mainImageUrl] : [],
    },
    // Visitors who search for a tour land on the tour page first.
    robots: { index: false },
  };
}

export default function TourBookingPage({ params }: TourBookingPageProps) {
  return (
    <Suspense fallback={<TourBookingPageSkeleton />}>
      <TourBookingSection params={params} />
    </Suspense>
  );
}

async function TourBookingSection({ params }: TourBookingPageProps) {
  const { slug } = await params;
  const [tourResponse, captchaSettingResponse] = await Promise.all([
    getTourBySlugApiPublic(slug),
    getCaptchaSettingApiPublic(),
  ]);
  if (!tourResponse.data) notFound();

  const tour = tourResponse.data;
  const { adultPrice } = tour;
  // The tour page of a tour without a price still offers Inquire now.
  if (adultPrice === null) redirect(`/tours/${tour.slug}`);

  return (
    <TourBookingPageContent
      tour={{ ...tour, adultPrice }}
      captchaSiteKey={captchaSettingResponse.data?.siteKey ?? null}
    />
  );
}
