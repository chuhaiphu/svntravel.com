'use client';

import type { UserResponse } from '@svntravel/contract';
import { PERMISSION_ACTION, PERMISSION_RESOURCE } from '@svntravel/permission';
import { useState } from 'react';
import { LuKeyRound, LuMail } from 'react-icons/lu';

import { Button } from '@/components/primitive/button/button';
import { Hint } from '@/components/primitive/hint/hint';
import { useCurrentActorContext } from '@/providers/cms/current-actor-provider';
import { hasFullAccess } from '@/utils/predicate/has-full-access';

import { UserEmailFormDialog } from './user-email-form-dialog/user-email-form-dialog';
import { UserPasswordFormDialog } from './user-password-form-dialog/user-password-form-dialog';
import styles from './user-security.module.css';

interface UserSecurityProps {
  user: UserResponse;
}

export function UserSecurity({ user }: UserSecurityProps) {
  const { getActor, can } = useCurrentActorContext();
  const [isEmailFormOpen, setIsEmailFormOpen] = useState(false);
  const [isPasswordFormOpen, setIsPasswordFormOpen] = useState(false);

  const actor = getActor();
  const hasActorFullAccess = hasFullAccess(actor);
  const isOwnerLocked = user.userRole.isOwner && !hasActorFullAccess;
  const isEditable = can(PERMISSION_ACTION.UPDATE, PERMISSION_RESOURCE.USER) && !isOwnerLocked;

  return (
    <section className={styles.section}>
      <header className={styles.header}>
        <div className={styles.heading}>
          <h2 className={styles.title}>Sign-in</h2>
          <Hint ariaLabel="Explain the Sign-in section">
            How the user signs in to the account.
          </Hint>
        </div>
      </header>

      <ul className={styles.card}>
        <li className={styles.row}>
          <span className={styles.rowName}>
            <LuMail className={styles.localIcon} aria-hidden />
            Sign-in email
          </span>
          <span className={styles.rowValue}>{user.email}</span>
          {isEditable && (
            <>
              <Button size="sm" onClick={() => setIsEmailFormOpen(true)}>
                Change email
              </Button>
              <UserEmailFormDialog
                user={user}
                open={isEmailFormOpen}
                onOpenChange={setIsEmailFormOpen}
              />
            </>
          )}
        </li>

        <li className={styles.row}>
          <span className={styles.rowName}>
            <LuKeyRound className={styles.localIcon} aria-hidden />
            Password
          </span>
          {isEditable && (
            <>
              <Button size="sm" onClick={() => setIsPasswordFormOpen(true)}>
                Reset password
              </Button>
              <UserPasswordFormDialog
                user={user}
                open={isPasswordFormOpen}
                onOpenChange={setIsPasswordFormOpen}
              />
            </>
          )}
        </li>
      </ul>
    </section>
  );
}
