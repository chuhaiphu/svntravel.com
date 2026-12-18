import type { PermissionGroupResponse } from '@svntravel/contract';

import { apiPrivate } from './_base';

export async function getPermissionsApiPrivate() {
  return apiPrivate<PermissionGroupResponse[]>('/cms/permissions', { method: 'GET' });
}
