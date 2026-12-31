'use client';

import { ACTOR_KIND, type CurrentActorResponse } from '@svntravel/contract';
import { useState } from 'react';
import { LuKeyRound, LuMail } from 'react-icons/lu';

import { Button } from '@/components/primitive/button/button';
import { Hint } from '@/components/primitive/hint/hint';

import { ChangeEmailFormDialog } from './change-email-form-dialog/change-email-form-dialog';
import { ChangePasswordFormDialog } from './change-password-form-dialog/change-password-form-dialog';
import styles from './profile-security.module.css';

interface ProfileSecurityProps {
  actor: CurrentActorResponse;
}

export function ProfileSecurity({ actor }: ProfileSecurityProps) {
  const [isEmailFormOpen, setIsEmailFormOpen] = useState(false);
  const [isPasswordFormOpen, setIsPasswordFormOpen] = useState(false);

  return (
    <section className={styles.section}>
      <header className={styles.header}>
        <div className={styles.heading}>
          <h2 className={styles.title}>Sign-in</h2>
          <Hint ariaLabel="Explain the Sign-in section">How you sign in to your account.</Hint>
        </div>
      </header>

      <ul className={styles.card}>
        <li className={styles.row}>
          <span className={styles.rowName}>
            <LuMail className={styles.localIcon} aria-hidden />
            Sign-in email
          </span>
          <span className={styles.rowValue}>{actor.email}</span>
          {actor.kind === ACTOR_KIND.USER && (
            <>
              <Button size="sm" onClick={() => setIsEmailFormOpen(true)}>
                Change email
              </Button>
              <ChangeEmailFormDialog open={isEmailFormOpen} onOpenChange={setIsEmailFormOpen} />
            </>
          )}
        </li>

        <li className={styles.row}>
          <span className={styles.rowName}>
            <LuKeyRound className={styles.localIcon} aria-hidden />
            Password
          </span>
          <Button size="sm" onClick={() => setIsPasswordFormOpen(true)}>
            Change password
          </Button>
          <ChangePasswordFormDialog
            open={isPasswordFormOpen}
            onOpenChange={setIsPasswordFormOpen}
          />
        </li>
      </ul>
    </section>
  );
}
