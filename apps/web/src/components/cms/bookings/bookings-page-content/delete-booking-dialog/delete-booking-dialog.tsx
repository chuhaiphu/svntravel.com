'use client';

import type { BookingResponse } from '@svntravel/contract';
import { useState, useTransition, type ReactElement } from 'react';
import { LuTrash2, LuTriangleAlert } from 'react-icons/lu';

import { deleteBookingActionPrivate } from '@/actions/booking-actions';
import { ActionErrorAlert } from '@/components/cms/_shared/action-error-alert/action-error-alert';
import { Button } from '@/components/primitive/button/button';
import { Dialog, DialogHeader } from '@/components/primitive/dialog/dialog';
import { useToastContext } from '@/providers/toast-provider';

import styles from './delete-booking-dialog.module.css';

interface DeleteBookingDialogProps {
  booking: BookingResponse;
  renderTrigger: () => ReactElement;
  open: boolean;
  onOpenChange: (isOpen: boolean) => void;
}

export function DeleteBookingDialog({
  booking,
  renderTrigger,
  open,
  onOpenChange,
}: DeleteBookingDialogProps) {
  const { showToast } = useToastContext();
  const [isPending, startTransition] = useTransition();
  const [formError, setFormError] = useState<string | null>(null);

  const isBlocked = formError !== null;

  function handleOpenChange(isNextOpen: boolean) {
    onOpenChange(isNextOpen);
    if (!isNextOpen) setFormError(null);
  }

  function handleDelete() {
    setFormError(null);

    startTransition(async () => {
      const response = await deleteBookingActionPrivate(booking.id);

      if (!response.success) {
        startTransition(() => setFormError(response.error));
        return;
      }

      showToast({ variant: 'success', description: 'Booking deleted.' });
      startTransition(() => handleOpenChange(false));
    });
  }

  return (
    <Dialog
      open={open}
      onOpenChange={handleOpenChange}
      isLocked={isPending}
      renderHeader={() =>
        isBlocked ? (
          <DialogHeader icon={LuTriangleAlert} title="Cannot delete booking" />
        ) : (
          <DialogHeader icon={LuTrash2} title="Delete booking" tone="danger" />
        )
      }
      renderTrigger={renderTrigger}
      renderFooter={() =>
        isBlocked ? (
          <Button onClick={() => handleOpenChange(false)}>Close</Button>
        ) : (
          <>
            <Button onClick={() => handleOpenChange(false)} disabled={isPending}>
              Cancel
            </Button>
            <Button onClick={handleDelete} isLoading={isPending} tone="danger" variant="solid">
              {isPending ? 'Deleting…' : 'Delete booking'}
            </Button>
          </>
        )
      }
    >
      <div className={styles.body}>
        {!isBlocked && (
          <p className={styles.message}>
            Delete the booking from <strong>{booking.customerName}</strong>? This cannot be
            undone.
          </p>
        )}

        {formError && <ActionErrorAlert message={formError} />}
      </div>
    </Dialog>
  );
}
