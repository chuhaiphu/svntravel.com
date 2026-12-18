import { Injectable } from '@nestjs/common';
import type { UpdateOperatorProfileRequest } from '@svntravel/contract';

import type { Prisma } from '#src/persistence/prisma/generated/client.js';
import { PrismaService } from '#src/persistence/prisma/prisma.service.js';
import { rethrowPersistenceError } from '#src/persistence/rethrow-persistence-error.prisma.js';

import type { OperatorRecordInput } from '../operator.interface.js';
import type { OperatorPayload } from './operator.payload.js';
import { OperatorRepository } from './operator.repository.js';

const operatorSelect = {
  id: true,
  email: true,
  fullName: true,
  isSuperAdmin: true,
  createdAt: true,
} satisfies Prisma.OperatorSelect;

type OperatorRow = Prisma.OperatorGetPayload<{ select: typeof operatorSelect }>;

const toOperatorPayload = (operator: OperatorRow): OperatorPayload => ({
  ...operator,
  createdAt: operator.createdAt.toISOString(),
});

@Injectable()
export class PrismaOperatorRepository extends OperatorRepository {
  constructor(private readonly prismaService: PrismaService) {
    super();
  }

  async findSignInOperatorByEmail(email: string): Promise<OperatorPayload | null> {
    const operator = await this.prismaService.client.operator.findUnique({
      where: { email },
      select: operatorSelect,
    });

    return operator ? toOperatorPayload(operator) : null;
  }

  async findCurrentOperator(operatorId: string): Promise<OperatorPayload | null> {
    const operator = await this.prismaService.client.operator.findUnique({
      where: { id: operatorId },
      select: operatorSelect,
    });

    return operator ? toOperatorPayload(operator) : null;
  }

  async findSuperAdmin(): Promise<OperatorPayload | null> {
    const operator = await this.prismaService.client.operator.findFirst({
      where: { isSuperAdmin: true },
      select: operatorSelect,
    });

    return operator ? toOperatorPayload(operator) : null;
  }

  async create(operatorRecordInput: OperatorRecordInput): Promise<{ id: string }> {
    return this.prismaService.client.operator
      .create({ data: operatorRecordInput, select: { id: true } })
      .catch(rethrowPersistenceError);
  }

  async updateEmail(operatorId: string, email: string): Promise<void> {
    await this.prismaService.client.operator
      .update({ where: { id: operatorId }, data: { email } })
      .catch(rethrowPersistenceError);
  }

  async updateProfile(
    operatorId: string,
    updateOperatorProfileRequest: UpdateOperatorProfileRequest,
  ): Promise<void> {
    await this.prismaService.client.operator.update({
      where: { id: operatorId },
      data: updateOperatorProfileRequest,
    });
  }
}
