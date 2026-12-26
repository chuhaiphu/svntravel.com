'use client';

import { Menu } from '@base-ui/react/menu';
import { ACTOR_KIND } from '@svntravel/contract';
import type { Route } from 'next';
import Link from 'next/link';
import { useTransition } from 'react';
import { LuLogOut, LuMail, LuUserCog } from 'react-icons/lu';

import { Avatar } from '@/components/primitive/avatar/avatar';
import { Loader } from '@/components/primitive/loader/loader';
import { useCurrentActorContext } from '@/providers/cms/current-actor-provider';
import { useToastContext } from '@/providers/toast-provider';

import styles from './user-menu.module.css';

const PROFILE_HREF = '/profile' as Route;

export function UserMenu() {
  const { getActor, logout } = useCurrentActorContext();
  const { showToast } = useToastContext();
  const [isPending, startTransition] = useTransition();

  const actor = getActor();
  if (!actor) return null;

  const displayName = actor.fullName ?? actor.email;
  const avatarUrl = actor.kind === ACTOR_KIND.USER ? actor.avatarUrl : null;

  function handleLogout() {
    startTransition(async () => {
      const response = await logout();
      if (!response.success) showToast({ variant: 'error', description: response.error });
    });
  }

  return (
    <Menu.Root>
      <Menu.Trigger className={styles.trigger} aria-label="Account">
        <Avatar src={avatarUrl} name={displayName} />
      </Menu.Trigger>

      <Menu.Portal>
        <Menu.Positioner align="end" sideOffset={10}>
          <Menu.Popup className={styles.content}>
            <div className={styles.account}>
              <Avatar src={avatarUrl} name={displayName} />
              <div className={styles.accountInfo}>
                <p className={styles.accountName}>{displayName}</p>
                {actor.fullName && (
                  <p className={styles.accountContact}>
                    <LuMail aria-hidden />
                    <span className={styles.accountContactText}>{actor.email}</span>
                  </p>
                )}
              </div>
            </div>

            <Menu.Separator className={styles.separator} />

            <Menu.LinkItem
              className={styles.item}
              closeOnClick
              render={<Link href={PROFILE_HREF} />}
            >
              <LuUserCog className={styles.itemIcon} aria-hidden />
              <span className={styles.label}>Profile</span>
            </Menu.LinkItem>

            <Menu.Separator className={styles.separator} />

            <Menu.Item
              className={styles.logout}
              disabled={isPending}
              closeOnClick={false}
              onClick={handleLogout}
            >
              {isPending ? (
                <span className={styles.itemIcon}>
                  <Loader />
                </span>
              ) : (
                <LuLogOut className={styles.itemIcon} aria-hidden />
              )}
              <span className={styles.label}>{isPending ? 'Logging out…' : 'Logout'}</span>
            </Menu.Item>
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}
