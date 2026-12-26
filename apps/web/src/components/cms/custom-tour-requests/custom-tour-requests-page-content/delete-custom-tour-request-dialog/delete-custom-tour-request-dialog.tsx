'use client';

import type { CustomTourRequestResponse } from '@svntravel/contract';
import { useState, useTransition, type ReactElement } from 'react';
import { LuTrash2, LuTriangleAlert } from 'react-icons/lu';

import { deleteCustomTourRequestActionPrivate } from '@/actions/custom-tour-request-actions';
import { ActionErrorAlert } from '@/components/cms/_shared/action-error-alert/action-error-alert';
import { Button } from '@/components/primitive/button/button';
import { Dialog, DialogHeader } from '@/components/primitive/dialog/dialog';
import { useToastContext } from '@/providers/toast-provider';

import styles from './delete-custom-tour-request-dialog.module.css';

interface DeleteCustomTourRequestDialogProps {
  customTourRequest: CustomTourRequestResponse;
  renderTrigger: () => ReactElement;
  open: boolean;
  onOpenChange: (isOpen: boolean) => void;
}

export function DeleteCustomTourRequestDialog({
  customTourRequest,
  renderTrigger,
  open,
  onOpenChange,
}: DeleteCustomTourRequestDialogProps) {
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
      const response = await deleteCustomTourRequestActionPrivate(customTourRequest.id);

      if (!response.success) {
        startTransition(() => setFormError(response.error));
        return;
      }

      showToast({ variant: 'success', description: 'Custom tour request deleted.' });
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
          <DialogHeader icon={LuTriangleAlert} title="Cannot delete custom tour request" />
        ) : (
          <DialogHeader icon={LuTrash2} title="Delete custom tour request" tone="danger" />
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
              {isPending ? 'Deleting…' : 'Delete custom tour request'}
            </Button>
          </>
        )
      }
    >
      <div className={styles.body}>
        {!isBlocked && (
          <p className={styles.message}>
            Delete the custom tour request from{' '}
            <strong>{customTourRequest.customerName}</strong>? This cannot be undone.
          </p>
        )}

        {formError && <ActionErrorAlert message={formError} />}
      </div>
    </Dialog>
  );
}
