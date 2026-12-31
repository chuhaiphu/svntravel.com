'use client';

import type { CurrentActorResponse } from '@svntravel/contract';
import { useState } from 'react';
import { FiEdit } from 'react-icons/fi';

import { Button } from '@/components/primitive/button/button';
import {
  DescriptionList,
  type DescriptionListItem,
} from '@/components/primitive/description-list/description-list';
import { Hint } from '@/components/primitive/hint/hint';

import { ProfileInfoFormDialog } from './profile-info-form-dialog/profile-info-form-dialog';
import styles from './profile-info.module.css';

interface ProfileInfoProps {
  actor: CurrentActorResponse;
}

export function ProfileInfo({ actor }: ProfileInfoProps) {
  const [isEditOpen, setIsEditOpen] = useState(false);
  const itemList: DescriptionListItem[] = [{ term: 'Full name', description: actor.fullName }];

  return (
    <section className={styles.section}>
      <header className={styles.header}>
        <div className={styles.heading}>
          <h2 className={styles.title}>Personal info</h2>
          <Hint ariaLabel="Explain the Personal info section">
            The basic details of your account.
          </Hint>
        </div>
        <Button
          size="sm"
          leftSection={<FiEdit aria-hidden />}
          onClick={() => setIsEditOpen(true)}
        >
          Edit
        </Button>
        <ProfileInfoFormDialog actor={actor} open={isEditOpen} onOpenChange={setIsEditOpen} />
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
