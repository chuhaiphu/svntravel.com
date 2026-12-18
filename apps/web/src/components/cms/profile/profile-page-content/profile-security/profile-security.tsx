import { ACTOR_KIND, type CurrentActorResponse } from '@svntravel/contract';
import { LuKeyRound, LuMail } from 'react-icons/lu';

import { Hint } from '@/components/primitive/hint/hint';

import { ChangeEmailFormDialog } from './change-email-form-dialog/change-email-form-dialog';
import { ChangePasswordFormDialog } from './change-password-form-dialog/change-password-form-dialog';
import styles from './profile-security.module.css';

interface ProfileSecurityProps {
  actor: CurrentActorResponse;
}

export function ProfileSecurity({ actor }: ProfileSecurityProps) {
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
          {actor.kind === ACTOR_KIND.USER && <ChangeEmailFormDialog />}
        </li>

        <li className={styles.row}>
          <span className={styles.rowName}>
            <LuKeyRound className={styles.localIcon} aria-hidden />
            Password
          </span>
          <ChangePasswordFormDialog />
        </li>
      </ul>
    </section>
  );
}
