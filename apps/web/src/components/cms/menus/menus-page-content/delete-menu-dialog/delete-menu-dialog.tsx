'use client';

import type { MenuTreeResponse } from '@svntravel/contract';
import type { Route } from 'next';
import { useRouter } from 'next/navigation';
import { useState, useTransition, type ReactElement } from 'react';
import { LuTrash2, LuTriangleAlert } from 'react-icons/lu';

import { deleteMenuActionPrivate } from '@/actions/menu-actions';
import { ActionErrorAlert } from '@/components/cms/_shared/action-error-alert/action-error-alert';
import { Button } from '@/components/primitive/button/button';
import { Dialog, DialogHeader } from '@/components/primitive/dialog/dialog';
import { useToastContext } from '@/providers/toast-provider';
import { generateFlatTreeList } from '@/utils/generator/generate-flat-tree-list';

import styles from './delete-menu-dialog.module.css';

interface DeleteMenuDialogProps {
  menu: MenuTreeResponse;
  renderTrigger: () => ReactElement;
}

export function DeleteMenuDialog({ menu, renderTrigger }: DeleteMenuDialogProps) {
  const router = useRouter();
  const { showToast } = useToastContext();
  const [isOpen, setIsOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [formError, setFormError] = useState<string | null>(null);

  const descendantCount = generateFlatTreeList(menu.children).length;
  const isBlocked = formError !== null;

  function handleOpenChange(isNextOpen: boolean) {
    setIsOpen(isNextOpen);
    if (!isNextOpen) setFormError(null);
  }

  function handleDelete() {
    setFormError(null);

    startTransition(async () => {
      const response = await deleteMenuActionPrivate(menu.id);

      if (!response.success) {
        startTransition(() => setFormError(response.error));
        return;
      }

      showToast({ variant: 'success', description: 'Menu item deleted.' });
      startTransition(() => {
        handleOpenChange(false);
        router.replace('/menus' as Route);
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
          <DialogHeader icon={LuTriangleAlert} title="Cannot delete menu item" />
        ) : (
          <DialogHeader icon={LuTrash2} title="Delete menu item" tone="danger" />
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
              {isPending ? 'Deleting…' : 'Delete menu item'}
            </Button>
          </>
        )
      }
    >
      <div className={styles.body}>
        {!isBlocked && (
          <>
            <p className={styles.message}>
              Delete <strong>{menu.title}</strong>? This cannot be undone.
            </p>
            {descendantCount > 0 && (
              <p className={styles.hint}>
                {descendantCount === 1
                  ? 'Its 1 sub-item is deleted too.'
                  : `Its ${descendantCount} sub-items are deleted too.`}
              </p>
            )}
          </>
        )}

        {formError && <ActionErrorAlert message={formError} />}
      </div>
    </Dialog>
  );
}
