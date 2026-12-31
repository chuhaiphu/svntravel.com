'use client';

import type { UserResponse, UserRoleResponse } from '@svntravel/contract';
import { PERMISSION_ACTION, PERMISSION_RESOURCE } from '@svntravel/permission';
import { useState } from 'react';
import { FiEdit } from 'react-icons/fi';

import { Button } from '@/components/primitive/button/button';
import { DescriptionList } from '@/components/primitive/description-list/description-list';
import { Hint } from '@/components/primitive/hint/hint';
import { useCurrentActorContext } from '@/providers/cms/current-actor-provider';
import { hasFullAccess } from '@/utils/predicate/has-full-access';

import { UserRoleAssignmentFormDialog } from './user-role-assignment-form-dialog/user-role-assignment-form-dialog';
import styles from './user-role-assignment.module.css';

interface UserRoleAssignmentProps {
  user: UserResponse;
  userRoleList: UserRoleResponse[] | null;
}

export function UserRoleAssignment({ user, userRoleList }: UserRoleAssignmentProps) {
  const { getActor, can } = useCurrentActorContext();
  const [isEditOpen, setIsEditOpen] = useState(false);
  const actor = getActor();
  const hasActorFullAccess = hasFullAccess(actor);
  const isOwnerLocked = user.userRole.isOwner && !hasActorFullAccess;
  const isEditable = can(PERMISSION_ACTION.UPDATE, PERMISSION_RESOURCE.USER) && !isOwnerLocked;
  const canReadUserRole = can(PERMISSION_ACTION.READ, PERMISSION_RESOURCE.USER_ROLE);

  return (
    <section className={styles.section}>
      <header className={styles.header}>
        <div className={styles.heading}>
          <h2 className={styles.title}>Role</h2>
          <Hint ariaLabel="Explain the Role section">
            The role decides what the user can do in the CMS.
          </Hint>
        </div>
        {isEditable &&
          (userRoleList ? (
            <>
              <Button
                size="sm"
                leftSection={<FiEdit aria-hidden />}
                onClick={() => setIsEditOpen(true)}
              >
                Edit
              </Button>
              <UserRoleAssignmentFormDialog
                user={user}
                userRoleList={userRoleList}
                open={isEditOpen}
                onOpenChange={setIsEditOpen}
              />
            </>
          ) : (
            <div className={styles.actions}>
              <Button disabled variant="muted" size="sm">
                Edit
              </Button>
              <Hint ariaLabel="Explain the Edit button">
                {canReadUserRole
                  ? 'The role list could not be loaded.'
                  : 'You need permission to view roles to change the role.'}
              </Hint>
            </div>
          ))}
      </header>

      <DescriptionList
        itemList={[{ term: 'Current role', description: user.userRole.name }]}
        classNames={{
          root: styles.card,
          item: styles.row,
          term: styles.label,
          description: styles.value,
        }}
      />
    </section>
  );
}
