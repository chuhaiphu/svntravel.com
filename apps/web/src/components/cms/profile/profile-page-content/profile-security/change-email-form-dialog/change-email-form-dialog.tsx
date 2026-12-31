'use client';

import type { ConfirmEmailChangeRequest, RequestEmailChangeRequest } from '@svntravel/contract';
import type { Route } from 'next';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { FiEdit } from 'react-icons/fi';

import {
  confirmEmailChangeActionPrivate,
  requestEmailChangeActionPrivate,
} from '@/actions/auth-actions';
import { Button } from '@/components/primitive/button/button';
import { Dialog, DialogHeader } from '@/components/primitive/dialog/dialog';

import {
  CHANGE_EMAIL_CONFIRM_FORM_ID,
  CHANGE_EMAIL_REQUEST_FORM_ID,
  ChangeEmailFormDialogContent,
} from './change-email-form-dialog-content';

interface ChangeEmailFormDialogProps {
  open: boolean;
  onOpenChange: (isOpen: boolean) => void;
}

export function ChangeEmailFormDialog({ open, onOpenChange }: ChangeEmailFormDialogProps) {
  const router = useRouter();
  const [step, setStep] = useState<'request' | 'confirm'>('request');
  const [pendingEmail, setPendingEmail] = useState('');
  const [isPending, startTransition] = useTransition();
  const [formError, setFormError] = useState<string | null>(null);

  function handleOpenChange(isNextOpen: boolean) {
    onOpenChange(isNextOpen);
    if (!isNextOpen) {
      setFormError(null);
      setStep('request');
      setPendingEmail('');
    }
  }

  function handleRequestSubmit(input: RequestEmailChangeRequest) {
    setFormError(null);

    startTransition(async () => {
      const response = await requestEmailChangeActionPrivate(input);
      startTransition(() => {
        if (!response.success) return setFormError(response.error);
        setPendingEmail(input.email);
        setStep('confirm');
      });
    });
  }

  function handleConfirmSubmit(input: ConfirmEmailChangeRequest) {
    setFormError(null);

    startTransition(async () => {
      const response = await confirmEmailChangeActionPrivate(input);
      if (!response.success) {
        startTransition(() => setFormError(response.error));
        return;
      }
      startTransition(() => {
        handleOpenChange(false);
        router.push('/login?email-changed=1' as Route);
      });
    });
  }

  const isConfirmStep = step === 'confirm';

  return (
    <Dialog
      open={open}
      isLocked={isPending}
      onOpenChange={handleOpenChange}
      renderHeader={() => <DialogHeader icon={FiEdit} title="Change sign-in email" />}
      renderFooter={() => (
        <>
          <Button type="button" disabled={isPending} onClick={() => handleOpenChange(false)}>
            Cancel
          </Button>
          <Button
            type="submit"
            form={isConfirmStep ? CHANGE_EMAIL_CONFIRM_FORM_ID : CHANGE_EMAIL_REQUEST_FORM_ID}
            isLoading={isPending}
            tone="brand"
            variant="solid"
          >
            {isConfirmStep ? 'Confirm' : 'Send code'}
          </Button>
        </>
      )}
    >
      <ChangeEmailFormDialogContent
        step={step}
        pendingEmail={pendingEmail}
        formError={formError}
        onRequestSubmit={handleRequestSubmit}
        onConfirmSubmit={handleConfirmSubmit}
      />
    </Dialog>
  );
}
