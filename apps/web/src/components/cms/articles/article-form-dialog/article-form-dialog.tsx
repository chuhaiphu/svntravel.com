'use client';

import type { ArticleKind, CreateArticleRequest } from '@svntravel/contract';
import type { Route } from 'next';
import { useRouter } from 'next/navigation';
import { useState, useTransition, type ReactElement } from 'react';
import { LuPlus } from 'react-icons/lu';

import { createArticleActionPrivate } from '@/actions/article-actions';
import { Button } from '@/components/primitive/button/button';
import { Dialog, DialogHeader } from '@/components/primitive/dialog/dialog';
import {
  CMS_ARTICLES_PATH_BY_ARTICLE_KIND,
  ArticleKindDisplay,
} from '@/constants/article-constants';
import { useToastContext } from '@/providers/toast-provider';

import { ARTICLE_FORM_ID, ArticleFormDialogContent } from './article-form-dialog-content';

interface ArticleFormDialogProps {
  kind: ArticleKind;
  renderTrigger: () => ReactElement;
}

export function ArticleFormDialog({ kind, renderTrigger }: ArticleFormDialogProps) {
  const router = useRouter();
  const { showToast } = useToastContext();
  const [isOpen, setIsOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [formError, setFormError] = useState<string | null>(null);

  const kindLabel = ArticleKindDisplay[kind];
  const kindLower = kindLabel.toLowerCase();

  function handleOpenChange(isNextOpen: boolean) {
    setIsOpen(isNextOpen);
    if (!isNextOpen) setFormError(null);
  }

  function handleSubmit(input: CreateArticleRequest) {
    setFormError(null);

    startTransition(async () => {
      const response = await createArticleActionPrivate(input);

      if (!response.success) {
        startTransition(() => setFormError(response.error));
        return;
      }

      showToast({ variant: 'success', description: `${kindLabel} created.` });
      startTransition(() => {
        handleOpenChange(false);
        router.push(`${CMS_ARTICLES_PATH_BY_ARTICLE_KIND[kind]}/${response.data.id}` as Route);
      });
    });
  }

  return (
    <Dialog
      open={isOpen}
      isLocked={isPending}
      onOpenChange={handleOpenChange}
      renderHeader={() => <DialogHeader icon={LuPlus} title={`New ${kindLower}`} />}
      renderTrigger={renderTrigger}
      renderFooter={() => (
        <>
          <Button onClick={() => handleOpenChange(false)} disabled={isPending}>
            Cancel
          </Button>
          <Button
            type="submit"
            form={ARTICLE_FORM_ID}
            isLoading={isPending}
            tone="brand"
            variant="solid"
          >
            {isPending ? 'Creating…' : `Create ${kindLower}`}
          </Button>
        </>
      )}
    >
      <ArticleFormDialogContent kind={kind} formError={formError} onSubmit={handleSubmit} />
    </Dialog>
  );
}
