import type { PermissionCell } from './expand-permission-cells.js';

/**
 * @param cell - e.g. `{ action: 'READ', resource: 'TOPIC' }`.
 * @returns The cell's key, spelled the way `permissions` on `/auth/user/me` spells it, e.g.
 *   `'READ:TOPIC'`.
 *
 * @example
 * generatePermissionCellKey({ action: 'READ', resource: 'TOPIC' });
 * // → 'READ:TOPIC'
 *
 * generatePermissionCellKey({ action: 'UPDATE', resource: 'MENU' });
 * // → 'UPDATE:MENU'
 */
export const generatePermissionCellKey = (cell: PermissionCell): string =>
  `${cell.action}:${cell.resource}`;
