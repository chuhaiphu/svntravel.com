import { Injectable } from '@nestjs/common';
import type {
  CustomTourRequestStatus,
  Province,
  RoomType,
  UpdateCustomTourRequestRequest,
} from '@svntravel/contract';

import { Prisma } from '#src/persistence/prisma/generated/client.js';
import { PrismaService } from '#src/persistence/prisma/prisma.service.js';
import { rethrowPersistenceError } from '#src/persistence/rethrow-persistence-error.prisma.js';

import type {
  CustomTourRequestListParam,
  CustomTourRequestRecordInput,
} from '../custom-tour-request.interface.js';
import type { CustomTourRequestPayload } from './custom-tour-request.payload.js';
import { CustomTourRequestRepository } from './custom-tour-request.repository.js';

const DEFAULT_SORT_BY = 'createdAt';
const DEFAULT_SORT_ORDER = 'desc';

const customTourRequestSelect = {
  id: true,
  departureDate: true,
  returnDate: true,
  adultCount: true,
  childCount: true,
  provinces: true,
  tourCategoryTitles: true,
  hotelStarRating: true,
  roomType: true,
  customerName: true,
  customerEmail: true,
  customerPhone: true,
  customerNote: true,
  status: true,
  staffNote: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.CustomTourRequestSelect;

type CustomTourRequestRow = Prisma.CustomTourRequestGetPayload<{
  select: typeof customTourRequestSelect;
}>;

const toCustomTourRequestPayload = (row: CustomTourRequestRow): CustomTourRequestPayload => ({
  ...row,
  provinces: row.provinces as Province[],
  roomType: row.roomType as RoomType | null,
  status: row.status as CustomTourRequestStatus,
  createdAt: row.createdAt.toISOString(),
  updatedAt: row.updatedAt.toISOString(),
});

const buildWhereClause = ({
  filter,
}: CustomTourRequestListParam): Prisma.CustomTourRequestWhereInput => ({
  OR: filter.search
    ? [
        { customerName: { contains: filter.search, mode: Prisma.QueryMode.insensitive } },
        { customerEmail: { contains: filter.search, mode: Prisma.QueryMode.insensitive } },
        { customerPhone: { contains: filter.search, mode: Prisma.QueryMode.insensitive } },
      ]
    : undefined,
  status: filter.status,
  createdAt:
    filter.createdAtFrom && filter.createdAtTo
      ? { gte: new Date(filter.createdAtFrom), lte: new Date(filter.createdAtTo) }
      : undefined,
});

@Injectable()
export class PrismaCustomTourRequestRepository extends CustomTourRequestRepository {
  constructor(private readonly prismaService: PrismaService) {
    super();
  }

  async count(customTourRequestListParam: CustomTourRequestListParam): Promise<number> {
    return this.prismaService.client.customTourRequest.count({
      where: buildWhereClause(customTourRequestListParam),
    });
  }

  async findAll(
    customTourRequestListParam: CustomTourRequestListParam,
    page: number,
    limit: number,
  ): Promise<CustomTourRequestPayload[]> {
    const { sortBy, sortOrder } = customTourRequestListParam.filter;

    const rowList = await this.prismaService.client.customTourRequest.findMany({
      where: buildWhereClause(customTourRequestListParam),
      select: customTourRequestSelect,
      orderBy: [
        { [sortBy ?? DEFAULT_SORT_BY]: sortOrder ?? DEFAULT_SORT_ORDER },
        { id: 'asc' },
      ],
      skip: (page - 1) * limit,
      take: limit,
    });

    return rowList.map(toCustomTourRequestPayload);
  }

  async findDetail(customTourRequestId: string): Promise<CustomTourRequestPayload | null> {
    const row = await this.prismaService.client.customTourRequest.findUnique({
      where: { id: customTourRequestId },
      select: customTourRequestSelect,
    });

    return row ? toCustomTourRequestPayload(row) : null;
  }

  async create(
    customTourRequestRecordInput: CustomTourRequestRecordInput,
  ): Promise<CustomTourRequestPayload> {
    const row = await this.prismaService.client.customTourRequest
      .create({ data: customTourRequestRecordInput, select: customTourRequestSelect })
      .catch(rethrowPersistenceError);

    return toCustomTourRequestPayload(row);
  }

  async update(
    customTourRequestId: string,
    updateCustomTourRequestRequest: UpdateCustomTourRequestRequest,
  ): Promise<CustomTourRequestPayload> {
    const row = await this.prismaService.client.customTourRequest
      .update({
        where: { id: customTourRequestId },
        data: updateCustomTourRequestRequest,
        select: customTourRequestSelect,
      })
      .catch(rethrowPersistenceError);

    return toCustomTourRequestPayload(row);
  }

  async remove(customTourRequestId: string): Promise<void> {
    await this.prismaService.client.customTourRequest.delete({
      where: { id: customTourRequestId },
    });
  }
}
