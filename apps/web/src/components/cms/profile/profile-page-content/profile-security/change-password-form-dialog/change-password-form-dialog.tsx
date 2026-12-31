'use client';

import type { ChangePasswordRequest } from '@svntravel/contract';
import type { Route } from 'next';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { FiEdit } from 'react-icons/fi';

import { changePasswordActionPrivate } from '@/actions/auth-actions';
import { Button } from '@/components/primitive/button/button';
import { Dialog, DialogHeader } from '@/components/primitive/dialog/dialog';

import {
  CHANGE_PASSWORD_FORM_ID,
  ChangePasswordFormDialogContent,
} from './change-password-form-dialog-content';

interface ChangePasswordFormDialogProps {
  open: boolean;
  onOpenChange: (isOpen: boolean) => void;
}

export function ChangePasswordFormDialog({
  open,
  onOpenChange,
}: ChangePasswordFormDialogProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [formError, setFormError] = useState<string | null>(null);

  function handleOpenChange(isNextOpen: boolean) {
    onOpenChange(isNextOpen);
    if (!isNextOpen) setFormError(null);
  }

  function handleSubmit(input: ChangePasswordRequest) {
    setFormError(null);

    startTransition(async () => {
      const response = await changePasswordActionPrivate(input);
      if (!response.success) {
        startTransition(() => setFormError(response.error));
        return;
      }
      startTransition(() => {
        handleOpenChange(false);
        router.push('/login?password-changed=1' as Route);
      });
    });
  }

  return (
    <Dialog
      open={open}
      isLocked={isPending}
      onOpenChange={handleOpenChange}
      renderHeader={() => <DialogHeader icon={FiEdit} title="Change password" />}
      renderFooter={() => (
        <>
          <Button type="button" disabled={isPending} onClick={() => handleOpenChange(false)}>
            Cancel
          </Button>
          <Button
            type="submit"
            form={CHANGE_PASSWORD_FORM_ID}
            isLoading={isPending}
            tone="brand"
            variant="solid"
          >
            {isPending ? 'Saving…' : 'Save'}
          </Button>
        </>
      )}
    >
      <ChangePasswordFormDialogContent formError={formError} onSubmit={handleSubmit} />
    </Dialog>
  );
}
