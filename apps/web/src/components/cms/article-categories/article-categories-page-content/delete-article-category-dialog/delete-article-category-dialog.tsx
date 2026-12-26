'use client';

import type { ArticleCategoryResponse, ArticleKind, ErrorDetail } from '@svntravel/contract';
import type { Route } from 'next';
import { useRouter } from 'next/navigation';
import { useState, useTransition, type ReactElement } from 'react';
import { LuTrash2, LuTriangleAlert } from 'react-icons/lu';

import { deleteArticleCategoryActionPrivate } from '@/actions/article-category-actions';
import { ActionErrorAlert } from '@/components/cms/_shared/action-error-alert/action-error-alert';
import { Button } from '@/components/primitive/button/button';
import { Dialog, DialogHeader } from '@/components/primitive/dialog/dialog';
import {
  CMS_ARTICLE_CATEGORIES_PATH_BY_ARTICLE_KIND,
  ArticleKindDisplay,
  ArticleKindPluralDisplay,
} from '@/constants/article-constants';
import { useToastContext } from '@/providers/toast-provider';

import styles from './delete-article-category-dialog.module.css';

interface DeleteArticleCategoryDialogProps {
  kind: ArticleKind;
  articleCategory: ArticleCategoryResponse;
  renderTrigger: () => ReactElement;
}

export function DeleteArticleCategoryDialog({
  kind,
  articleCategory,
  renderTrigger,
}: DeleteArticleCategoryDialogProps) {
  const router = useRouter();
  const { showToast } = useToastContext();
  const [isOpen, setIsOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [formError, setFormError] = useState<string | null>(null);
  const [formErrorDetail, setFormErrorDetail] = useState<ErrorDetail | undefined>(undefined);

  const kindLabel = ArticleKindDisplay[kind];
  const kindLower = kindLabel.toLowerCase();
  const kindPlural = ArticleKindPluralDisplay[kind];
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
      const response = await deleteArticleCategoryActionPrivate(articleCategory.id);

      if (!response.success) {
        startTransition(() => {
          setFormError(response.error);
          setFormErrorDetail(response.errorDetail);
        });
        return;
      }

      showToast({ variant: 'success', description: `${kindLabel} category deleted.` });
      startTransition(() => {
        handleOpenChange(false);
        router.replace(CMS_ARTICLE_CATEGORIES_PATH_BY_ARTICLE_KIND[kind] as Route);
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
          <DialogHeader icon={LuTriangleAlert} title={`Cannot delete ${kindLower} category`} />
        ) : (
          <DialogHeader icon={LuTrash2} title={`Delete ${kindLower} category`} tone="danger" />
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
              {isPending ? 'Deleting…' : `Delete ${kindLower} category`}
            </Button>
          </>
        )
      }
    >
      <div className={styles.body}>
        {!isBlocked && (
          <>
            <p className={styles.message}>
              Delete <strong>{articleCategory.title}</strong>? This cannot be undone.
            </p>
            <p className={styles.hint}>{kindPlural} in this category are kept.</p>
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
