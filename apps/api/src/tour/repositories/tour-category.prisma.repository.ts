import { Injectable } from '@nestjs/common';
import {
  ERROR_RESOURCE,
  type ErrorViolation,
  type RichTextDocument,
  type Visibility,
} from '@svntravel/contract';

import { UPDATE_POSITION_OFFSET } from '#src/_common/constants/position.constant.js';
import type { TourCategoryTourLink } from '#src/_common/utils/calculator/calculate-tour-count.js';
import type { TreeLink } from '#src/_common/utils/generator/generate-ancestor-id-list.js';
import type { AdditionalMediaKeyField } from '#src/_common/utils/generator/generate-media-key-list.js';
import { buildMediaKeyClause } from '#src/persistence/build-media-key-clause.prisma.js';
import { Prisma } from '#src/persistence/prisma/generated/client.js';
import { PrismaService } from '#src/persistence/prisma/prisma.service.js';
import { rethrowPersistenceError } from '#src/persistence/rethrow-persistence-error.prisma.js';

import type {
  CreateTourCategoryRecordInput,
  UpdateTourCategoryRecordInput,
} from '../tour.interface.js';
import type { TourCategoryPayload } from './tour-category.payload.js';
import { TourCategoryRepository } from './tour-category.repository.js';

const TOUR_CATEGORY_MEDIA_KEY_COLUMN_GROUP = {
  keyColumnList: ['mainImageKey'],
  additionalMediaColumnList: ['additionalMedia'],
  richTextColumnList: ['content'],
};

