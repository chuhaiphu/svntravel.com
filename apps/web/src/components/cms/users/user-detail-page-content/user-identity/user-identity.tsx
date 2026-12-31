'use client';

import type { UserResponse } from '@svntravel/contract';
import { PERMISSION_ACTION, PERMISSION_RESOURCE } from '@svntravel/permission';
import { useTransition } from 'react';

import { updateUserActionPrivate } from '@/actions/user-actions';
import { ImageUpload } from '@/components/cms/_shared/image-upload/image-upload';
import { Badge } from '@/components/primitive/badge/badge';
import { UserStatusBadgeTone, UserStatusDisplay } from '@/constants/user-constants';
import { useCurrentActorContext } from '@/providers/cms/current-actor-provider';
import { useToastContext } from '@/providers/toast-provider';
import { formatDate } from '@/utils/formatter/format-date';

import styles from './user-identity.module.css';

interface UserIdentityProps {
  user: UserResponse;
}

export function UserIdentity({ user }: UserIdentityProps) {
  const { can } = useCurrentActorContext();
  const { showToast } = useToastContext();
  const [isPending, startTransition] = useTransition();

  const isEditable = can(PERMISSION_ACTION.UPDATE, PERMISSION_RESOURCE.USER);

  function updateAvatar(avatarUrl: string | null, successMessage: string) {
    startTransition(async () => {
      const response = await updateUserActionPrivate(user.id, { avatarUrl });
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
        imageUrl={user.avatarUrl}
        name={user.fullName ?? user.email}
        isLoading={isPending}
        onSelect={
          isEditable ? (media) => updateAvatar(media.url, 'Avatar updated.') : undefined
        }
        onRemoveFile={isEditable ? () => updateAvatar(null, 'Avatar removed.') : undefined}
      />

      <div className={styles.body}>
        <p className={styles.name}>{user.fullName ?? user.email}</p>
        {user.fullName && <p className={styles.email}>{user.email}</p>}

        <div className={styles.badges}>
          <Badge tone="brand" variant="solid">
            {user.userRole.name}
          </Badge>
          <Badge tone={UserStatusBadgeTone[user.status]}>
            {UserStatusDisplay[user.status]}
          </Badge>
        </div>

        <p className={styles.joined}>Created {formatDate(user.createdAt)}</p>
      </div>
    </div>
  );
}
