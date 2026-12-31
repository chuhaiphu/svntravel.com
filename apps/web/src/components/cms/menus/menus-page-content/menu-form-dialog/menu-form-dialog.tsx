'use client';

import type { CreateMenuRequest, MenuTreeResponse } from '@svntravel/contract';
import type { Route } from 'next';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { LuPlus } from 'react-icons/lu';

import { createMenuActionPrivate } from '@/actions/menu-actions';
import { Button } from '@/components/primitive/button/button';
import { Dialog, DialogHeader } from '@/components/primitive/dialog/dialog';
import { useToastContext } from '@/providers/toast-provider';
import type { FlatTreeNode } from '@/utils/generator/generate-flat-tree-list';

import { MENU_FORM_ID, MenuFormDialogContent } from './menu-form-dialog-content';

interface MenuFormDialogProps {
  flatMenuList: FlatTreeNode<MenuTreeResponse>[];
  open: boolean;
  onOpenChange: (isOpen: boolean) => void;
}

export function MenuFormDialog({ flatMenuList, open, onOpenChange }: MenuFormDialogProps) {
  const router = useRouter();
  const { showToast } = useToastContext();
  const [isPending, startTransition] = useTransition();
  const [formError, setFormError] = useState<string | null>(null);

  function handleOpenChange(isNextOpen: boolean) {
    onOpenChange(isNextOpen);
    if (!isNextOpen) setFormError(null);
  }

  function handleSubmit(input: CreateMenuRequest) {
    setFormError(null);

    startTransition(async () => {
      const response = await createMenuActionPrivate(input);

      if (!response.success) {
        startTransition(() => setFormError(response.error));
        return;
      }

      showToast({ variant: 'success', description: 'Menu item created.' });
      startTransition(() => {
        handleOpenChange(false);
        router.push(`/menus?id=${response.data.id}` as Route);
      });
    });
  }

  return (
    <Dialog
      open={open}
      isLocked={isPending}
      onOpenChange={handleOpenChange}
      renderHeader={() => <DialogHeader icon={LuPlus} title="New menu item" />}
      renderFooter={() => (
        <>
          <Button onClick={() => handleOpenChange(false)} disabled={isPending}>
            Cancel
          </Button>
          <Button
            type="submit"
            form={MENU_FORM_ID}
            isLoading={isPending}
            tone="brand"
            variant="solid"
          >
            {isPending ? 'Creating…' : 'Create menu item'}
          </Button>
        </>
      )}
    >
      <MenuFormDialogContent
        flatMenuList={flatMenuList}
        formError={formError}
        onSubmit={handleSubmit}
      />
    </Dialog>
  );
}
