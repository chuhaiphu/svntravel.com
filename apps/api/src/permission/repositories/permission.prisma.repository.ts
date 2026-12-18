import { Injectable } from '@nestjs/common';
import { generatePermissionCellKey } from '@svntravel/permission';

import { PrismaService } from '#src/persistence/prisma/prisma.service.js';

import type { PermissionCellPayload } from './permission.payload.js';
import { PermissionRepository } from './permission.repository.js';

@Injectable()
export class PrismaPermissionRepository extends PermissionRepository {
  constructor(private readonly prismaService: PrismaService) {
    super();
  }

  async findAll(): Promise<PermissionCellPayload[]> {
    return this.prismaService.client.permission.findMany({
      select: { resource: true, action: true },
    });
  }

  async findIdList(cellList: PermissionCellPayload[]): Promise<string[]> {
    const permissionList = await this.prismaService.client.permission.findMany({
      select: { id: true, resource: true, action: true },
    });
    const permissionIdByCellKeyMap = new Map(
      permissionList.map((permission) => [
        generatePermissionCellKey(permission),
        permission.id,
      ]),
    );

    return cellList.map((cell) => {
      const cellKey = generatePermissionCellKey(cell);
      const permissionId = permissionIdByCellKeyMap.get(cellKey);
      if (!permissionId) {
        throw new Error(`Missing Permission for ${cell.action} ${cell.resource}`);
      }
      return permissionId;
    });
  }

  async replaceAll(cellList: PermissionCellPayload[]): Promise<void> {
    await this.prismaService.client.permission.createMany({
      data: cellList,
      skipDuplicates: true,
    });

    await this.prismaService.client.permission.deleteMany({
      where: { NOT: { OR: cellList.map(({ resource, action }) => ({ resource, action })) } },
    });
  }
}
