'use client';

import type {
  CreateUserRoleRequest,
  PermissionGroupResponse,
  UserRoleResponse,
} from '@svntravel/contract';
import { useState, useTransition, type ReactElement } from 'react';
import { FiEdit } from 'react-icons/fi';
import { LuPlus } from 'react-icons/lu';

import {
  createUserRoleActionPrivate,
  updateUserRoleActionPrivate,
} from '@/actions/user-role-actions';
import { Button } from '@/components/primitive/button/button';
import { Dialog, DialogHeader } from '@/components/primitive/dialog/dialog';
import { useToastContext } from '@/providers/toast-provider';

import { ROLE_FORM_ID, RoleFormDialogContent } from './role-form-dialog-content';

interface RoleFormDialogProps {
  userRole?: UserRoleResponse;
  permissionGroupList: PermissionGroupResponse[];
  renderTrigger: () => ReactElement;
  open?: boolean;
  onOpenChange?: (isOpen: boolean) => void;
}

export function RoleFormDialog({
  userRole,
  permissionGroupList,
  renderTrigger,
  open,
  onOpenChange,
}: RoleFormDialogProps) {
  const { showToast } = useToastContext();
  const [isUncontrolledOpen, setIsUncontrolledOpen] = useState(false);
  const isOpen = open ?? isUncontrolledOpen;
  const [isPending, startTransition] = useTransition();
  const [formError, setFormError] = useState<string | null>(null);

  function handleOpenChange(isNextOpen: boolean) {
    setIsUncontrolledOpen(isNextOpen);
    onOpenChange?.(isNextOpen);
    if (!isNextOpen) setFormError(null);
  }

  function handleSubmit(values: CreateUserRoleRequest) {
    setFormError(null);

    startTransition(async () => {
      const response = userRole
        ? await updateUserRoleActionPrivate(userRole.id, values)
        : await createUserRoleActionPrivate(values);

      if (!response.success) {
        startTransition(() => setFormError(response.error));
        return;
      }

      showToast({
        variant: 'success',
        description: userRole ? 'Role updated.' : 'Role created.',
      });
      startTransition(() => handleOpenChange(false));
    });
  }

  const submitLabel = userRole ? 'Save' : 'Create role';
  const pendingLabel = userRole ? 'Saving…' : 'Creating…';

  return (
    <Dialog
      open={isOpen}
      isLocked={isPending}
      onOpenChange={handleOpenChange}
      renderHeader={() => (
        <DialogHeader
          icon={userRole ? FiEdit : LuPlus}
          title={userRole ? 'Edit role' : 'New role'}
        />
      )}
      renderTrigger={renderTrigger}
      size="lg"
      renderFooter={() => (
        <>
          <Button onClick={() => handleOpenChange(false)} disabled={isPending}>
            Cancel
          </Button>
          <Button
            type="submit"
            form={ROLE_FORM_ID}
            isLoading={isPending}
            tone="brand"
            variant="solid"
          >
            {isPending ? pendingLabel : submitLabel}
          </Button>
        </>
      )}
    >
      <RoleFormDialogContent
        userRole={userRole}
        permissionGroupList={permissionGroupList}
        formError={formError}
        onSubmit={handleSubmit}
      />
    </Dialog>
  );
}
