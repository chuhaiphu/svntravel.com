'use client';

import type { UserResponse } from '@svntravel/contract';
import type { Route } from 'next';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { LuTrash2, LuTriangleAlert } from 'react-icons/lu';

import { deleteUserActionPrivate } from '@/actions/user-actions';
import { ActionErrorAlert } from '@/components/cms/_shared/action-error-alert/action-error-alert';
import { Button } from '@/components/primitive/button/button';
import { Dialog, DialogHeader } from '@/components/primitive/dialog/dialog';
import { useToastContext } from '@/providers/toast-provider';

import styles from './delete-user-dialog.module.css';

interface DeleteUserDialogProps {
  user: UserResponse;
}

export function DeleteUserDialog({ user }: DeleteUserDialogProps) {
  const { showToast } = useToastContext();
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [formError, setFormError] = useState<string | null>(null);

  const isBlocked = formError !== null;

  function handleOpenChange(isNextOpen: boolean) {
    setIsOpen(isNextOpen);
    if (!isNextOpen) setFormError(null);
  }

  function handleDelete() {
    setFormError(null);

    startTransition(async () => {
      const response = await deleteUserActionPrivate(user.id);

      startTransition(() => {
        if (!response.success) return setFormError(response.error);
        showToast({ variant: 'success', description: 'User deleted.' });
        handleOpenChange(false);
        router.replace('/users' as Route);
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
          <DialogHeader icon={LuTriangleAlert} title="Cannot delete user" />
        ) : (
          <DialogHeader icon={LuTrash2} title="Delete user" tone="danger" />
        )
      }
      renderTrigger={() => (
        <Button tone="danger" variant="solid" leftSection={<LuTrash2 aria-hidden />}>
          Delete user
        </Button>
      )}
      renderFooter={() =>
        isBlocked ? (
          <Button onClick={() => handleOpenChange(false)}>Close</Button>
        ) : (
          <>
            <Button onClick={() => handleOpenChange(false)} disabled={isPending}>
              Cancel
            </Button>
            <Button onClick={handleDelete} isLoading={isPending} tone="danger" variant="solid">
              {isPending ? 'Deleting…' : 'Delete user'}
            </Button>
          </>
        )
      }
    >
      <div className={styles.body}>
        {!isBlocked && (
          <>
            <p className={styles.message}>
              Delete user <strong>{user.email}</strong>? This cannot be undone.
            </p>
            <p className={styles.hint}>Their pages, posts and images stay, with no author.</p>
          </>
        )}

        {formError && <ActionErrorAlert message={formError} />}
      </div>
    </Dialog>
  );
}
