'use client';

import type { CreatePageRequest } from '@svntravel/contract';
import type { Route } from 'next';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { LuPlus } from 'react-icons/lu';

import { createPageActionPrivate } from '@/actions/page-actions';
import { Button } from '@/components/primitive/button/button';
import { Dialog, DialogHeader } from '@/components/primitive/dialog/dialog';
import { useToastContext } from '@/providers/toast-provider';

import { PAGE_FORM_ID, PageFormDialogContent } from './page-form-dialog-content';

interface PageFormDialogProps {
  open: boolean;
  onOpenChange: (isOpen: boolean) => void;
}

export function PageFormDialog({ open, onOpenChange }: PageFormDialogProps) {
  const router = useRouter();
  const { showToast } = useToastContext();
  const [isPending, startTransition] = useTransition();
  const [formError, setFormError] = useState<string | null>(null);

  function handleOpenChange(isNextOpen: boolean) {
    onOpenChange(isNextOpen);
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
      open={open}
      isLocked={isPending}
      onOpenChange={handleOpenChange}
      renderHeader={() => <DialogHeader icon={LuPlus} title="New page" />}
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
