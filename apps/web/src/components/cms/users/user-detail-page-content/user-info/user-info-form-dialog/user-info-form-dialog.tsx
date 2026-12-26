'use client';

import type { UpdateUserProfileRequest, UserResponse } from '@svntravel/contract';
import { useState, useTransition } from 'react';
import { FiEdit } from 'react-icons/fi';

import { updateUserActionPrivate } from '@/actions/user-actions';
import { Button } from '@/components/primitive/button/button';
import { Dialog, DialogHeader } from '@/components/primitive/dialog/dialog';
import { useToastContext } from '@/providers/toast-provider';

import { USER_INFO_FORM_ID, UserInfoFormDialogContent } from './user-info-form-dialog-content';

interface UserInfoFormDialogProps {
  user: UserResponse;
}

export function UserInfoFormDialog({ user }: UserInfoFormDialogProps) {
  const { showToast } = useToastContext();
  const [isOpen, setIsOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [formError, setFormError] = useState<string | null>(null);

  function handleOpenChange(isNextOpen: boolean) {
    setIsOpen(isNextOpen);
    if (!isNextOpen) setFormError(null);
  }

  function handleSubmit(input: UpdateUserProfileRequest) {
    setFormError(null);

    startTransition(async () => {
      const response = await updateUserActionPrivate(user.id, input);
      startTransition(() => {
        if (!response.success) return setFormError(response.error);
        showToast({ variant: 'success', description: 'Personal info updated.' });
        handleOpenChange(false);
      });
    });
  }

  return (
    <Dialog
      open={isOpen}
      isLocked={isPending}
      onOpenChange={handleOpenChange}
      renderHeader={() => <DialogHeader icon={FiEdit} title="Edit personal info" />}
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
            form={USER_INFO_FORM_ID}
            isLoading={isPending}
            tone="brand"
            variant="solid"
          >
            {isPending ? 'Saving…' : 'Save'}
          </Button>
        </>
      )}
    >
      <UserInfoFormDialogContent user={user} formError={formError} onSubmit={handleSubmit} />
    </Dialog>
  );
}
