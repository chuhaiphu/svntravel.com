import { Suspense } from 'react';

import type { GetLikeApi, LikeAction } from '@/interfaces/like-interfaces';

import { LikeButton } from './like-button/like-button';
import { LikeErrorBoundary } from './like-error-boundary/like-error-boundary';
import { LikeState } from './like-state/like-state';

interface LikeSectionProps {
  itemId: string;
  likes: number;
  getLikeApi: GetLikeApi;
  likeAction: LikeAction;
  unlikeAction: LikeAction;
}

export function LikeSection({
  itemId,
  likes,
  getLikeApi,
  likeAction,
  unlikeAction,
}: LikeSectionProps) {
  const fallbackLikeButton = (
    <LikeButton
      itemId={itemId}
      liked={false}
      likes={likes}
      likeAction={likeAction}
      unlikeAction={unlikeAction}
    />
  );

  return (
    <LikeErrorBoundary fallback={fallbackLikeButton}>
      <Suspense fallback={fallbackLikeButton}>
        <LikeState
          itemId={itemId}
          likes={likes}
          getLikeApi={getLikeApi}
          likeAction={likeAction}
          unlikeAction={unlikeAction}
        />
      </Suspense>
    </LikeErrorBoundary>
  );
}
