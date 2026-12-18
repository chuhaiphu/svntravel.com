'use client';

import type { UserResponse, UserRoleResponse } from '@svntravel/contract';
import { useId, useState, type SubmitEvent } from 'react';

import { Hint } from '@/components/primitive/hint/hint';
import { SingleSelect } from '@/components/primitive/single-select/single-select';
import { useCurrentActorContext } from '@/providers/cms/current-actor-provider';
import { hasFullAccess } from '@/utils/predicate/has-full-access';

import styles from './user-role-assignment-form-dialog-content.module.css';

export const USER_ROLE_ASSIGNMENT_FORM_ID = 'user-role-assignment-form';

interface UserRoleAssignmentFormDialogContentProps {
  user: UserResponse;
  userRoleList: UserRoleResponse[];
  formError: string | null;
  onSubmit: (userRoleId: string) => void;
}

export function UserRoleAssignmentFormDialogContent({
  user,
  userRoleList,
  formError,
  onSubmit,
}: UserRoleAssignmentFormDialogContentProps) {
  const { getActor } = useCurrentActorContext();
  const userRoleSelectId = useId();
  const [userRoleId, setUserRoleId] = useState(user.userRole.id);

  const actor = getActor();
  const hasActorFullAccess = hasFullAccess(actor);
  const assignableRoleList = hasActorFullAccess
    ? userRoleList
    : userRoleList.filter((role) => !role.isOwner);

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    onSubmit(userRoleId);
  }

  return (
    <form
      id={USER_ROLE_ASSIGNMENT_FORM_ID}
      className={styles.form}
      onSubmit={handleSubmit}
      noValidate
    >
      <div className={styles.field}>
        <div className={styles.labelRow}>
          <label className={styles.label} htmlFor={userRoleSelectId}>
            Role
          </label>
          <Hint ariaLabel="Explain the Role field">
            The role decides what the user can do in the CMS.
          </Hint>
        </div>
        <SingleSelect
          id={userRoleSelectId}
          ariaLabel="Role"
          value={userRoleId}
          onValueChange={setUserRoleId}
          options={assignableRoleList.map((role) => ({
            value: role.id,
            label: role.name,
          }))}
          placeholder="Select a role"
          classNames={{ trigger: styles.control }}
        />
      </div>

      {formError && (
        <p className={styles.formError} role="alert">
          {formError}
        </p>
      )}
    </form>
  );
}
