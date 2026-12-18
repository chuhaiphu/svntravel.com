'use client';

import type { UserResponse } from '@svntravel/contract';
import { PERMISSION_ACTION, PERMISSION_RESOURCE } from '@svntravel/permission';

import {
  DescriptionList,
  type DescriptionListItem,
} from '@/components/primitive/description-list/description-list';
import { useCurrentActorContext } from '@/providers/cms/current-actor-provider';

import { UserInfoFormDialog } from './user-info-form-dialog/user-info-form-dialog';
import styles from './user-info.module.css';

interface UserInfoProps {
  user: UserResponse;
}

export function UserInfo({ user }: UserInfoProps) {
  const { can } = useCurrentActorContext();

  const isEditable = can(PERMISSION_ACTION.UPDATE, PERMISSION_RESOURCE.USER);

  const itemList: DescriptionListItem[] = [{ term: 'Full name', description: user.fullName }];

  return (
    <section className={styles.section}>
      <header className={styles.header}>
        <div>
          <h2 className={styles.title}>Personal info</h2>
        </div>
        {isEditable && <UserInfoFormDialog user={user} />}
      </header>

      <DescriptionList
        itemList={itemList}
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
