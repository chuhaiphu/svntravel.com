'use client';

import { ACTOR_KIND, type CurrentActorResponse } from '@svntravel/contract';
import { useTransition } from 'react';

import { updateProfileActionPrivate } from '@/actions/auth-actions';
import { ImageUpload } from '@/components/cms/_shared/image-upload/image-upload';
import { Badge } from '@/components/primitive/badge/badge';
import { UserStatusBadgeTone, UserStatusDisplay } from '@/constants/user-constants';
import { useToastContext } from '@/providers/toast-provider';
import { formatDate } from '@/utils/formatter/format-date';

import styles from './profile-identity.module.css';

interface ProfileIdentityProps {
  actor: CurrentActorResponse;
}

export function ProfileIdentity({ actor }: ProfileIdentityProps) {
  const { showToast } = useToastContext();
  const [isPending, startTransition] = useTransition();

  const isUser = actor.kind === ACTOR_KIND.USER;
  const displayName = actor.fullName ?? actor.email;

  function updateAvatar(avatarUrl: string | null, successMessage: string) {
    startTransition(async () => {
      const response = await updateProfileActionPrivate({ avatarUrl });
      showToast(
        response.success
          ? { variant: 'success', description: successMessage }
          : { variant: 'error', description: response.error },
      );
    });
  }

  return (
    <div className={styles.identity}>
      <ImageUpload
        size="avatar"
        imageUrl={isUser ? actor.avatarUrl : null}
        name={displayName}
        isLoading={isPending}
        onSelect={isUser ? (media) => updateAvatar(media.url, 'Avatar updated.') : undefined}
        onRemoveFile={isUser ? () => updateAvatar(null, 'Avatar removed.') : undefined}
      />

      <div className={styles.body}>
        <p className={styles.name}>{displayName}</p>
        {actor.fullName && <p className={styles.email}>{actor.email}</p>}

        <div className={styles.badges}>
          {isUser && (
            <>
              <Badge tone="brand" variant="solid">
                {actor.userRole.name}
              </Badge>
              <Badge tone={UserStatusBadgeTone[actor.status]}>
                {UserStatusDisplay[actor.status]}
              </Badge>
            </>
          )}
          {!isUser && actor.isSuperAdmin && (
            <Badge tone="brand" variant="solid">
              Super Admin
            </Badge>
          )}
        </div>

        <p className={styles.joined}>Created {formatDate(actor.createdAt)}</p>
      </div>
    </div>
  );
}
