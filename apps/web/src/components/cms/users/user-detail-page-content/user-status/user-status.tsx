'use client';

import { USER_STATUS, type UserResponse } from '@svntravel/contract';
import { PERMISSION_ACTION, PERMISSION_RESOURCE } from '@svntravel/permission';
import { useState, useTransition } from 'react';
import { LuLock, LuLockOpen, LuTrash2 } from 'react-icons/lu';

import { disableUserActionPrivate, enableUserActionPrivate } from '@/actions/user-actions';
import { Button } from '@/components/primitive/button/button';
import { Dialog, DialogHeader } from '@/components/primitive/dialog/dialog';
import { useCurrentActorContext } from '@/providers/cms/current-actor-provider';
import { useToastContext } from '@/providers/toast-provider';
import { hasFullAccess } from '@/utils/predicate/has-full-access';

import { DeleteUserDialog } from './delete-user-dialog/delete-user-dialog';
import styles from './user-status.module.css';

interface UserStatusProps {
  user: UserResponse;
}

export function UserStatus({ user }: UserStatusProps) {
  const { getActor, can } = useCurrentActorContext();
  const { showToast } = useToastContext();
  const [isStatusOpen, setIsStatusOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [formError, setFormError] = useState<string | null>(null);

  const isActive = user.status === USER_STATUS.ACTIVE;
  const actor = getActor();
  const hasActorFullAccess = hasFullAccess(actor);
  const isOwnerLocked = user.userRole.isOwner && !hasActorFullAccess;
  const canUpdateUser =
    can(PERMISSION_ACTION.UPDATE, PERMISSION_RESOURCE.USER) && !isOwnerLocked;
  const canDeleteUser =
    can(PERMISSION_ACTION.DELETE, PERMISSION_RESOURCE.USER) && !isOwnerLocked;

  function handleOpenChange(isNextOpen: boolean) {
    setIsStatusOpen(isNextOpen);
    if (!isNextOpen) setFormError(null);
  }

  function handleConfirm() {
    setFormError(null);

    startTransition(async () => {
      const response = isActive
        ? await disableUserActionPrivate(user.id)
        : await enableUserActionPrivate(user.id);

      startTransition(() => {
        if (!response.success) return setFormError(response.error);
        showToast({
          variant: 'success',
          description: isActive ? 'Account disabled.' : 'Account enabled.',
        });
        handleOpenChange(false);
      });
    });
  }

  const dialogConfig = isActive
    ? {
        title: 'Disable account',
        icon: LuLock,
        actionLabel: 'Disable account',
        pendingLabel: 'Disabling…',
        hint: 'Disabling signs the user out on every device at once. Their pages, posts and images stay.',
        isDanger: true,
      }
    : {
        title: 'Enable account',
        icon: LuLockOpen,
        actionLabel: 'Enable account',
        pendingLabel: 'Enabling…',
        hint: 'The user can sign in again with their current password.',
        isDanger: false,
      };

  if (!canUpdateUser && !canDeleteUser) return null;

  return (
    <div className={styles.actions}>
      {canUpdateUser && (
        <>
          <Button
            tone={dialogConfig.isDanger ? 'danger' : 'brand'}
            variant="solid"
            leftSection={<dialogConfig.icon aria-hidden />}
            onClick={() => setIsStatusOpen(true)}
          >
            {dialogConfig.actionLabel}
          </Button>
          <Dialog
            open={isStatusOpen}
            isLocked={isPending}
            onOpenChange={handleOpenChange}
            renderHeader={() => (
              <DialogHeader
                icon={dialogConfig.icon}
                title={dialogConfig.title}
                tone={dialogConfig.isDanger ? 'danger' : 'brand'}
              />
            )}
            renderFooter={() => (
              <>
                <Button onClick={() => handleOpenChange(false)} disabled={isPending}>
                  Cancel
                </Button>
                <Button
                  onClick={handleConfirm}
                  isLoading={isPending}
                  tone={dialogConfig.isDanger ? 'danger' : 'brand'}
                  variant="solid"
                >
                  {isPending ? dialogConfig.pendingLabel : dialogConfig.actionLabel}
                </Button>
              </>
            )}
          >
            <div className={styles.body}>
              <p className={styles.message}>
                {dialogConfig.actionLabel} <strong>{user.email}</strong>?
              </p>
              <p className={styles.hint}>{dialogConfig.hint}</p>

              {formError && (
                <p className={styles.formError} role="alert">
                  {formError}
                </p>
              )}
            </div>
          </Dialog>
        </>
      )}

      {canDeleteUser && (
        <>
          <Button
            tone="danger"
            variant="solid"
            leftSection={<LuTrash2 aria-hidden />}
            onClick={() => setIsDeleteOpen(true)}
          >
            Delete user
          </Button>
          <DeleteUserDialog user={user} open={isDeleteOpen} onOpenChange={setIsDeleteOpen} />
        </>
      )}
    </div>
  );
}
