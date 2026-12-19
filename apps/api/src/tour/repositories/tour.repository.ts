import type { ErrorViolation } from '@svntravel/contract';

import type {
  CreateTourRecordInput,
  TourListParam,
  UpdateTourRecordInput,
} from '../tour.interface.js';
import type { TourPayload } from './tour.payload.js';

export abstract class TourRepository {
  abstract count(tourListParam: TourListParam): Promise<number>;

  abstract findAll(
    tourListParam: TourListParam,
    page: number,
    limit: number,
  ): Promise<TourPayload[]>;

  abstract findDetail(tourId: string): Promise<TourPayload | null>;

  abstract findDetailBySlug(slug: string, visibility?: string): Promise<TourPayload | null>;

  abstract isSlugTaken(slug: string): Promise<boolean>;

  abstract create(
    createTourRecordInput: CreateTourRecordInput,
    authorUserId: string | null,
  ): Promise<TourPayload>;

  abstract update(
    tourId: string,
    updateTourRecordInput: UpdateTourRecordInput,
  ): Promise<TourPayload>;

  abstract remove(tourId: string): Promise<void>;

  abstract replaceCategories(tourId: string, tourCategoryIdList: string[]): Promise<void>;

  abstract createView(
    tourId: string,
    ipAddress: string,
    viewedAt: Date,
    viewDate: string,
  ): Promise<number>;

  abstract hasLiked(tourId: string, visitorId: string): Promise<boolean>;

  abstract createLike(tourId: string, visitorId: string): Promise<number>;

  abstract removeLike(tourId: string, visitorId: string): Promise<number>;

  abstract countByMediaKey(mediaKey: string): Promise<number>;

  abstract findByMediaKey(mediaKey: string, limit: number): Promise<ErrorViolation[]>;
}