const tourCategorySelect = {
  id: true,
  title: true,
  slug: true,
  position: true,
  content: true,
  parentId: true,
  mainImageKey: true,
  additionalMedia: true,
  homePosition: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.TourCategorySelect;

type TourCategoryRow = Prisma.TourCategoryGetPayload<{ select: typeof tourCategorySelect }>;

const toRichTextInput = (document: RichTextDocument | null | undefined) =>
  document === null
    ? Prisma.DbNull
    : (document as unknown as Prisma.InputJsonObject | undefined);

const toTourCategoryPayload = (row: TourCategoryRow): TourCategoryPayload => ({
  ...row,
  content: row.content as RichTextDocument | null,
  additionalMedia: row.additionalMedia as AdditionalMediaKeyField,
  createdAt: row.createdAt.toISOString(),
  updatedAt: row.updatedAt.toISOString(),
});

@Injectable()
export class PrismaTourCategoryRepository extends TourCategoryRepository {
  constructor(private readonly prismaService: PrismaService) {
    super();
  }

  async findAll(): Promise<TourCategoryPayload[]> {
    const rowList = await this.prismaService.client.tourCategory.findMany({
      select: tourCategorySelect,
      orderBy: [{ position: 'asc' }, { id: 'asc' }],
    });

    return rowList.map(toTourCategoryPayload);
  }

  async findDetail(tourCategoryId: string): Promise<TourCategoryPayload | null> {
    const row = await this.prismaService.client.tourCategory.findUnique({
      where: { id: tourCategoryId },
      select: tourCategorySelect,
    });

    return row ? toTourCategoryPayload(row) : null;
  }

  async findDetailBySlug(slug: string): Promise<TourCategoryPayload | null> {
    const row = await this.prismaService.client.tourCategory.findUnique({
      where: { slug },
      select: tourCategorySelect,
    });

    return row ? toTourCategoryPayload(row) : null;
  }

  async isSlugTaken(slug: string): Promise<boolean> {
    const tourCategory = await this.prismaService.client.tourCategory.findUnique({
      where: { slug },
      select: { id: true },
    });

    return tourCategory !== null;
  }

  async findAllLinks(): Promise<TreeLink[]> {
    return this.prismaService.client.tourCategory.findMany({
      select: { id: true, parentId: true },
    });
  }

  async findAllTourLinks(visibility: Visibility): Promise<TourCategoryTourLink[]> {
    return this.prismaService.client.tourCategoryTour.findMany({
      where: { tour: { visibility } },
      select: { tourCategoryId: true, tourId: true },
    });
  }

  async findPlacement(
    tourCategoryId: string,
  ): Promise<{ parentId: string | null; position: number } | null> {
    return this.prismaService.client.tourCategory.findUnique({
      where: { id: tourCategoryId },
      select: { parentId: true, position: true },
    });
  }

  async findExistingIds(tourCategoryIdList: string[]): Promise<string[]> {
    const rowList = await this.prismaService.client.tourCategory.findMany({
      where: { id: { in: tourCategoryIdList } },
      select: { id: true },
    });

    return rowList.map((row) => row.id);
  }

  async findMaxPosition(parentId: string | null): Promise<number> {
    const result = await this.prismaService.client.tourCategory.aggregate({
      where: { parentId },
      _max: { position: true },
    });

    return result._max.position ?? -1;
  }

  async create(
    createTourCategoryRecordInput: CreateTourCategoryRecordInput,
    parentId: string | null,
    position: number,
  ): Promise<TourCategoryPayload> {
    const row = await this.prismaService.client.tourCategory
      .create({
        data: {
          ...createTourCategoryRecordInput,
          content: toRichTextInput(createTourCategoryRecordInput.content),
          parentId,
          position,
        },
        select: tourCategorySelect,
      })
      .catch(rethrowPersistenceError);

    return toTourCategoryPayload(row);
  }

  async update(
    tourCategoryId: string,
    updateTourCategoryRecordInput: UpdateTourCategoryRecordInput,
  ): Promise<TourCategoryPayload> {
    const row = await this.prismaService.client.tourCategory
      .update({
        where: { id: tourCategoryId },
        data: {
          ...updateTourCategoryRecordInput,
          content: toRichTextInput(updateTourCategoryRecordInput.content),
          additionalMedia: updateTourCategoryRecordInput.additionalMedia as unknown as
            Prisma.InputJsonObject | undefined,
        },
        select: tourCategorySelect,
      })
      .catch(rethrowPersistenceError);

    return toTourCategoryPayload(row);
  }

  async move(tourCategoryId: string, parentId: string | null, position: number): Promise<void> {
    const placement = await this.findPlacement(tourCategoryId);
    if (!placement) return;

    const tourCategory = this.prismaService.client.tourCategory;

    await tourCategory.update({
      where: { id: tourCategoryId },
      data: { parentId: null, position: -UPDATE_POSITION_OFFSET },
    });

    await tourCategory.updateMany({
      where: { parentId: placement.parentId, position: { gt: placement.position } },
      data: { position: { increment: UPDATE_POSITION_OFFSET } },
    });
    await tourCategory.updateMany({
      where: {
        parentId: placement.parentId,
        position: { gt: placement.position + UPDATE_POSITION_OFFSET },
      },
      data: { position: { decrement: UPDATE_POSITION_OFFSET + 1 } },
    });

    await tourCategory.updateMany({
      where: { parentId, position: { gte: position } },
      data: { position: { increment: UPDATE_POSITION_OFFSET } },
    });
    await tourCategory.updateMany({
      where: { parentId, position: { gte: position + UPDATE_POSITION_OFFSET } },
      data: { position: { decrement: UPDATE_POSITION_OFFSET - 1 } },
    });

    await tourCategory.update({ where: { id: tourCategoryId }, data: { parentId, position } });
  }

  async remove(tourCategoryId: string): Promise<void> {
    const placement = await this.findPlacement(tourCategoryId);
    if (!placement) return;

    const tourCategory = this.prismaService.client.tourCategory;

    await tourCategory.delete({ where: { id: tourCategoryId } });

    await tourCategory.updateMany({
      where: { parentId: placement.parentId, position: { gt: placement.position } },
      data: { position: { increment: UPDATE_POSITION_OFFSET } },
    });
    await tourCategory.updateMany({
      where: {
        parentId: placement.parentId,
        position: { gt: placement.position + UPDATE_POSITION_OFFSET },
      },
      data: { position: { decrement: UPDATE_POSITION_OFFSET + 1 } },
    });
  }

  async countChildren(tourCategoryId: string): Promise<number> {
    return this.prismaService.client.tourCategory.count({
      where: { parentId: tourCategoryId },
    });
  }

  async findChildren(tourCategoryId: string, limit: number): Promise<ErrorViolation[]> {
    const rowList = await this.prismaService.client.tourCategory.findMany({
      where: { parentId: tourCategoryId },
      orderBy: [{ title: 'asc' }, { id: 'asc' }],
      take: limit,
      select: { id: true, title: true },
    });

    return rowList.map((row) => ({
      resource: ERROR_RESOURCE.TOUR_CATEGORY,
      id: row.id,
      name: row.title,
    }));
  }

  async countByMediaKey(mediaKey: string): Promise<number> {
    const [{ count }] = await this.prismaService.client.$queryRaw<{ count: number }[]>`
      SELECT count(*)::int AS "count" FROM "TourCategory"
      WHERE ${buildMediaKeyClause(mediaKey, TOUR_CATEGORY_MEDIA_KEY_COLUMN_GROUP)}`;

    return count;
  }

  async findByMediaKey(mediaKey: string, limit: number): Promise<ErrorViolation[]> {
    const rowList = await this.prismaService.client.$queryRaw<{ id: string; title: string }[]>`
      SELECT "id", "title" FROM "TourCategory"
      WHERE ${buildMediaKeyClause(mediaKey, TOUR_CATEGORY_MEDIA_KEY_COLUMN_GROUP)}
      ORDER BY "title" ASC, "id" ASC
      LIMIT ${limit}`;

    return rowList.map((row) => ({
      resource: ERROR_RESOURCE.TOUR_CATEGORY,
      id: row.id,
      name: row.title,
    }));
  }
}
