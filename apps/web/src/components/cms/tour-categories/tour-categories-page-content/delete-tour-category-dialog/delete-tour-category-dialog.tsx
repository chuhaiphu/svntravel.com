'use client';

import type { ErrorDetail, TourCategoryResponse } from '@svntravel/contract';
import type { Route } from 'next';
import { useRouter } from 'next/navigation';
import { useState, useTransition, type ReactElement } from 'react';
import { LuTrash2, LuTriangleAlert } from 'react-icons/lu';

import { deleteTourCategoryActionPrivate } from '@/actions/tour-category-actions';
import { ActionErrorAlert } from '@/components/cms/_shared/action-error-alert/action-error-alert';
import { Button } from '@/components/primitive/button/button';
import { Dialog, DialogHeader } from '@/components/primitive/dialog/dialog';
import { useToastContext } from '@/providers/toast-provider';

import styles from './delete-tour-category-dialog.module.css';

interface DeleteTourCategoryDialogProps {
  tourCategory: TourCategoryResponse;
  renderTrigger: () => ReactElement;
}

export function DeleteTourCategoryDialog({
  tourCategory,
  renderTrigger,
}: DeleteTourCategoryDialogProps) {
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
      const response = await deleteTourCategoryActionPrivate(tourCategory.id);

      if (!response.success) {
        startTransition(() => {
          setFormError(response.error);
          setFormErrorDetail(response.errorDetail);
        });
        return;
      }

      showToast({ variant: 'success', description: 'Tour category deleted.' });
      startTransition(() => {
        handleOpenChange(false);
        router.replace('/tour-categories' as Route);
      });
    });
  }

  return (
    <Dialog
      open={isOpen}
      onOpenChange={handleOpenChange}
      isLocked={isPending}
      renderHeader={() =>
        isBlocked ? (
          <DialogHeader icon={LuTriangleAlert} title="Cannot delete tour category" />
        ) : (
          <DialogHeader icon={LuTrash2} title="Delete tour category" tone="danger" />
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
              {isPending ? 'Deleting…' : 'Delete tour category'}
            </Button>
          </>
        )
      }
    >
      <div className={styles.body}>
        {!isBlocked && (
          <>
            <p className={styles.message}>
              Delete <strong>{tourCategory.title}</strong>? This cannot be undone.
            </p>
            <p className={styles.hint}>Tours in this category are kept.</p>
          </>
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
