'use client';

import type { ErrorDetail, UserRoleResponse } from '@svntravel/contract';
import { useState, useTransition, type ReactElement } from 'react';
import { LuTrash2, LuTriangleAlert } from 'react-icons/lu';

import { deleteUserRoleActionPrivate } from '@/actions/user-role-actions';
import { ActionErrorAlert } from '@/components/cms/_shared/action-error-alert/action-error-alert';
import { Button } from '@/components/primitive/button/button';
import { Dialog, DialogHeader } from '@/components/primitive/dialog/dialog';
import { useToastContext } from '@/providers/toast-provider';

import styles from './delete-role-dialog.module.css';

interface DeleteRoleDialogProps {
  userRole: UserRoleResponse;
  renderTrigger: () => ReactElement;
  open: boolean;
  onOpenChange: (isOpen: boolean) => void;
}

export function DeleteRoleDialog({
  userRole,
  renderTrigger,
  open,
  onOpenChange,
}: DeleteRoleDialogProps) {
  const { showToast } = useToastContext();
  const [isPending, startTransition] = useTransition();
  const [formError, setFormError] = useState<string | null>(null);
  const [formErrorDetail, setFormErrorDetail] = useState<ErrorDetail | undefined>(undefined);

  const isBlocked = formError !== null;

  function handleOpenChange(isNextOpen: boolean) {
    onOpenChange(isNextOpen);
    if (!isNextOpen) {
      setFormError(null);
      setFormErrorDetail(undefined);
    }
  }

  function handleDelete() {
    setFormError(null);
    setFormErrorDetail(undefined);

    startTransition(async () => {
      const response = await deleteUserRoleActionPrivate(userRole.id);

      if (!response.success) {
        startTransition(() => {
          setFormError(response.error);
          setFormErrorDetail(response.errorDetail);
        });
        return;
      }

      showToast({ variant: 'success', description: 'Role deleted.' });
      startTransition(() => handleOpenChange(false));
    });
  }

  return (
    <Dialog
      open={open}
      isLocked={isPending}
      onOpenChange={handleOpenChange}
      renderHeader={() =>
        isBlocked ? (
          <DialogHeader icon={LuTriangleAlert} title="Cannot delete role" />
        ) : (
          <DialogHeader icon={LuTrash2} title="Delete role" tone="danger" />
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
              {isPending ? 'Deleting…' : 'Delete role'}
            </Button>
          </>
        )
      }
    >
      <div className={styles.body}>
        {!isBlocked && (
          <p className={styles.message}>
            Delete role <strong>{userRole.name}</strong>? This cannot be undone.
          </p>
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
