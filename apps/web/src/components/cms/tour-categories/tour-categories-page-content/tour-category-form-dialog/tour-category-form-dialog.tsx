'use client';

import type { CreateTourCategoryRequest, TourCategoryResponse } from '@svntravel/contract';
import type { Route } from 'next';
import { useRouter } from 'next/navigation';
import { useState, useTransition, type ReactElement } from 'react';
import { LuPlus } from 'react-icons/lu';

import { createTourCategoryActionPrivate } from '@/actions/tour-category-actions';
import { Button } from '@/components/primitive/button/button';
import { Dialog, DialogHeader } from '@/components/primitive/dialog/dialog';
import { useToastContext } from '@/providers/toast-provider';
import type { FlatTreeNode } from '@/utils/generator/generate-flat-tree-list';
import type { TreeNode } from '@/utils/generator/generate-tree-list';

import {
  TOUR_CATEGORY_FORM_ID,
  TourCategoryFormDialogContent,
} from './tour-category-form-dialog-content';

interface TourCategoryFormDialogProps {
  flatTourCategoryList: FlatTreeNode<TreeNode<TourCategoryResponse>>[];
  renderTrigger: () => ReactElement;
}

export function TourCategoryFormDialog({
  flatTourCategoryList,
  renderTrigger,
}: TourCategoryFormDialogProps) {
  const router = useRouter();
  const { showToast } = useToastContext();
  const [isOpen, setIsOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [formError, setFormError] = useState<string | null>(null);

  function handleOpenChange(isNextOpen: boolean) {
    setIsOpen(isNextOpen);
    if (!isNextOpen) setFormError(null);
  }

  function handleSubmit(input: CreateTourCategoryRequest) {
    setFormError(null);

    startTransition(async () => {
      const response = await createTourCategoryActionPrivate(input);

      if (!response.success) {
        startTransition(() => setFormError(response.error));
        return;
      }

      showToast({ variant: 'success', description: 'Tour category created.' });
      startTransition(() => {
        handleOpenChange(false);
        router.push(`/tour-categories?id=${response.data.id}` as Route);
      });
    });
  }

  return (
    <Dialog
      open={isOpen}
      onOpenChange={handleOpenChange}
      isLocked={isPending}
      renderHeader={() => <DialogHeader icon={LuPlus} title="New tour category" />}
      renderTrigger={renderTrigger}
      renderFooter={() => (
        <>
          <Button onClick={() => handleOpenChange(false)} disabled={isPending}>
            Cancel
          </Button>
          <Button
            type="submit"
            form={TOUR_CATEGORY_FORM_ID}
            isLoading={isPending}
            tone="brand"
            variant="solid"
          >
            {isPending ? 'Creating…' : 'Create tour category'}
          </Button>
        </>
      )}
    >
      <TourCategoryFormDialogContent
        flatTourCategoryList={flatTourCategoryList}
        formError={formError}
        onSubmit={handleSubmit}
      />
    </Dialog>
  );
}
