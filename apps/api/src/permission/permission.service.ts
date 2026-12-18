import { Injectable } from '@nestjs/common';
import type { PermissionGroupResponse } from '@svntravel/contract';
import {
  generatePermissionCellKey,
  generateRequiredPermissionCellList,
  type PermissionCell,
} from '@svntravel/permission';

import {
  GRANTABLE_PERMISSION_GROUP_LIST,
  PERMISSION_CELL_LIST,
} from '#src/_common/constants/permission.constant.js';
import { PermissionNotFoundException } from '#src/_common/exceptions/permission.exception.js';
import { UserRolePermissionReadRequiredException } from '#src/_common/exceptions/user.exception.js';
import { TransactionService } from '#src/persistence/transaction.service.js';

import { PermissionRepository } from './repositories/permission.repository.js';

@Injectable()
export class PermissionService {
  constructor(
    private readonly permissionRepository: PermissionRepository,
    private readonly transactionService: TransactionService,
  ) {}

  async syncPermissionCells(): Promise<void> {
    await this.transactionService.run(() =>
      this.permissionRepository.replaceAll(PERMISSION_CELL_LIST),
    );
  }

  async findAll(): Promise<PermissionGroupResponse[]> {
    const tableCellList = await this.permissionRepository.findAll();
    const tableCellKeyList = tableCellList.map(generatePermissionCellKey);
    const tableCellKeySet = new Set(tableCellKeyList);

    const permissionGroupList = GRANTABLE_PERMISSION_GROUP_LIST.map((group) => {
      const tablePermissionList = group.permissionList.filter((permission) => {
        const cellKey = generatePermissionCellKey(permission);
        return tableCellKeySet.has(cellKey);
      });

      return { label: group.label, permissionList: tablePermissionList };
    });

    return permissionGroupList.filter((group) => group.permissionList.length > 0);
  }

  async assertCellListGrantable(cellList: PermissionCell[]): Promise<void> {
    if (cellList.length === 0) return;

    const grantablePermissionGroupList = await this.findAll();
    const grantablePermissionList = grantablePermissionGroupList.flatMap(
      (group) => group.permissionList,
    );
    const grantableCellKeyList = grantablePermissionList.map(generatePermissionCellKey);
    const grantableCellKeySet = new Set(grantableCellKeyList);

    const requestedCellKeyList = cellList.map(generatePermissionCellKey);
    const isEveryCellGrantable = requestedCellKeyList.every((cellKey) =>
      grantableCellKeySet.has(cellKey),
    );
    if (!isEveryCellGrantable) throw new PermissionNotFoundException();

    const requestedCellKeySet = new Set(requestedCellKeyList);
    const requiredCellList = cellList.flatMap(generateRequiredPermissionCellList);
    const requiredCellKeyList = requiredCellList.map(generatePermissionCellKey);
    const isEveryRequiredCellRequested = requiredCellKeyList.every((requiredCellKey) =>
      requestedCellKeySet.has(requiredCellKey),
    );
    if (!isEveryRequiredCellRequested) throw new UserRolePermissionReadRequiredException();
  }
}
