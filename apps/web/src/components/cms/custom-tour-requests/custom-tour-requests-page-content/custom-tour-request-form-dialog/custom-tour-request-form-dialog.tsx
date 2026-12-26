'use client';

import type {
  CustomTourRequestResponse,
  UpdateCustomTourRequestRequest,
} from '@svntravel/contract';
import { useState, useTransition } from 'react';
import { FiEdit } from 'react-icons/fi';

import { updateCustomTourRequestActionPrivate } from '@/actions/custom-tour-request-actions';
import { Button } from '@/components/primitive/button/button';
import { Dialog, DialogHeader } from '@/components/primitive/dialog/dialog';
import { useToastContext } from '@/providers/toast-provider';

import {
  CUSTOM_TOUR_REQUEST_FORM_ID,
  CustomTourRequestFormDialogContent,
} from './custom-tour-request-form-dialog-content';

interface CustomTourRequestFormDialogProps {
  customTourRequest: CustomTourRequestResponse;
  open: boolean;
  onOpenChange: (isOpen: boolean) => void;
}

export function CustomTourRequestFormDialog({
  customTourRequest,
  open,
  onOpenChange,
}: CustomTourRequestFormDialogProps) {
  const { showToast } = useToastContext();
  const [isPending, startTransition] = useTransition();
  const [formError, setFormError] = useState<string | null>(null);

  function handleOpenChange(isNextOpen: boolean) {
    onOpenChange(isNextOpen);
    if (!isNextOpen) setFormError(null);
  }

  function handleSubmit(input: UpdateCustomTourRequestRequest) {
    setFormError(null);

    startTransition(async () => {
      const response = await updateCustomTourRequestActionPrivate(customTourRequest.id, input);

      if (!response.success) {
        startTransition(() => setFormError(response.error));
        return;
      }

      showToast({ variant: 'success', description: 'Custom tour request updated.' });
      startTransition(() => handleOpenChange(false));
    });
  }

  return (
    <Dialog
      open={open}
      onOpenChange={handleOpenChange}
      isLocked={isPending}
      renderHeader={() => <DialogHeader icon={FiEdit} title="Edit custom tour request" />}
      size="md"
      renderFooter={() => (
        <>
          <Button onClick={() => handleOpenChange(false)} disabled={isPending}>
            Cancel
          </Button>
          <Button
            type="submit"
            form={CUSTOM_TOUR_REQUEST_FORM_ID}
            isLoading={isPending}
            tone="brand"
            variant="solid"
          >
            {isPending ? 'Saving…' : 'Save'}
          </Button>
        </>
      )}
    >
      <CustomTourRequestFormDialogContent
        customTourRequest={customTourRequest}
        formError={formError}
        onSubmit={handleSubmit}
      />
    </Dialog>
  );
}
