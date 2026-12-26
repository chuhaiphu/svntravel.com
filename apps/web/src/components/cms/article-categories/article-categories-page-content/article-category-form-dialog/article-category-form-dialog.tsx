'use client';

import type {
  ArticleCategoryResponse,
  ArticleKind,
  CreateArticleCategoryRequest,
} from '@svntravel/contract';
import type { Route } from 'next';
import { useRouter } from 'next/navigation';
import { useState, useTransition, type ReactElement } from 'react';
import { LuPlus } from 'react-icons/lu';

import { createArticleCategoryActionPrivate } from '@/actions/article-category-actions';
import { Button } from '@/components/primitive/button/button';
import { Dialog, DialogHeader } from '@/components/primitive/dialog/dialog';
import {
  CMS_ARTICLE_CATEGORIES_PATH_BY_ARTICLE_KIND,
  ArticleKindDisplay,
} from '@/constants/article-constants';
import { useToastContext } from '@/providers/toast-provider';
import type { FlatTreeNode } from '@/utils/generator/generate-flat-tree-list';
import type { TreeNode } from '@/utils/generator/generate-tree-list';

import {
  ARTICLE_CATEGORY_FORM_ID,
  ArticleCategoryFormDialogContent,
} from './article-category-form-dialog-content';

interface ArticleCategoryFormDialogProps {
  kind: ArticleKind;
  flatArticleCategoryList: FlatTreeNode<TreeNode<ArticleCategoryResponse>>[];
  renderTrigger: () => ReactElement;
}

export function ArticleCategoryFormDialog({
  kind,
  flatArticleCategoryList,
  renderTrigger,
}: ArticleCategoryFormDialogProps) {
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

  function handleSubmit(input: CreateArticleCategoryRequest) {
    setFormError(null);

    startTransition(async () => {
      const response = await createArticleCategoryActionPrivate(input);

      if (!response.success) {
        startTransition(() => setFormError(response.error));
        return;
      }

      showToast({ variant: 'success', description: `${kindLabel} category created.` });
      startTransition(() => {
        handleOpenChange(false);
        router.push(
          `${CMS_ARTICLE_CATEGORIES_PATH_BY_ARTICLE_KIND[kind]}?id=${response.data.id}` as Route,
        );
      });
    });
  }

  return (
    <Dialog
      open={isOpen}
      isLocked={isPending}
      onOpenChange={handleOpenChange}
      renderHeader={() => <DialogHeader icon={LuPlus} title={`New ${kindLower} category`} />}
      renderTrigger={renderTrigger}
      renderFooter={() => (
        <>
          <Button onClick={() => handleOpenChange(false)} disabled={isPending}>
            Cancel
          </Button>
          <Button
            type="submit"
            form={ARTICLE_CATEGORY_FORM_ID}
            isLoading={isPending}
            tone="brand"
            variant="solid"
          >
            {isPending ? 'Creating…' : `Create ${kindLower} category`}
          </Button>
        </>
      )}
    >
      <ArticleCategoryFormDialogContent
        kind={kind}
        flatArticleCategoryList={flatArticleCategoryList}
        formError={formError}
        onSubmit={handleSubmit}
      />
    </Dialog>
  );
}
