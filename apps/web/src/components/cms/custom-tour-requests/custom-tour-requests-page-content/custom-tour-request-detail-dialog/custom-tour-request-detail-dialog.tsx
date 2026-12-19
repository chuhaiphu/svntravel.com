'use client';

import type { CustomTourRequestResponse } from '@svntravel/contract';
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
import {
  CustomTourRequestStatusBadgeTone,
  CustomTourRequestStatusDisplay,
  RoomTypeDisplay,
} from '@/constants/custom-tour-request-constants';
import { ProvinceDisplay } from '@/constants/province-constants';
import { formatDate } from '@/utils/formatter/format-date';
import { formatTravelDates } from '@/utils/formatter/format-travel-dates';
import { formatTravelerCount } from '@/utils/formatter/format-traveler-count';

import styles from './custom-tour-request-detail-dialog.module.css';

// Example: 3 gives '3 stars', and 1 gives '1 star'.
// A request without a hotel rating gives null, so the row shows its empty message.
const generateHotelDescription = (hotelStarRating: number | null) => {
  if (hotelStarRating === null) return null;
  if (hotelStarRating === 1) return '1 star';

  return `${hotelStarRating} stars`;
};

interface CustomTourRequestDetailDialogProps {
  customTourRequest: CustomTourRequestResponse;
  renderTrigger: () => ReactElement;
  open: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onEdit?: () => void;
  onDelete?: () => void;
}

export function CustomTourRequestDetailDialog({
  customTourRequest,
  renderTrigger,
  open,
  onOpenChange,
  onEdit,
  onDelete,
}: CustomTourRequestDetailDialogProps) {
  const { provinces, tourCategoryTitles, roomType, status } = customTourRequest;
  const provinceNameList = provinces.map((province) => ProvinceDisplay[province]);
  const provincesDescription = provinceNameList.length > 0 ? provinceNameList.join(', ') : null;
  const tourCategoriesDescription =
    tourCategoryTitles.length > 0 ? tourCategoryTitles.join(', ') : null;
  const roomTypeDescription = roomType ? RoomTypeDisplay[roomType] : null;

  const itemList: DescriptionListItem[] = [
    { term: 'Name', description: customTourRequest.customerName },
    { term: 'Email', description: customTourRequest.customerEmail },
    { term: 'Phone', description: customTourRequest.customerPhone },
    { term: 'Travel dates', description: formatTravelDates(customTourRequest) },
    { term: 'Travelers', description: formatTravelerCount(customTourRequest) },
    { term: 'Provinces', description: provincesDescription },
    { term: 'Tour categories', description: tourCategoriesDescription },
    {
      term: 'Hotel',
      description: generateHotelDescription(customTourRequest.hotelStarRating),
    },
    { term: 'Room type', description: roomTypeDescription },
    {
      term: 'Customer note',
      description: customTourRequest.customerNote,
      emptyMessage: 'No note',
    },
    {
      term: 'Status',
      description: (
        <Badge tone={CustomTourRequestStatusBadgeTone[status]}>
          {CustomTourRequestStatusDisplay[status]}
        </Badge>
      ),
    },
    { term: 'Staff note', description: customTourRequest.staffNote, emptyMessage: 'No note' },
    { term: 'Created At', description: formatDate(customTourRequest.createdAt) },
  ];

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      renderHeader={() => <DialogHeader icon={LuEye} title="Custom tour request details" />}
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
