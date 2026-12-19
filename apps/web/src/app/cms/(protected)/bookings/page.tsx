import { BOOKING_STATUS, type BookingStatus } from '@svntravel/contract';
import { PERMISSION_ACTION, PERMISSION_RESOURCE } from '@svntravel/permission';
import { redirect } from 'next/navigation';
import { Suspense } from 'react';

import { getCurrentActorApiPrivate } from '@/apis/actor-apis';
import { getBookingsApiPrivate } from '@/apis/booking-apis';
import { getAllToursApiPrivate } from '@/apis/tour-apis';
import { AppContentSkeleton } from '@/components/cms/_shared/app-content-skeleton/app-content-skeleton';
import { BookingsPageContent } from '@/components/cms/bookings/bookings-page-content/bookings-page-content';
import { generateApiError } from '@/utils/generator/generate-api-error';
import { parseSortOrder } from '@/utils/parser/parse-sort-order';
import { isPermissionGranted } from '@/utils/predicate/is-permission-granted';

const SORTABLE_FIELD_LIST = ['customerName', 'departureDate', 'createdAt'] as const;

const BOOKING_STATUS_LIST = Object.values(BOOKING_STATUS);

type BookingSortField = (typeof SORTABLE_FIELD_LIST)[number];

interface BookingListParam {
  page?: string;
  limit?: string;
  search?: string;
  sortBy?: string;
  sortOrder?: string;
  tourId?: string;
  status?: string;
}

interface CmsBookingsPageProps {
  searchParams: Promise<BookingListParam>;
}

export default function CmsBookingsPage({ searchParams }: CmsBookingsPageProps) {
  return (
    <Suspense fallback={<AppContentSkeleton layout="table" />}>
      <BookingsSection searchParams={searchParams} />
    </Suspense>
  );
}

async function BookingsSection({ searchParams }: CmsBookingsPageProps) {
  const currentActorResponse = await getCurrentActorApiPrivate();
  if (!currentActorResponse.data) throw generateApiError(currentActorResponse);

  const canReadBooking = isPermissionGranted(
    currentActorResponse.data.ability.permissions,
    PERMISSION_ACTION.READ,
    PERMISSION_RESOURCE.BOOKING,
  );
  if (!canReadBooking) redirect('/');

  const canReadTour = isPermissionGranted(
    currentActorResponse.data.ability.permissions,
    PERMISSION_ACTION.READ,
    PERMISSION_RESOURCE.TOUR,
  );

  const param = await searchParams;
  const tourId = param.tourId;
  const status = parseStatus(param.status);

  const [bookingPageResponse, tourResponse] = await Promise.all([
    getBookingsApiPrivate({
      page: Number(param.page) || undefined,
      limit: Number(param.limit) || undefined,
      search: param.search,
      sortBy: parseSortBy(param.sortBy),
      sortOrder: parseSortOrder(param.sortOrder),
      tourId,
      status,
    }),
    canReadTour ? getAllToursApiPrivate({ sortBy: 'title', sortOrder: 'asc' }) : undefined,
  ]);
  if (!bookingPageResponse.data) throw generateApiError(bookingPageResponse);

  return (
    <BookingsPageContent
      bookingPage={bookingPageResponse.data}
      tourList={tourResponse?.data ?? null}
      filter={{ tourId, status }}
    />
  );
}

function parseSortBy(value?: string): BookingSortField | undefined {
  return SORTABLE_FIELD_LIST.find((field) => field === value);
}

function parseStatus(value?: string): BookingStatus | undefined {
  return BOOKING_STATUS_LIST.find((status) => status === value);
}
