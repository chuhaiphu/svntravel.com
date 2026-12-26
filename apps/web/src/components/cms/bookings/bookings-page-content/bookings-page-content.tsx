'use client';

import type {
  BookingResponse,
  BookingStatus,
  PaginatedResponse,
  TourResponse,
} from '@svntravel/contract';
import { PERMISSION_ACTION, PERMISSION_RESOURCE } from '@svntravel/permission';
import { useState } from 'react';
import { LuCalendar, LuTrash2 } from 'react-icons/lu';

import { Badge } from '@/components/primitive/badge/badge';
import { Button } from '@/components/primitive/button/button';
import { DataTable, type DataTableColumn } from '@/components/primitive/data-table/data-table';
import { Pagination } from '@/components/primitive/pagination/pagination';
import { Panel } from '@/components/primitive/panel/panel';
import { SearchInput } from '@/components/primitive/search-input/search-input';
import { SingleSelect } from '@/components/primitive/single-select/single-select';
import { Tooltip } from '@/components/primitive/tooltip/tooltip';
import {
  BookingStatusBadgeTone,
  BookingStatusDisplay,
  BookingStatusOptions,
} from '@/constants/booking-constants';
import { ALL_FILTER_VALUE } from '@/constants/filter-constants';
import { useCollectionParam } from '@/hooks/use-collection-param';
import { useCurrentActorContext } from '@/providers/cms/current-actor-provider';
import { formatCalendarDate } from '@/utils/formatter/format-calendar-date';
import { formatDate } from '@/utils/formatter/format-date';
import { formatPrice } from '@/utils/formatter/format-price';
import { formatTravelerCount } from '@/utils/formatter/format-traveler-count';

import { BookingDetailDialog } from './booking-detail-dialog/booking-detail-dialog';
import { BookingFormDialog } from './booking-form-dialog/booking-form-dialog';
import styles from './bookings-page-content.module.css';
import { DeleteBookingDialog } from './delete-booking-dialog/delete-booking-dialog';

const STATUS_OPTION_LIST = [
  { value: ALL_FILTER_VALUE, label: 'All statuses' },
  ...BookingStatusOptions,
];

interface BookingsPageContentProps {
  bookingPage: PaginatedResponse<BookingResponse>;
  tourList: TourResponse[] | null;
  filter: { tourId?: string; status?: BookingStatus };
}

