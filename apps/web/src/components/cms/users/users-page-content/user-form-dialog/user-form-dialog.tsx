'use client';

import type { CreateUserRequest, UserRoleResponse } from '@svntravel/contract';
import { useState, useTransition, type ReactElement } from 'react';
import { LuPlus } from 'react-icons/lu';

import { createUserActionPrivate } from '@/actions/user-actions';
import { Button } from '@/components/primitive/button/button';
import { Dialog, DialogHeader } from '@/components/primitive/dialog/dialog';
import { useToastContext } from '@/providers/toast-provider';

import { USER_FORM_ID, UserFormDialogContent } from './user-form-dialog-content';

interface UserFormDialogProps {
  userRoleList: UserRoleResponse[];
  renderTrigger: () => ReactElement;
}

export function UserFormDialog({ userRoleList, renderTrigger }: UserFormDialogProps) {
  const { showToast } = useToastContext();
  const [isOpen, setIsOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [formError, setFormError] = useState<string | null>(null);

  function handleOpenChange(isNextOpen: boolean) {
    setIsOpen(isNextOpen);
    if (!isNextOpen) setFormError(null);
  }

  function handleSubmit(input: CreateUserRequest) {
    setFormError(null);

    startTransition(async () => {
      const response = await createUserActionPrivate(input);
      startTransition(() => {
        if (!response.success) return setFormError(response.error);
        showToast({
          variant: 'success',
          description: 'User created. We have emailed them the sign-in link.',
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
      renderHeader={() => <DialogHeader icon={LuPlus} title="New user" />}
      description="They sign in with the password you set here. We email them the sign-in link and their email address. Tell them the password yourself."
      renderTrigger={renderTrigger}
      renderFooter={() => (
        <>
          <Button type="button" disabled={isPending} onClick={() => handleOpenChange(false)}>
            Cancel
          </Button>
          <Button
            type="submit"
            form={USER_FORM_ID}
            isLoading={isPending}
            tone="brand"
            variant="solid"
          >
            {isPending ? 'Creating…' : 'Create user'}
          </Button>
        </>
      )}
    >
      <UserFormDialogContent
        userRoleList={userRoleList}
        formError={formError}
        onSubmit={handleSubmit}
      />
    </Dialog>
  );
}
