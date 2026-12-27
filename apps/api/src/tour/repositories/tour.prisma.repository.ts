import { Injectable } from '@nestjs/common';
import {
  ERROR_RESOURCE,
  type ErrorViolation,
  type Province,
  type RichTextDocument,
  type Visibility,
} from '@svntravel/contract';

import type { AdditionalMediaKeyField } from '#src/_common/utils/generator/generate-media-key-list.js';
import { buildMediaKeyClause } from '#src/persistence/build-media-key-clause.prisma.js';
import { Prisma } from '#src/persistence/prisma/generated/client.js';
import { PrismaService } from '#src/persistence/prisma/prisma.service.js';
import { rethrowPersistenceError } from '#src/persistence/rethrow-persistence-error.prisma.js';

import type {
  CreateTourRecordInput,
  TourListParam,
  UpdateTourRecordInput,
} from '../tour.interface.js';
import type { TourPayload } from './tour.payload.js';
import { TourRepository } from './tour.repository.js';

const DEFAULT_SORT_BY = 'updatedAt';
const DEFAULT_SORT_ORDER = 'desc';

const TOUR_MEDIA_KEY_COLUMN_GROUP = {
  keyColumnList: ['mainImageKey'],
  additionalMediaColumnList: ['additionalMedia'],
  richTextColumnList: ['content'],
};

const tourSelect = {
  id: true,
  title: true,
  slug: true,
  mainImageKey: true,
  additionalMedia: true,
  visibility: true,
  views: true,
  likes: true,
  content: true,
  provinces: true,
  durationDays: true,
  adultPrice: true,
  discountPrice: true,
  childPrice: true,
  homePosition: true,
  author: { select: { id: true, email: true, fullName: true } },
  createdAt: true,
  updatedAt: true,
  tourCategoryTours: {
    select: {
      tourCategory: { select: { id: true, title: true, slug: true, position: true } },
    },
    orderBy: [{ position: 'asc' }, { id: 'asc' }],
  },
} satisfies Prisma.TourSelect;

type TourRow = Prisma.TourGetPayload<{ select: typeof tourSelect }>;

const toRichTextInput = (document: RichTextDocument | null | undefined) =>
  document === null
    ? Prisma.DbNull
    : (document as unknown as Prisma.InputJsonObject | undefined);

const toTourPayload = (row: TourRow): TourPayload => {
  const { tourCategoryTours, ...tourField } = row;

  return {
    ...tourField,
    content: row.content as RichTextDocument | null,
    provinces: row.provinces as Province[],
    visibility: row.visibility as Visibility,
    additionalMedia: row.additionalMedia as AdditionalMediaKeyField,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
    categories: tourCategoryTours.map((link) => link.tourCategory),
  };
};

// A tour is pinned to the home page while its homePosition holds a value.
const toHomePositionClause = (isPinned?: boolean): Prisma.TourWhereInput['homePosition'] => {
  if (isPinned === undefined) return undefined;
  if (isPinned) return { not: null };

  return null;
};

const buildWhereClause = ({
  filter,
  visibilityLock,
  tourCategoryIdList,
}: TourListParam): Prisma.TourWhereInput => ({
  visibility: visibilityLock ?? filter.visibility,
  author: filter.authorUserId ? { id: filter.authorUserId } : undefined,
  title: filter.search
    ? { contains: filter.search, mode: Prisma.QueryMode.insensitive }
    : undefined,
  homePosition: toHomePositionClause(filter.isPinned),
  provinces: filter.provinces ? { hasSome: filter.provinces } : undefined,
  tourCategoryTours: tourCategoryIdList
    ? { some: { tourCategoryId: { in: tourCategoryIdList } } }
    : undefined,
  createdAt:
    filter.createdAtFrom && filter.createdAtTo
      ? { gte: new Date(filter.createdAtFrom), lte: new Date(filter.createdAtTo) }
      : undefined,
});

@Injectable()
export class PrismaTourRepository extends TourRepository {
  constructor(private readonly prismaService: PrismaService) {
    super();
  }

  async count(tourListParam: TourListParam): Promise<number> {
    return this.prismaService.client.tour.count({
      where: buildWhereClause(tourListParam),
    });
  }

  async findAll(
    tourListParam: TourListParam,
    page: number,
    limit: number,
  ): Promise<TourPayload[]> {
    const { sortBy, sortOrder } = tourListParam.filter;

    const rowList = await this.prismaService.client.tour.findMany({
      where: buildWhereClause(tourListParam),
      select: tourSelect,
      // Two tours pinned at the same home position show the most recently updated tour first.
      orderBy: [
        { [sortBy ?? DEFAULT_SORT_BY]: sortOrder ?? DEFAULT_SORT_ORDER },
        { updatedAt: 'desc' },
        { id: 'asc' },
      ],
      skip: (page - 1) * limit,
      take: limit,
    });

    return rowList.map(toTourPayload);
  }

  async findDetail(tourId: string): Promise<TourPayload | null> {
    const row = await this.prismaService.client.tour.findUnique({
      where: { id: tourId },
      select: tourSelect,
    });

    return row ? toTourPayload(row) : null;
  }

