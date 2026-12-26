'use client';

import type { ResetUserPasswordRequest, UserResponse } from '@svntravel/contract';
import { useState, useTransition } from 'react';
import { FiEdit } from 'react-icons/fi';

import { resetUserPasswordActionPrivate } from '@/actions/user-actions';
import { Button } from '@/components/primitive/button/button';
import { Dialog, DialogHeader } from '@/components/primitive/dialog/dialog';
import { useToastContext } from '@/providers/toast-provider';

import {
  USER_PASSWORD_FORM_ID,
  UserPasswordFormDialogContent,
} from './user-password-form-dialog-content';

interface UserPasswordFormDialogProps {
  user: UserResponse;
}

export function UserPasswordFormDialog({ user }: UserPasswordFormDialogProps) {
  const { showToast } = useToastContext();
  const [isOpen, setIsOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [formError, setFormError] = useState<string | null>(null);

  function handleOpenChange(isNextOpen: boolean) {
    setIsOpen(isNextOpen);
    if (!isNextOpen) setFormError(null);
  }

  function handleSubmit(input: ResetUserPasswordRequest) {
    setFormError(null);

    startTransition(async () => {
      const response = await resetUserPasswordActionPrivate(user.id, input);
      startTransition(() => {
        if (!response.success) return setFormError(response.error);
        showToast({
          variant: 'success',
          description: 'Password reset. The user has been signed out on every device.',
        });
        handleOpenChange(false);
      });
    });
  }

  return (
    <Dialog
      open={isOpen}
      isLocked={isPending}
      onOpenChange={handleOpenChange}
      renderHeader={() => <DialogHeader icon={FiEdit} title="Reset password" />}
      description="Resetting the password signs the user out on every device and sends them an email."
      renderTrigger={() => <Button size="sm">Reset password</Button>}
      renderFooter={() => (
        <>
          <Button type="button" disabled={isPending} onClick={() => handleOpenChange(false)}>
            Cancel
          </Button>
          <Button
            type="submit"
            form={USER_PASSWORD_FORM_ID}
            isLoading={isPending}
            tone="brand"
            variant="solid"
          >
            {isPending ? 'Resetting…' : 'Reset'}
          </Button>
        </>
      )}
    >
      <UserPasswordFormDialogContent formError={formError} onSubmit={handleSubmit} />
    </Dialog>
  );
}
