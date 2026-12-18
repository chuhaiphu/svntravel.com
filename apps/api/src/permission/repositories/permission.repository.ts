import type { PermissionCellPayload } from './permission.payload.js';

export abstract class PermissionRepository {
  abstract findAll(): Promise<PermissionCellPayload[]>;

  abstract findIdList(cellList: PermissionCellPayload[]): Promise<string[]>;

  abstract replaceAll(cellList: PermissionCellPayload[]): Promise<void>;
}