  async findDetailBySlug(slug: string, visibility?: string): Promise<TourPayload | null> {
    const row = await this.prismaService.client.tour.findUnique({
      where: { slug, visibility },
      select: tourSelect,
    });

    return row ? toTourPayload(row) : null;
  }

  async isSlugTaken(slug: string): Promise<boolean> {
    const tour = await this.prismaService.client.tour.findUnique({
      where: { slug },
      select: { id: true },
    });

    return tour !== null;
  }

  async create(
    createTourRecordInput: CreateTourRecordInput,
    authorUserId: string | null,
  ): Promise<TourPayload> {
    const row = await this.prismaService.client.tour
      .create({
        data: {
          ...createTourRecordInput,
          content: toRichTextInput(createTourRecordInput.content),
          authorUserId,
        },
        select: tourSelect,
      })
      .catch(rethrowPersistenceError);

    return toTourPayload(row);
  }

  async update(
    tourId: string,
    updateTourRecordInput: UpdateTourRecordInput,
  ): Promise<TourPayload> {
    const row = await this.prismaService.client.tour
      .update({
        where: { id: tourId },
        data: {
          ...updateTourRecordInput,
          content: toRichTextInput(updateTourRecordInput.content),
          additionalMedia: updateTourRecordInput.additionalMedia as unknown as
            Prisma.InputJsonObject | undefined,
        },
        select: tourSelect,
      })
      .catch(rethrowPersistenceError);

    return toTourPayload(row);
  }

  async remove(tourId: string): Promise<void> {
    await this.prismaService.client.tour.delete({ where: { id: tourId } });
  }

  async replaceCategories(tourId: string, tourCategoryIdList: string[]): Promise<void> {
    await this.prismaService.client.tourCategoryTour.deleteMany({ where: { tourId } });

    if (tourCategoryIdList.length === 0) return;

    await this.prismaService.client.tourCategoryTour.createMany({
      data: tourCategoryIdList.map((tourCategoryId, linkIndex) => ({
        tourId,
        tourCategoryId,
        position: linkIndex,
      })),
    });
  }

  async createView(
    tourId: string,
    ipAddress: string,
    viewedAt: Date,
    viewDate: string,
  ): Promise<number> {
    const { count } = await this.prismaService.client.tourView.createMany({
      data: [{ tourId, ipAddress, viewedAt, viewDate }],
      skipDuplicates: true,
    });
    await this.prismaService.client.tourView.deleteMany({
      where: { viewDate: { lt: viewDate } },
    });
    const [{ views }] = await this.prismaService.client.$queryRaw<{ views: number }[]>`
      UPDATE "Tour" SET "views" = "views" + ${count}
      WHERE "id" = ${tourId}
      RETURNING "views"`;

    return views;
  }

  async hasLiked(tourId: string, visitorId: string): Promise<boolean> {
    const like = await this.prismaService.client.tourLike.findUnique({
      where: { tourId_visitorId: { tourId, visitorId } },
      select: { id: true },
    });

    return like !== null;
  }

  async createLike(tourId: string, visitorId: string): Promise<number> {
    const { count } = await this.prismaService.client.tourLike.createMany({
      data: [{ tourId, visitorId }],
      skipDuplicates: true,
    });
    const [{ likes }] = await this.prismaService.client.$queryRaw<{ likes: number }[]>`
      UPDATE "Tour" SET "likes" = "likes" + ${count}
      WHERE "id" = ${tourId}
      RETURNING "likes"`;

    return likes;
  }

  async removeLike(tourId: string, visitorId: string): Promise<number> {
    const { count } = await this.prismaService.client.tourLike.deleteMany({
      where: { tourId, visitorId },
    });
    const [{ likes }] = await this.prismaService.client.$queryRaw<{ likes: number }[]>`
      UPDATE "Tour" SET "likes" = "likes" - ${count}
      WHERE "id" = ${tourId}
      RETURNING "likes"`;

    return likes;
  }

  async countByMediaKey(mediaKey: string): Promise<number> {
    const [{ count }] = await this.prismaService.client.$queryRaw<{ count: number }[]>`
      SELECT count(*)::int AS "count" FROM "Tour"
      WHERE ${buildMediaKeyClause(mediaKey, TOUR_MEDIA_KEY_COLUMN_GROUP)}`;

    return count;
  }

  async findByMediaKey(mediaKey: string, limit: number): Promise<ErrorViolation[]> {
    const rowList = await this.prismaService.client.$queryRaw<{ id: string; title: string }[]>`
      SELECT "id", "title" FROM "Tour"
      WHERE ${buildMediaKeyClause(mediaKey, TOUR_MEDIA_KEY_COLUMN_GROUP)}
      ORDER BY "title" ASC, "id" ASC
      LIMIT ${limit}`;

    return rowList.map((row) => ({
      resource: ERROR_RESOURCE.TOUR,
      id: row.id,
      name: row.title,
    }));
  }
}
