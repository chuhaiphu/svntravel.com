import type { PermissionCell } from './expand-permission-cells.js';

/**
 * @param cell - e.g. `{ action: 'READ', resource: 'BLOG' }`.
 * @returns The cell's key, spelled the way `permissions` on `/auth/user/me` spells it, e.g.
 *   `'READ:BLOG'`.
 *
 * @example
 * generatePermissionCellKey({ action: 'READ', resource: 'BLOG' });
 * // → 'READ:BLOG'
 *
 * generatePermissionCellKey({ action: 'UPDATE', resource: 'MENU' });
 * // → 'UPDATE:MENU'
 */
export const generatePermissionCellKey = (cell: PermissionCell): string =>
  `${cell.action}:${cell.resource}`;
