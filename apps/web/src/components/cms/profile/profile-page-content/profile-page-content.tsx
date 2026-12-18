'use client';

import { useCurrentActorContext } from '@/providers/cms/current-actor-provider';

import { ProfileIdentity } from './profile-identity/profile-identity';
import { ProfileInfo } from './profile-info/profile-info';
import styles from './profile-page-content.module.css';
import { ProfileSecurity } from './profile-security/profile-security';

export function ProfilePageContent() {
  const actor = useCurrentActorContext().getActor();
  if (!actor) return null;

  return (
    <div className={styles.sections}>
      <ProfileIdentity actor={actor} />
      <ProfileInfo actor={actor} />
      <ProfileSecurity actor={actor} />
    </div>
  );
}
