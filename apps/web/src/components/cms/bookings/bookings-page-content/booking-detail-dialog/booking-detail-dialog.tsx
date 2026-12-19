'use client';

import type { BookingResponse } from '@svntravel/contract';
import type { ReactElement } from 'react';
import { FiEdit } from 'react-icons/fi';
import { LuEye, LuTrash2 } from 'react-icons/lu';

import { Badge } from '@/components/primitive/badge/badge';
import { Button } from '@/components/primitive/button/button';
import {
  DescriptionList,
  type DescriptionListItem,
} from '@/components/primitive/description-list/description-list';
import { Dialog, DialogHeader } from '@/components/primitive/dialog/dialog';
import { BookingStatusBadgeTone, BookingStatusDisplay } from '@/constants/booking-constants';
import { formatCalendarDate } from '@/utils/formatter/format-calendar-date';
import { formatDate } from '@/utils/formatter/format-date';
import { formatPrice } from '@/utils/formatter/format-price';

import styles from './booking-detail-dialog.module.css';

// Example: 1 child at 2,000,000 VND gives '1 × 2,000,000'.
// A booking without children gives null, so the row shows its empty message.
const generateChildrenDescription = ({ childCount, childUnitPrice }: BookingResponse) => {
  const hasChildren = childCount > 0 && childUnitPrice !== null;
  if (!hasChildren) return null;

  return `${childCount} × ${formatPrice(childUnitPrice)}`;
};

interface BookingDetailDialogProps {
  booking: BookingResponse;
  renderTrigger: () => ReactElement;
  open: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onEdit?: () => void;
  onDelete?: () => void;
}

export function BookingDetailDialog({
  booking,
  renderTrigger,
  open,
  onOpenChange,
  onEdit,
  onDelete,
}: BookingDetailDialogProps) {
  const itemList: DescriptionListItem[] = [
    { term: 'Name', description: booking.customerName },
    { term: 'Email', description: booking.customerEmail },
    { term: 'Phone', description: booking.customerPhone },
    { term: 'Tour', description: booking.tourTitle },
    { term: 'Departure date', description: formatCalendarDate(booking.departureDate) },
    {
      term: 'Adults',
      description: `${booking.adultCount} × ${formatPrice(booking.adultUnitPrice)}`,
    },
    {
      term: 'Children',
      description: generateChildrenDescription(booking),
      emptyMessage: 'No children',
    },
    { term: 'Total', description: `${formatPrice(booking.totalPrice)} VND` },
    { term: 'Customer note', description: booking.customerNote, emptyMessage: 'No note' },
    {
      term: 'Status',
      description: (
        <Badge tone={BookingStatusBadgeTone[booking.status]}>
          {BookingStatusDisplay[booking.status]}
        </Badge>
      ),
    },
    { term: 'Staff note', description: booking.staffNote, emptyMessage: 'No note' },
    { term: 'Created At', description: formatDate(booking.createdAt) },
  ];

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      renderHeader={() => <DialogHeader icon={LuEye} title="Booking details" />}
      renderTrigger={renderTrigger}
      size="md"
      renderFooter={() => (
        <>
          {onDelete && (
            <Button
              onClick={onDelete}
              tone="danger"
              variant="solid"
              leftSection={<LuTrash2 aria-hidden />}
            >
              Delete
            </Button>
          )}
          {onEdit && (
            <Button
              onClick={onEdit}
              tone="brand"
              variant="solid"
              leftSection={<FiEdit aria-hidden />}
            >
              Edit
            </Button>
          )}
          <Button onClick={() => onOpenChange(false)}>Close</Button>
        </>
      )}
    >
      <DescriptionList
        itemList={itemList}
        classNames={{ item: styles.row, term: styles.label, description: styles.value }}
      />
    </Dialog>
  );
}
