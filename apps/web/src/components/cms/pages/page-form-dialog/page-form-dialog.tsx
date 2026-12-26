'use client';

import type { CreatePageRequest } from '@svntravel/contract';
import type { Route } from 'next';
import { useRouter } from 'next/navigation';
import { useState, useTransition, type ReactElement } from 'react';
import { LuPlus } from 'react-icons/lu';

import { createPageActionPrivate } from '@/actions/page-actions';
import { Button } from '@/components/primitive/button/button';
import { Dialog, DialogHeader } from '@/components/primitive/dialog/dialog';
import { useToastContext } from '@/providers/toast-provider';

import { PAGE_FORM_ID, PageFormDialogContent } from './page-form-dialog-content';

interface PageFormDialogProps {
  renderTrigger: () => ReactElement;
}

export function PageFormDialog({ renderTrigger }: PageFormDialogProps) {
  const router = useRouter();
  const { showToast } = useToastContext();
  const [isOpen, setIsOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [formError, setFormError] = useState<string | null>(null);

  function handleOpenChange(isNextOpen: boolean) {
    setIsOpen(isNextOpen);
    if (!isNextOpen) setFormError(null);
  }

  function handleSubmit(input: CreatePageRequest) {
    setFormError(null);

    startTransition(async () => {
      const response = await createPageActionPrivate(input);

      if (!response.success) {
        startTransition(() => setFormError(response.error));
        return;
      }

      showToast({ variant: 'success', description: 'Page created.' });
      startTransition(() => {
        handleOpenChange(false);
        router.push(`/pages/${response.data.id}` as Route);
      });
    });
  }

  return (
    <Dialog
      open={isOpen}
      isLocked={isPending}
      onOpenChange={handleOpenChange}
      renderHeader={() => <DialogHeader icon={LuPlus} title="New page" />}
      renderTrigger={renderTrigger}
      renderFooter={() => (
        <>
          <Button onClick={() => handleOpenChange(false)} disabled={isPending}>
            Cancel
          </Button>
          <Button
            type="submit"
            form={PAGE_FORM_ID}
            isLoading={isPending}
            tone="brand"
            variant="solid"
          >
            {isPending ? 'Creating…' : 'Create page'}
          </Button>
        </>
      )}
    >
      <PageFormDialogContent formError={formError} onSubmit={handleSubmit} />
    </Dialog>
  );
}