export function BookingsPageContent({
  bookingPage,
  tourList,
  filter,
}: BookingsPageContentProps) {
  const { can } = useCurrentActorContext();
  const { param, isPending, setSearch, setSort, setPage, setLimit, setFilter } =
    useCollectionParam();
  const [viewingBookingId, setViewingBookingId] = useState<string | null>(null);
  const [editingBookingId, setEditingBookingId] = useState<string | null>(null);
  const [deletingBookingId, setDeletingBookingId] = useState<string | null>(null);

  const canUpdateBooking = can(PERMISSION_ACTION.UPDATE, PERMISSION_RESOURCE.BOOKING);
  const canDeleteBooking = can(PERMISSION_ACTION.DELETE, PERMISSION_RESOURCE.BOOKING);

  const tourOptionList = [
    { value: ALL_FILTER_VALUE, label: 'All tours' },
    ...(tourList ?? []).map((tour) => ({ value: tour.id, label: tour.title })),
  ];

  function handleEditBooking(bookingId: string) {
    setViewingBookingId(null);
    setEditingBookingId(bookingId);
  }

  function handleDeleteBooking(bookingId: string) {
    setViewingBookingId(null);
    setDeletingBookingId(bookingId);
  }

  const columnList: DataTableColumn<BookingResponse>[] = [
    {
      key: 'customer',
      header: 'Customer',
      sortBy: 'customerName',
      renderCell: (booking) => (
        <div className={styles.customer}>
          <BookingDetailDialog
            booking={booking}
            open={viewingBookingId === booking.id}
            onOpenChange={(isOpen) => setViewingBookingId(isOpen ? booking.id : null)}
            onEdit={canUpdateBooking ? () => handleEditBooking(booking.id) : undefined}
            onDelete={canDeleteBooking ? () => handleDeleteBooking(booking.id) : undefined}
            renderTrigger={() => (
              <button
                type="button"
                className={styles.nameButton}
                aria-label={`View booking from ${booking.customerName}`}
              >
                {booking.customerName}
              </button>
            )}
          />
          <span className={styles.email}>{booking.customerEmail}</span>
        </div>
      ),
    },
    {
      key: 'tour',
      header: 'Tour',
      renderCell: (booking) => booking.tourTitle,
    },
    {
      key: 'departureDate',
      header: 'Departure date',
      sortBy: 'departureDate',
      width: '10rem',
      renderCell: (booking) => formatCalendarDate(booking.departureDate),
    },
    {
      key: 'travelers',
      header: 'Travelers',
      width: '10rem',
      renderCell: (booking) => formatTravelerCount(booking),
    },
    {
      key: 'totalPrice',
      header: 'Total (VND)',
      xAlign: 'end',
      width: '8rem',
      renderCell: (booking) => formatPrice(booking.totalPrice),
    },
    {
      key: 'status',
      header: 'Status',
      width: '8rem',
      renderCell: (booking) => (
        <Badge tone={BookingStatusBadgeTone[booking.status]}>
          {BookingStatusDisplay[booking.status]}
        </Badge>
      ),
    },
    {
      key: 'createdAt',
      header: 'Created At',
      sortBy: 'createdAt',
      width: '8rem',
      renderCell: (booking) => formatDate(booking.createdAt),
    },
    {
      key: 'actions',
      header: 'Actions',
      xAlign: 'end',
      width: '6rem',
      renderCell: (booking) => (
        <div className={styles.rowActions}>
          {canUpdateBooking && (
            <BookingFormDialog
              booking={booking}
              open={editingBookingId === booking.id}
              onOpenChange={(isOpen) => setEditingBookingId(isOpen ? booking.id : null)}
            />
          )}

          {canDeleteBooking && (
            <DeleteBookingDialog
              booking={booking}
              open={deletingBookingId === booking.id}
              onOpenChange={(isOpen) => setDeletingBookingId(isOpen ? booking.id : null)}
              renderTrigger={() => (
                <Tooltip content="Delete">
                  <Button
                    tone="danger"
                    variant="ghost"
                    aria-label={`Delete booking from ${booking.customerName}`}
                    leftSection={<LuTrash2 aria-hidden />}
                  />
                </Tooltip>
              )}
            />
          )}
        </div>
      ),
    },
  ];

  const { items: bookingList, meta } = bookingPage;
  const hasNarrowingFilter = Boolean(param.search || filter.tourId || filter.status);

  return (
    <div className={styles.sections}>
      <div className={styles.toolbar}>
        <div className={styles.filtering}>
          <SearchInput
            defaultValue={param.search}
            placeholder="Search by name, email or phone"
            aria-label="Search bookings"
            onChange={(event) => setSearch(event.target.value)}
            classNames={{ wrapper: styles.search }}
          />

          {tourList && (
            <SingleSelect
              value={filter.tourId ?? ALL_FILTER_VALUE}
              onValueChange={(value) =>
                setFilter({ tourId: value === ALL_FILTER_VALUE ? undefined : value })
              }
              options={tourOptionList}
              ariaLabel="Filter by tour"
              classNames={{ trigger: styles.filter }}
            />
          )}

          <SingleSelect
            value={filter.status ?? ALL_FILTER_VALUE}
            onValueChange={(value) =>
              setFilter({ status: value === ALL_FILTER_VALUE ? undefined : value })
            }
            options={STATUS_OPTION_LIST}
            ariaLabel="Filter by status"
            classNames={{ trigger: styles.filter }}
          />
        </div>
      </div>

      <Panel icon={LuCalendar} title="Bookings">
        <DataTable
          columns={columnList}
          data={bookingList}
          getRowKey={(booking) => booking.id}
          onRowClick={(booking) => setViewingBookingId(booking.id)}
          ariaLabel="Bookings table"
          emptyMessage={
            hasNarrowingFilter ? 'No bookings match the filters.' : 'No bookings yet.'
          }
          isLoading={isPending}
          sortBy={param.sortBy}
          sortOrder={param.sortOrder}
          onSortChange={setSort}
        />
      </Panel>

      <Pagination
        currentPage={meta.page}
        totalPages={meta.totalPages}
        totalCount={meta.total}
        countLabel="bookings"
        onPageChange={setPage}
        pageSize={meta.limit}
        onPageSizeChange={setLimit}
        isLoading={isPending}
      />
    </div>
  );
}
