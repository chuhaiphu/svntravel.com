'use client';

import type { UserResponse } from '@svntravel/contract';
import { PERMISSION_ACTION, PERMISSION_RESOURCE } from '@svntravel/permission';
import { useState } from 'react';
import { FiEdit } from 'react-icons/fi';

import { Button } from '@/components/primitive/button/button';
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
  const [isEditOpen, setIsEditOpen] = useState(false);

  const isEditable = can(PERMISSION_ACTION.UPDATE, PERMISSION_RESOURCE.USER);

  const itemList: DescriptionListItem[] = [{ term: 'Full name', description: user.fullName }];

  return (
    <section className={styles.section}>
      <header className={styles.header}>
        <div>
          <h2 className={styles.title}>Personal info</h2>
        </div>
        {isEditable && (
          <>
            <Button
              size="sm"
              leftSection={<FiEdit aria-hidden />}
              onClick={() => setIsEditOpen(true)}
            >
              Edit
            </Button>
            <UserInfoFormDialog user={user} open={isEditOpen} onOpenChange={setIsEditOpen} />
          </>
        )}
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
