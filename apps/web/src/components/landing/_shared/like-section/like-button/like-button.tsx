'use client';

import { useTransition } from 'react';
import { LuHeart } from 'react-icons/lu';

import type { LikeAction } from '@/interfaces/like-interfaces';

import styles from './like-button.module.css';

interface LikeButtonProps {
  itemId: string;
  liked: boolean;
  likes: number;
  likeAction: LikeAction;
  unlikeAction: LikeAction;
}

export function LikeButton({
  itemId,
  liked,
  likes,
  likeAction,
  unlikeAction,
}: LikeButtonProps) {
  const [isPending, startTransition] = useTransition();

  function handleClick() {
    if (isPending) return;

    startTransition(async () => {
      if (liked) await unlikeAction(itemId);
      else await likeAction(itemId);
    });
  }

  return (
    <button
      type="button"
      aria-label={`Like (${likes})`}
      aria-pressed={liked}
      aria-disabled={isPending || undefined}
      onClick={handleClick}
      className={styles.button}
    >
      <LuHeart aria-hidden className={styles.icon} />
      <span className={styles.label}>{likes}</span>
    </button>
  );
}
