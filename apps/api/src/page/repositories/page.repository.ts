import type { ErrorViolation } from '@svntravel/contract';

import type {
  CreatePageRecordInput,
  PageListParam,
  UpdatePageRecordInput,
} from '../page.interface.js';
import type { PagePayload } from './page.payload.js';

export abstract class PageRepository {
  abstract count(pageListParam: PageListParam): Promise<number>;

  abstract findAll(
    pageListParam: PageListParam,
    page: number,
    limit: number,
  ): Promise<PagePayload[]>;

  abstract findDetail(pageId: string): Promise<PagePayload | null>;

  abstract findDetailBySlug(slug: string, visibility?: string): Promise<PagePayload | null>;

  abstract isSlugTaken(slug: string): Promise<boolean>;

  abstract create(
    createPageRecordInput: CreatePageRecordInput,
    authorUserId: string | null,
  ): Promise<PagePayload>;

  abstract update(
    pageId: string,
    updatePageRecordInput: UpdatePageRecordInput,
  ): Promise<PagePayload>;

  abstract remove(pageId: string): Promise<void>;

  abstract countByMediaKey(mediaKey: string): Promise<number>;

  abstract findByMediaKey(mediaKey: string, limit: number): Promise<ErrorViolation[]>;
}
