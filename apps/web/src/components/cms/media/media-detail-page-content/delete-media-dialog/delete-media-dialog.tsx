'use client';

import type { ErrorDetail, MediaResponse } from '@svntravel/contract';
import type { Route } from 'next';
import { useRouter } from 'next/navigation';
import { useState, useTransition, type ReactElement } from 'react';
import { LuTrash2, LuTriangleAlert } from 'react-icons/lu';

import { deleteMediaActionPrivate } from '@/actions/media-actions';
import { ActionErrorAlert } from '@/components/cms/_shared/action-error-alert/action-error-alert';
import { Button } from '@/components/primitive/button/button';
import { Dialog, DialogHeader } from '@/components/primitive/dialog/dialog';
import { useToastContext } from '@/providers/toast-provider';

import styles from './delete-media-dialog.module.css';

interface DeleteMediaDialogProps {
  media: MediaResponse;
  renderTrigger: () => ReactElement;
}

export function DeleteMediaDialog({ media, renderTrigger }: DeleteMediaDialogProps) {
  const router = useRouter();
  const { showToast } = useToastContext();
  const [isOpen, setIsOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [formError, setFormError] = useState<string | null>(null);
  const [formErrorDetail, setFormErrorDetail] = useState<ErrorDetail | undefined>(undefined);

  const isBlocked = formError !== null;

  function handleOpenChange(isNextOpen: boolean) {
    setIsOpen(isNextOpen);
    if (!isNextOpen) {
      setFormError(null);
      setFormErrorDetail(undefined);
    }
  }

  function handleDelete() {
    setFormError(null);
    setFormErrorDetail(undefined);

    startTransition(async () => {
      const response = await deleteMediaActionPrivate(media.id);

      if (!response.success) {
        startTransition(() => {
          setFormError(response.error);
          setFormErrorDetail(response.errorDetail);
        });
        return;
      }

      showToast({ variant: 'success', description: 'Image deleted.' });
      startTransition(() => {
        handleOpenChange(false);
        router.replace('/media' as Route);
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
          <DialogHeader icon={LuTriangleAlert} title="Cannot delete image" />
        ) : (
          <DialogHeader icon={LuTrash2} title="Delete image" tone="danger" />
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
              {isPending ? 'Deleting…' : 'Delete image'}
            </Button>
          </>
        )
      }
    >
      <div className={styles.body}>
        {!isBlocked && (
          <p className={styles.message}>
            Delete <strong>{media.title ?? media.name}</strong>? This cannot be undone.
          </p>
        )}

        {formError && (
          <ActionErrorAlert
            message={formError}
            errorDetail={formErrorDetail}
            onNavigate={() => handleOpenChange(false)}
          />
        )}
      </div>
    </Dialog>
  );
}
