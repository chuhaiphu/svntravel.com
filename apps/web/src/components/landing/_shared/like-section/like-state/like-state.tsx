import { cookies } from 'next/headers';

import { LikeButton } from '@/components/landing/_shared/like-section/like-button/like-button';
import { VISITOR_ID_COOKIE_NAME } from '@/constants/visitor-constants';
import type { GetLikeApi, LikeAction } from '@/interfaces/like-interfaces';

interface LikeStateProps {
  itemId: string;
  likes: number;
  getLikeApi: GetLikeApi;
  likeAction: LikeAction;
  unlikeAction: LikeAction;
}

export async function LikeState({
  itemId,
  likes,
  getLikeApi,
  likeAction,
  unlikeAction,
}: LikeStateProps) {
  const cookieStore = await cookies();
  const visitorId = cookieStore.get(VISITOR_ID_COOKIE_NAME)?.value;
  const likeResponse = visitorId ? await getLikeApi(itemId, visitorId) : undefined;
  const like = likeResponse?.data ?? { liked: false, likes };

  return (
    <LikeButton
      itemId={itemId}
      liked={like.liked}
      likes={like.likes}
      likeAction={likeAction}
      unlikeAction={unlikeAction}
    />
  );
}
