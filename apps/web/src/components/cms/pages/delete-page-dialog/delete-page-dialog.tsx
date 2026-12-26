'use client';

import type { PageResponse } from '@svntravel/contract';
import { useState, useTransition, type ReactElement } from 'react';
import { LuTrash2, LuTriangleAlert } from 'react-icons/lu';

import { deletePageActionPrivate } from '@/actions/page-actions';
import { ActionErrorAlert } from '@/components/cms/_shared/action-error-alert/action-error-alert';
import { Button } from '@/components/primitive/button/button';
import { Dialog, DialogHeader } from '@/components/primitive/dialog/dialog';
import { useToastContext } from '@/providers/toast-provider';

import styles from './delete-page-dialog.module.css';

interface DeletePageDialogProps {
  page: PageResponse;
  onDeleted?: () => void;
  renderTrigger: () => ReactElement;
}

export function DeletePageDialog({ page, onDeleted, renderTrigger }: DeletePageDialogProps) {
  const { showToast } = useToastContext();
  const [isOpen, setIsOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [formError, setFormError] = useState<string | null>(null);

  const isBlocked = formError !== null;

  function handleOpenChange(isNextOpen: boolean) {
    setIsOpen(isNextOpen);
    if (!isNextOpen) setFormError(null);
  }

  function handleDelete() {
    setFormError(null);

    startTransition(async () => {
      const response = await deletePageActionPrivate(page.id);

      if (!response.success) {
        startTransition(() => setFormError(response.error));
        return;
      }

      showToast({ variant: 'success', description: 'Page deleted.' });
      startTransition(() => {
        handleOpenChange(false);
        onDeleted?.();
      });
    });
  }

  return (
    <Dialog
      open={isOpen}
      isLocked={isPending}
      onOpenChange={handleOpenChange}
      renderHeader={() =>
        isBlocked ? (
          <DialogHeader icon={LuTriangleAlert} title="Cannot delete page" />
        ) : (
          <DialogHeader icon={LuTrash2} title="Delete page" tone="danger" />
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
              {isPending ? 'Deleting…' : 'Delete page'}
            </Button>
          </>
        )
      }
    >
      <div className={styles.body}>
        {!isBlocked && (
          <p className={styles.message}>
            Delete <strong>{page.title}</strong>? This cannot be undone.
          </p>
        )}

        {formError && <ActionErrorAlert message={formError} />}
      </div>
    </Dialog>
  );
}
