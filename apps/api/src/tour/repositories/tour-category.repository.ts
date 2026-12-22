import type { ErrorViolation, Visibility } from '@svntravel/contract';

import type { TourCategoryTourLink } from '#src/_common/utils/calculator/calculate-tour-count.js';
import type { TreeLink } from '#src/_common/utils/generator/generate-ancestor-id-list.js';

import type {
  CreateTourCategoryRecordInput,
  UpdateTourCategoryRecordInput,
} from '../tour.interface.js';
import type { TourCategoryPayload } from './tour-category.payload.js';

export abstract class TourCategoryRepository {
  abstract findAll(): Promise<TourCategoryPayload[]>;

  abstract findDetail(tourCategoryId: string): Promise<TourCategoryPayload | null>;

  abstract findDetailBySlug(slug: string): Promise<TourCategoryPayload | null>;

  abstract isSlugTaken(slug: string): Promise<boolean>;

  abstract findMaxPosition(parentId: string | null): Promise<number>;

  abstract findAllLinks(): Promise<TreeLink[]>;

  abstract findAllTourLinks(visibility: Visibility): Promise<TourCategoryTourLink[]>;

  abstract findPlacement(
    tourCategoryId: string,
  ): Promise<{ parentId: string | null; position: number } | null>;

  abstract findExistingIds(tourCategoryIdList: string[]): Promise<string[]>;

  abstract create(
    createTourCategoryRecordInput: CreateTourCategoryRecordInput,
    parentId: string | null,
    position: number,
  ): Promise<TourCategoryPayload>;

  abstract update(
    tourCategoryId: string,
    updateTourCategoryRecordInput: UpdateTourCategoryRecordInput,
  ): Promise<TourCategoryPayload>;

  abstract move(
    tourCategoryId: string,
    parentId: string | null,
    position: number,
  ): Promise<void>;

  abstract remove(tourCategoryId: string): Promise<void>;

  abstract countChildren(tourCategoryId: string): Promise<number>;

  abstract findChildren(tourCategoryId: string, limit: number): Promise<ErrorViolation[]>;

  abstract countByMediaKey(mediaKey: string): Promise<number>;

  abstract findByMediaKey(mediaKey: string, limit: number): Promise<ErrorViolation[]>;
}
