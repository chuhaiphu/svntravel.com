'use client';

import type { ChangeUserEmailRequest, UserResponse } from '@svntravel/contract';
import { useState, useTransition } from 'react';
import { FiEdit } from 'react-icons/fi';

import { changeUserEmailActionPrivate } from '@/actions/user-actions';
import { Button } from '@/components/primitive/button/button';
import { Dialog, DialogHeader } from '@/components/primitive/dialog/dialog';
import { useToastContext } from '@/providers/toast-provider';

import {
  USER_EMAIL_FORM_ID,
  UserEmailFormDialogContent,
} from './user-email-form-dialog-content';

interface UserEmailFormDialogProps {
  user: UserResponse;
}

export function UserEmailFormDialog({ user }: UserEmailFormDialogProps) {
  const { showToast } = useToastContext();
  const [isOpen, setIsOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [formError, setFormError] = useState<string | null>(null);

  function handleOpenChange(isNextOpen: boolean) {
    setIsOpen(isNextOpen);
    if (!isNextOpen) setFormError(null);
  }

  function handleSubmit(input: ChangeUserEmailRequest) {
    setFormError(null);

    startTransition(async () => {
      const response = await changeUserEmailActionPrivate(user.id, input);
      startTransition(() => {
        if (!response.success) return setFormError(response.error);
        showToast({ variant: 'success', description: 'Sign-in email changed.' });
        handleOpenChange(false);
      });
    });
  }

  return (
    <Dialog
      open={isOpen}
      isLocked={isPending}
      onOpenChange={handleOpenChange}
      renderHeader={() => <DialogHeader icon={FiEdit} title="Change sign-in email" />}
      description="Changing the email sends a notice to the old address."
      renderTrigger={() => <Button size="sm">Change email</Button>}
      renderFooter={() => (
        <>
          <Button type="button" disabled={isPending} onClick={() => handleOpenChange(false)}>
            Cancel
          </Button>
          <Button
            type="submit"
            form={USER_EMAIL_FORM_ID}
            isLoading={isPending}
            tone="brand"
            variant="solid"
          >
            {isPending ? 'Saving…' : 'Save'}
          </Button>
        </>
      )}
    >
      <UserEmailFormDialogContent user={user} formError={formError} onSubmit={handleSubmit} />
    </Dialog>
  );
}
