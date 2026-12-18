import { PERMISSION_ACTION, PERMISSION_RESOURCE } from '@svntravel/permission';
import { z } from 'zod';

export const permissionCellSchema = z.strictObject({
  action: z.enum(PERMISSION_ACTION).exclude([PERMISSION_ACTION.MANAGE]),
  resource: z.enum(PERMISSION_RESOURCE).exclude([PERMISSION_RESOURCE.ALL]),
});
