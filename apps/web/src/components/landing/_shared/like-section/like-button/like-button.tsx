'use client';

import { useTransition } from 'react';
import { LuHeart } from 'react-icons/lu';

import { Loader } from '@/components/primitive/loader/loader';
import type { LikeAction } from '@/interfaces/like-interfaces';
import { useToastContext } from '@/providers/toast-provider';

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
  const { showToast } = useToastContext();
  const [isPending, startTransition] = useTransition();

  function handleClick() {
    if (isPending) return;

    startTransition(async () => {
      const response = liked ? await unlikeAction(itemId) : await likeAction(itemId);
      if (!response.success) showToast({ variant: 'error', description: response.error });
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
      {isPending ? (
        <span className={styles.loader}>
          <Loader />
        </span>
      ) : (
        <LuHeart aria-hidden className={styles.icon} />
      )}
      <span className={styles.label}>{likes}</span>
    </button>
  );
}
