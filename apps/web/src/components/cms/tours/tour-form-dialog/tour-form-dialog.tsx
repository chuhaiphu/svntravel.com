'use client';

import type { CreateTourRequest } from '@svntravel/contract';
import type { Route } from 'next';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { LuPlus } from 'react-icons/lu';

import { createTourActionPrivate } from '@/actions/tour-actions';
import { Button } from '@/components/primitive/button/button';
import { Dialog, DialogHeader } from '@/components/primitive/dialog/dialog';
import { useToastContext } from '@/providers/toast-provider';

import { TOUR_FORM_ID, TourFormDialogContent } from './tour-form-dialog-content';

interface TourFormDialogProps {
  open: boolean;
  onOpenChange: (isOpen: boolean) => void;
}

export function TourFormDialog({ open, onOpenChange }: TourFormDialogProps) {
  const router = useRouter();
  const { showToast } = useToastContext();
  const [isPending, startTransition] = useTransition();
  const [formError, setFormError] = useState<string | null>(null);

  function handleOpenChange(isNextOpen: boolean) {
    onOpenChange(isNextOpen);
    if (!isNextOpen) setFormError(null);
  }

  function handleSubmit(input: CreateTourRequest) {
    setFormError(null);

    startTransition(async () => {
      const response = await createTourActionPrivate(input);

      if (!response.success) {
        startTransition(() => setFormError(response.error));
        return;
      }

      showToast({ variant: 'success', description: 'Tour created.' });
      startTransition(() => {
        handleOpenChange(false);
        router.push(`/tours/${response.data.id}` as Route);
      });
    });
  }

  return (
    <Dialog
      open={open}
      onOpenChange={handleOpenChange}
      isLocked={isPending}
      renderHeader={() => <DialogHeader icon={LuPlus} title="New tour" />}
      renderFooter={() => (
        <>
          <Button onClick={() => handleOpenChange(false)} disabled={isPending}>
            Cancel
          </Button>
          <Button
            type="submit"
            form={TOUR_FORM_ID}
            isLoading={isPending}
            tone="brand"
            variant="solid"
          >
            {isPending ? 'Creating…' : 'Create tour'}
          </Button>
        </>
      )}
    >
      <TourFormDialogContent formError={formError} onSubmit={handleSubmit} />
    </Dialog>
  );
}
