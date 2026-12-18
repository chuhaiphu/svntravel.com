'use client';

import type { UserResponse } from '@svntravel/contract';
import { PERMISSION_ACTION, PERMISSION_RESOURCE } from '@svntravel/permission';
import { LuKeyRound, LuMail } from 'react-icons/lu';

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
          {isEditable && <UserEmailFormDialog user={user} />}
        </li>

        <li className={styles.row}>
          <span className={styles.rowName}>
            <LuKeyRound className={styles.localIcon} aria-hidden />
            Password
          </span>
          {isEditable && <UserPasswordFormDialog user={user} />}
        </li>
      </ul>
    </section>
  );
}
