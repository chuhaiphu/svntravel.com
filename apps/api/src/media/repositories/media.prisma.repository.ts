import { Injectable } from '@nestjs/common';
import type { MediaType, UpdateMediaRequest } from '@svntravel/contract';

import { Prisma } from '#src/persistence/prisma/generated/client.js';
import { PrismaService } from '#src/persistence/prisma/prisma.service.js';
import { rethrowPersistenceError } from '#src/persistence/rethrow-persistence-error.prisma.js';

import type { MediaListParam, MediaRecordInput } from '../media.interface.js';
import type { MediaPayload } from './media.payload.js';
import { MediaRepository } from './media.repository.js';

const DEFAULT_SORT_BY = 'createdAt';
const DEFAULT_SORT_ORDER = 'desc';

const mediaSelect = {
  id: true,
  name: true,
  title: true,
  description: true,
  key: true,
  type: true,
  mimeType: true,
  size: true,
  uploadedBy: { select: { id: true, email: true, fullName: true } },
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.MediaSelect;

type MediaRow = Prisma.MediaGetPayload<{ select: typeof mediaSelect }>;

const toMediaPayload = (row: MediaRow): MediaPayload => ({
  ...row,
  type: row.type as MediaType,
  createdAt: row.createdAt.toISOString(),
  updatedAt: row.updatedAt.toISOString(),
});

const buildWhereClause = ({ filter }: MediaListParam): Prisma.MediaWhereInput => ({
  OR: filter.search
    ? [
        { title: { contains: filter.search, mode: Prisma.QueryMode.insensitive } },
        { name: { contains: filter.search, mode: Prisma.QueryMode.insensitive } },
      ]
    : undefined,
  type: filter.type,
});

@Injectable()
export class PrismaMediaRepository extends MediaRepository {
  constructor(private readonly prismaService: PrismaService) {
    super();
  }

  async count(mediaListParam: MediaListParam): Promise<number> {
    return this.prismaService.client.media.count({ where: buildWhereClause(mediaListParam) });
  }

  async findAll(
    mediaListParam: MediaListParam,
    page: number,
    limit: number,
  ): Promise<MediaPayload[]> {
    const { sortBy, sortOrder } = mediaListParam.filter;

    const rowList = await this.prismaService.client.media.findMany({
      where: buildWhereClause(mediaListParam),
      select: mediaSelect,
      orderBy: [
        { [sortBy ?? DEFAULT_SORT_BY]: sortOrder ?? DEFAULT_SORT_ORDER },
        { id: 'asc' },
      ],
      skip: (page - 1) * limit,
      take: limit,
    });

    return rowList.map(toMediaPayload);
  }

  async findDetail(mediaId: string): Promise<MediaPayload | null> {
    const row = await this.prismaService.client.media.findUnique({
      where: { id: mediaId },
      select: mediaSelect,
    });

    return row ? toMediaPayload(row) : null;
  }

  async findExistingKeys(keyList: string[]): Promise<string[]> {
    const rowList = await this.prismaService.client.media.findMany({
      where: { key: { in: keyList } },
      select: { key: true },
    });

    return rowList.map((row) => row.key);
  }

  async create(mediaRecordInput: MediaRecordInput): Promise<MediaPayload> {
    const row = await this.prismaService.client.media
      .create({ data: mediaRecordInput, select: mediaSelect })
      .catch(rethrowPersistenceError);

    return toMediaPayload(row);
  }

  async update(mediaId: string, updateMediaRequest: UpdateMediaRequest): Promise<MediaPayload> {
    const row = await this.prismaService.client.media.update({
      where: { id: mediaId },
      data: updateMediaRequest,
      select: mediaSelect,
    });

    return toMediaPayload(row);
  }

  async remove(mediaId: string): Promise<void> {
    await this.prismaService.client.media.delete({ where: { id: mediaId } });
  }
}
