import { Injectable } from '@nestjs/common';

import { Prisma } from '#src/persistence/prisma/generated/client.js';
import { PrismaService } from '#src/persistence/prisma/prisma.service.js';
import { rethrowPersistenceError } from '#src/persistence/rethrow-persistence-error.prisma.js';

import type {
  ContactSubmissionListParam,
  ContactSubmissionRecordInput,
} from '../contact-submission.interface.js';
import type { ContactSubmissionPayload } from './contact-submission.payload.js';
import { ContactSubmissionRepository } from './contact-submission.repository.js';

const DEFAULT_SORT_BY = 'createdAt';
const DEFAULT_SORT_ORDER = 'desc';

const contactSubmissionSelect = {
  id: true,
  name: true,
  email: true,
  phone: true,
  message: true,
  createdAt: true,
} satisfies Prisma.ContactSubmissionSelect;

type ContactSubmissionRow = Prisma.ContactSubmissionGetPayload<{
  select: typeof contactSubmissionSelect;
}>;

const toContactSubmissionPayload = (row: ContactSubmissionRow): ContactSubmissionPayload => ({
  ...row,
  createdAt: row.createdAt.toISOString(),
});

const buildWhereClause = ({
  filter,
}: ContactSubmissionListParam): Prisma.ContactSubmissionWhereInput => ({
  OR: filter.search
    ? [
        { name: { contains: filter.search, mode: Prisma.QueryMode.insensitive } },
        { email: { contains: filter.search, mode: Prisma.QueryMode.insensitive } },
        { phone: { contains: filter.search, mode: Prisma.QueryMode.insensitive } },
      ]
    : undefined,
  createdAt:
    filter.createdAtFrom && filter.createdAtTo
      ? { gte: new Date(filter.createdAtFrom), lte: new Date(filter.createdAtTo) }
      : undefined,
});

@Injectable()
export class PrismaContactSubmissionRepository extends ContactSubmissionRepository {
  constructor(private readonly prismaService: PrismaService) {
    super();
  }

  async count(contactSubmissionListParam: ContactSubmissionListParam): Promise<number> {
    return this.prismaService.client.contactSubmission.count({
      where: buildWhereClause(contactSubmissionListParam),
    });
  }

  async findAll(
    contactSubmissionListParam: ContactSubmissionListParam,
    page: number,
    limit: number,
  ): Promise<ContactSubmissionPayload[]> {
    const { sortBy, sortOrder } = contactSubmissionListParam.filter;

    const rowList = await this.prismaService.client.contactSubmission.findMany({
      where: buildWhereClause(contactSubmissionListParam),
      select: contactSubmissionSelect,
      orderBy: [
        { [sortBy ?? DEFAULT_SORT_BY]: sortOrder ?? DEFAULT_SORT_ORDER },
        { id: 'asc' },
      ],
      skip: (page - 1) * limit,
      take: limit,
    });

    return rowList.map(toContactSubmissionPayload);
  }

  async findDetail(contactSubmissionId: string): Promise<ContactSubmissionPayload | null> {
    const row = await this.prismaService.client.contactSubmission.findUnique({
      where: { id: contactSubmissionId },
      select: contactSubmissionSelect,
    });

    return row ? toContactSubmissionPayload(row) : null;
  }

  async create(
    contactSubmissionRecordInput: ContactSubmissionRecordInput,
  ): Promise<ContactSubmissionPayload> {
    const row = await this.prismaService.client.contactSubmission
      .create({ data: contactSubmissionRecordInput, select: contactSubmissionSelect })
      .catch(rethrowPersistenceError);

    return toContactSubmissionPayload(row);
  }

  async remove(contactSubmissionId: string): Promise<void> {
    await this.prismaService.client.contactSubmission.delete({
      where: { id: contactSubmissionId },
    });
  }
}
