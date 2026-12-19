import { Injectable } from '@nestjs/common';
import type { BookingStatus, UpdateBookingRequest } from '@svntravel/contract';

import { Prisma } from '#src/persistence/prisma/generated/client.js';
import { PrismaService } from '#src/persistence/prisma/prisma.service.js';
import { rethrowPersistenceError } from '#src/persistence/rethrow-persistence-error.prisma.js';

import type { BookingListParam, BookingRecordInput } from '../booking.interface.js';
import type { BookingPayload } from './booking.payload.js';
import { BookingRepository } from './booking.repository.js';

const DEFAULT_SORT_BY = 'createdAt';
const DEFAULT_SORT_ORDER = 'desc';

const bookingSelect = {
  id: true,
  tourId: true,
  tourTitle: true,
  departureDate: true,
  adultCount: true,
  childCount: true,
  adultUnitPrice: true,
  childUnitPrice: true,
  customerName: true,
  customerEmail: true,
  customerPhone: true,
  customerNote: true,
  status: true,
  staffNote: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.BookingSelect;

type BookingRow = Prisma.BookingGetPayload<{ select: typeof bookingSelect }>;

const toBookingPayload = (row: BookingRow): BookingPayload => ({
  ...row,
  status: row.status as BookingStatus,
  createdAt: row.createdAt.toISOString(),
  updatedAt: row.updatedAt.toISOString(),
});

const buildWhereClause = ({ filter }: BookingListParam): Prisma.BookingWhereInput => ({
  OR: filter.search
    ? [
        { customerName: { contains: filter.search, mode: Prisma.QueryMode.insensitive } },
        { customerEmail: { contains: filter.search, mode: Prisma.QueryMode.insensitive } },
        { customerPhone: { contains: filter.search, mode: Prisma.QueryMode.insensitive } },
      ]
    : undefined,
  tourId: filter.tourId,
  status: filter.status,
  createdAt:
    filter.createdAtFrom && filter.createdAtTo
      ? { gte: new Date(filter.createdAtFrom), lte: new Date(filter.createdAtTo) }
      : undefined,
});

@Injectable()
export class PrismaBookingRepository extends BookingRepository {
  constructor(private readonly prismaService: PrismaService) {
    super();
  }

  async count(bookingListParam: BookingListParam): Promise<number> {
    return this.prismaService.client.booking.count({
      where: buildWhereClause(bookingListParam),
    });
  }

  async findAll(
    bookingListParam: BookingListParam,
    page: number,
    limit: number,
  ): Promise<BookingPayload[]> {
    const { sortBy, sortOrder } = bookingListParam.filter;

    const rowList = await this.prismaService.client.booking.findMany({
      where: buildWhereClause(bookingListParam),
      select: bookingSelect,
      orderBy: [
        { [sortBy ?? DEFAULT_SORT_BY]: sortOrder ?? DEFAULT_SORT_ORDER },
        { id: 'asc' },
      ],
      skip: (page - 1) * limit,
      take: limit,
    });

    return rowList.map(toBookingPayload);
  }

  async findDetail(bookingId: string): Promise<BookingPayload | null> {
    const row = await this.prismaService.client.booking.findUnique({
      where: { id: bookingId },
      select: bookingSelect,
    });

    return row ? toBookingPayload(row) : null;
  }

  async create(bookingRecordInput: BookingRecordInput): Promise<BookingPayload> {
    const row = await this.prismaService.client.booking
      .create({ data: bookingRecordInput, select: bookingSelect })
      .catch(rethrowPersistenceError);

    return toBookingPayload(row);
  }

  async update(
    bookingId: string,
    updateBookingRequest: UpdateBookingRequest,
  ): Promise<BookingPayload> {
    const row = await this.prismaService.client.booking
      .update({ where: { id: bookingId }, data: updateBookingRequest, select: bookingSelect })
      .catch(rethrowPersistenceError);

    return toBookingPayload(row);
  }

  async remove(bookingId: string): Promise<void> {
    await this.prismaService.client.booking.delete({ where: { id: bookingId } });
  }
}
