'use client';

import type { BookingResponse, UpdateBookingRequest } from '@svntravel/contract';
import { useState, useTransition } from 'react';
import { FiEdit } from 'react-icons/fi';

import { updateBookingActionPrivate } from '@/actions/booking-actions';
import { Button } from '@/components/primitive/button/button';
import { Dialog, DialogHeader } from '@/components/primitive/dialog/dialog';
import { useToastContext } from '@/providers/toast-provider';

import { BOOKING_FORM_ID, BookingFormDialogContent } from './booking-form-dialog-content';

interface BookingFormDialogProps {
  booking: BookingResponse;
  open: boolean;
  onOpenChange: (isOpen: boolean) => void;
}

export function BookingFormDialog({ booking, open, onOpenChange }: BookingFormDialogProps) {
  const { showToast } = useToastContext();
  const [isPending, startTransition] = useTransition();
  const [formError, setFormError] = useState<string | null>(null);

  function handleOpenChange(isNextOpen: boolean) {
    onOpenChange(isNextOpen);
    if (!isNextOpen) setFormError(null);
  }

  function handleSubmit(input: UpdateBookingRequest) {
    setFormError(null);

    startTransition(async () => {
      const response = await updateBookingActionPrivate(booking.id, input);

      if (!response.success) {
        startTransition(() => setFormError(response.error));
        return;
      }

      showToast({ variant: 'success', description: 'Booking updated.' });
      startTransition(() => handleOpenChange(false));
    });
  }

  return (
    <Dialog
      open={open}
      onOpenChange={handleOpenChange}
      isLocked={isPending}
      renderHeader={() => <DialogHeader icon={FiEdit} title="Edit booking" />}
      size="md"
      renderFooter={() => (
        <>
          <Button onClick={() => handleOpenChange(false)} disabled={isPending}>
            Cancel
          </Button>
          <Button
            type="submit"
            form={BOOKING_FORM_ID}
            isLoading={isPending}
            tone="brand"
            variant="solid"
          >
            {isPending ? 'Saving…' : 'Save'}
          </Button>
        </>
      )}
    >
      <BookingFormDialogContent
        booking={booking}
        formError={formError}
        onSubmit={handleSubmit}
      />
    </Dialog>
  );
}
