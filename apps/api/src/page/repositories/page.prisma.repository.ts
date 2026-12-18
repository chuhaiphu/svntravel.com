import { Injectable } from '@nestjs/common';
import {
  ERROR_RESOURCE,
  type ErrorViolation,
  type PageType,
  type RichTextDocument,
  type Visibility,
} from '@svntravel/contract';

import type { AdditionalMediaKeyField } from '#src/_common/utils/generator/generate-media-key-list.js';
import { buildMediaKeyClause } from '#src/persistence/build-media-key-clause.prisma.js';
import { Prisma } from '#src/persistence/prisma/generated/client.js';
import { PrismaService } from '#src/persistence/prisma/prisma.service.js';
import { rethrowPersistenceError } from '#src/persistence/rethrow-persistence-error.prisma.js';

import type {
  CreatePageRecordInput,
  PageListParam,
  UpdatePageRecordInput,
} from '../page.interface.js';
import type { PagePayload } from './page.payload.js';
import { PageRepository } from './page.repository.js';

const DEFAULT_SORT_BY = 'updatedAt';
const DEFAULT_SORT_ORDER = 'desc';

const PAGE_MEDIA_KEY_COLUMN_GROUP = {
  keyColumnList: ['mainImageKey'],
  additionalMediaColumnList: ['additionalMedia'],
  richTextColumnList: ['content'],
};

const pageSelect = {
  id: true,
  title: true,
  type: true,
  slug: true,
  content: true,
  visibility: true,
  mainImageKey: true,
  additionalMedia: true,
  author: { select: { id: true, email: true, fullName: true } },
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.PageSelect;

type PageRow = Prisma.PageGetPayload<{ select: typeof pageSelect }>;

const toRichTextInput = (document: RichTextDocument | null | undefined) =>
  document === null
    ? Prisma.DbNull
    : (document as unknown as Prisma.InputJsonObject | undefined);

const toPagePayload = (row: PageRow): PagePayload => ({
  ...row,
  type: row.type as PageType,
  content: row.content as RichTextDocument | null,
  visibility: row.visibility as Visibility,
  additionalMedia: row.additionalMedia as AdditionalMediaKeyField,
  createdAt: row.createdAt.toISOString(),
  updatedAt: row.updatedAt.toISOString(),
});

const buildWhereClause = ({
  filter,
  visibilityLock,
}: PageListParam): Prisma.PageWhereInput => ({
  type: filter.type,
  visibility: visibilityLock ?? filter.visibility,
  author: filter.authorUserId ? { id: filter.authorUserId } : undefined,
  title: filter.search
    ? { contains: filter.search, mode: Prisma.QueryMode.insensitive }
    : undefined,
});

@Injectable()
export class PrismaPageRepository extends PageRepository {
  constructor(private readonly prismaService: PrismaService) {
    super();
  }

  async count(pageListParam: PageListParam): Promise<number> {
    return this.prismaService.client.page.count({
      where: buildWhereClause(pageListParam),
    });
  }

  async findAll(
    pageListParam: PageListParam,
    page: number,
    limit: number,
  ): Promise<PagePayload[]> {
    const { sortBy, sortOrder } = pageListParam.filter;

    const rowList = await this.prismaService.client.page.findMany({
      where: buildWhereClause(pageListParam),
      select: pageSelect,
      orderBy: [
        { [sortBy ?? DEFAULT_SORT_BY]: sortOrder ?? DEFAULT_SORT_ORDER },
        { id: 'asc' },
      ],
      skip: (page - 1) * limit,
      take: limit,
    });

    return rowList.map(toPagePayload);
  }

  async findDetail(pageId: string): Promise<PagePayload | null> {
    const row = await this.prismaService.client.page.findUnique({
      where: { id: pageId },
      select: pageSelect,
    });

    return row ? toPagePayload(row) : null;
  }

  async findDetailBySlug(slug: string, visibility?: string): Promise<PagePayload | null> {
    const row = await this.prismaService.client.page.findUnique({
      where: { slug, visibility },
      select: pageSelect,
    });

    return row ? toPagePayload(row) : null;
  }

  async isSlugTaken(slug: string): Promise<boolean> {
    const page = await this.prismaService.client.page.findUnique({
      where: { slug },
      select: { id: true },
    });

    return page !== null;
  }

  async create(
    createPageRecordInput: CreatePageRecordInput,
    authorUserId: string | null,
  ): Promise<PagePayload> {
    const row = await this.prismaService.client.page
      .create({
        data: {
          ...createPageRecordInput,
          content: toRichTextInput(createPageRecordInput.content),
          authorUserId,
        },
        select: pageSelect,
      })
      .catch(rethrowPersistenceError);

    return toPagePayload(row);
  }

  async update(
    pageId: string,
    updatePageRecordInput: UpdatePageRecordInput,
  ): Promise<PagePayload> {
    const row = await this.prismaService.client.page
      .update({
        where: { id: pageId },
        data: {
          ...updatePageRecordInput,
          content: toRichTextInput(updatePageRecordInput.content),
          additionalMedia: updatePageRecordInput.additionalMedia as unknown as
            Prisma.InputJsonObject | undefined,
        },
        select: pageSelect,
      })
      .catch(rethrowPersistenceError);

    return toPagePayload(row);
  }

  async remove(pageId: string): Promise<void> {
    await this.prismaService.client.page.delete({ where: { id: pageId } });
  }

  async countByMediaKey(mediaKey: string): Promise<number> {
    const [{ count }] = await this.prismaService.client.$queryRaw<{ count: number }[]>`
      SELECT count(*)::int AS "count" FROM "Page"
      WHERE ${buildMediaKeyClause(mediaKey, PAGE_MEDIA_KEY_COLUMN_GROUP)}`;

    return count;
  }

  async findByMediaKey(mediaKey: string, limit: number): Promise<ErrorViolation[]> {
    const rowList = await this.prismaService.client.$queryRaw<{ id: string; title: string }[]>`
      SELECT "id", "title" FROM "Page"
      WHERE ${buildMediaKeyClause(mediaKey, PAGE_MEDIA_KEY_COLUMN_GROUP)}
      ORDER BY "title" ASC, "id" ASC
      LIMIT ${limit}`;

    return rowList.map((row) => ({
      resource: ERROR_RESOURCE.PAGE,
      id: row.id,
      name: row.title,
    }));
  }
}
