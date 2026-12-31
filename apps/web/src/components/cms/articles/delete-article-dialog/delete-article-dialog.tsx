'use client';

import type { ArticleKind, ArticleResponse } from '@svntravel/contract';
import { useState, useTransition } from 'react';
import { LuTrash2, LuTriangleAlert } from 'react-icons/lu';

import { deleteArticleActionPrivate } from '@/actions/article-actions';
import { ActionErrorAlert } from '@/components/cms/_shared/action-error-alert/action-error-alert';
import { Button } from '@/components/primitive/button/button';
import { Dialog, DialogHeader } from '@/components/primitive/dialog/dialog';
import { ArticleKindDisplay } from '@/constants/article-constants';
import { useToastContext } from '@/providers/toast-provider';

import styles from './delete-article-dialog.module.css';

interface DeleteArticleDialogProps {
  kind: ArticleKind;
  article: ArticleResponse;
  onDeleted?: () => void;
  open: boolean;
  onOpenChange: (isOpen: boolean) => void;
}

export function DeleteArticleDialog({
  kind,
  article,
  onDeleted,
  open,
  onOpenChange,
}: DeleteArticleDialogProps) {
  const { showToast } = useToastContext();
  const [isPending, startTransition] = useTransition();
  const [formError, setFormError] = useState<string | null>(null);

  const kindLabel = ArticleKindDisplay[kind];
  const kindLower = kindLabel.toLowerCase();
  const isBlocked = formError !== null;

  function handleOpenChange(isNextOpen: boolean) {
    onOpenChange(isNextOpen);
    if (!isNextOpen) setFormError(null);
  }

  function handleDelete() {
    setFormError(null);

    startTransition(async () => {
      const response = await deleteArticleActionPrivate(article.id);

      if (!response.success) {
        startTransition(() => setFormError(response.error));
        return;
      }

      showToast({ variant: 'success', description: `${kindLabel} deleted.` });
      startTransition(() => {
        handleOpenChange(false);
        onDeleted?.();
      });
    });
  }

  return (
    <Dialog
      open={open}
      isLocked={isPending}
      onOpenChange={handleOpenChange}
      renderHeader={() =>
        isBlocked ? (
          <DialogHeader icon={LuTriangleAlert} title={`Cannot delete ${kindLower}`} />
        ) : (
          <DialogHeader icon={LuTrash2} title={`Delete ${kindLower}`} tone="danger" />
        )
      }
      renderFooter={() =>
        isBlocked ? (
          <Button onClick={() => handleOpenChange(false)}>Close</Button>
        ) : (
          <>
            <Button onClick={() => handleOpenChange(false)} disabled={isPending}>
              Cancel
            </Button>
            <Button onClick={handleDelete} isLoading={isPending} tone="danger" variant="solid">
              {isPending ? 'Deleting…' : `Delete ${kindLower}`}
            </Button>
          </>
        )
      }
    >
      <div className={styles.body}>
        {!isBlocked && (
          <p className={styles.message}>
            Delete <strong>{article.title}</strong>? This cannot be undone.
          </p>
        )}

        {formError && <ActionErrorAlert message={formError} />}
      </div>
    </Dialog>
  );
}
