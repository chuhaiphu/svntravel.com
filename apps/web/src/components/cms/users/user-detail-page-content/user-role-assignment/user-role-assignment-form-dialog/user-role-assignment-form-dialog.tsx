'use client';

import type { UserResponse, UserRoleResponse } from '@svntravel/contract';
import { useState, useTransition } from 'react';
import { FiEdit } from 'react-icons/fi';

import { assignUserRoleActionPrivate } from '@/actions/user-actions';
import { Button } from '@/components/primitive/button/button';
import { Dialog, DialogHeader } from '@/components/primitive/dialog/dialog';
import { useToastContext } from '@/providers/toast-provider';

import {
  USER_ROLE_ASSIGNMENT_FORM_ID,
  UserRoleAssignmentFormDialogContent,
} from './user-role-assignment-form-dialog-content';

interface UserRoleAssignmentFormDialogProps {
  user: UserResponse;
  userRoleList: UserRoleResponse[];
}

export function UserRoleAssignmentFormDialog({
  user,
  userRoleList,
}: UserRoleAssignmentFormDialogProps) {
  const { showToast } = useToastContext();
  const [isOpen, setIsOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [formError, setFormError] = useState<string | null>(null);

  function handleOpenChange(isNextOpen: boolean) {
    setIsOpen(isNextOpen);
    if (!isNextOpen) setFormError(null);
  }

  function handleSubmit(userRoleId: string) {
    setFormError(null);

    startTransition(async () => {
      const response = await assignUserRoleActionPrivate(user.id, { userRoleId });
      startTransition(() => {
        if (!response.success) return setFormError(response.error);
        showToast({ variant: 'success', description: 'Role updated.' });
        handleOpenChange(false);
      });
    });
  }

  return (
    <Dialog
      open={isOpen}
      isLocked={isPending}
      onOpenChange={handleOpenChange}
      renderHeader={() => <DialogHeader icon={FiEdit} title="Change role" />}
      renderTrigger={() => (
        <Button size="sm" leftSection={<FiEdit aria-hidden />}>
          Edit
        </Button>
      )}
      renderFooter={() => (
        <>
          <Button type="button" disabled={isPending} onClick={() => handleOpenChange(false)}>
            Cancel
          </Button>
          <Button
            type="submit"
            form={USER_ROLE_ASSIGNMENT_FORM_ID}
            isLoading={isPending}
            tone="brand"
            variant="solid"
          >
            {isPending ? 'Saving…' : 'Save'}
          </Button>
        </>
      )}
    >
      <UserRoleAssignmentFormDialogContent
        user={user}
        userRoleList={userRoleList}
        formError={formError}
        onSubmit={handleSubmit}
      />
    </Dialog>
  );
}
