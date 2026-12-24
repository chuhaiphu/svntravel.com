import type { ArticleLikeResponse, HttpResponse, TourLikeResponse } from '@svntravel/contract';

import type { ActionResponse } from './_base-interfaces';

export type LikeResponse = ArticleLikeResponse | TourLikeResponse;

export type GetLikeApi = (
  itemId: string,
  visitorId: string,
) => Promise<HttpResponse<LikeResponse>>;

export type LikeAction = (itemId: string) => Promise<ActionResponse<LikeResponse>>;
