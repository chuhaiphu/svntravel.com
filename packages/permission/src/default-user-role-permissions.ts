import { PERMISSION_ACTION, PERMISSION_RESOURCE } from './permission.constant.js';
import type { PermissionAction, PermissionResource } from './permission.constant.js';

const { CREATE, READ, UPDATE, DELETE } = PERMISSION_ACTION;
const {
  CONTACT_SUBMISSION,
  BOOKING,
  CUSTOM_TOUR_REQUEST,
  TOUR,
  BLOG,
  PAGE,
  MENU,
  SITE_SETTING,
  MEDIA,
  SMTP_SETTING,
} = PERMISSION_RESOURCE;

export interface DefaultUserRolePermissionCell {
  action: PermissionAction;
  resource: PermissionResource;
}

export const DEFAULT_USER_ROLE_PERMISSIONS: Record<'ADMIN', DefaultUserRolePermissionCell[]> = {
  ADMIN: [
    { action: READ, resource: CONTACT_SUBMISSION },
    { action: DELETE, resource: CONTACT_SUBMISSION },

    { action: READ, resource: BOOKING },
    { action: UPDATE, resource: BOOKING },
    { action: DELETE, resource: BOOKING },

    { action: READ, resource: CUSTOM_TOUR_REQUEST },
    { action: UPDATE, resource: CUSTOM_TOUR_REQUEST },
    { action: DELETE, resource: CUSTOM_TOUR_REQUEST },

    { action: CREATE, resource: TOUR },
    { action: READ, resource: TOUR },
    { action: UPDATE, resource: TOUR },
    { action: DELETE, resource: TOUR },

    { action: CREATE, resource: BLOG },
    { action: READ, resource: BLOG },
    { action: UPDATE, resource: BLOG },
    { action: DELETE, resource: BLOG },

    { action: CREATE, resource: PAGE },
    { action: READ, resource: PAGE },
    { action: UPDATE, resource: PAGE },
    { action: DELETE, resource: PAGE },

    { action: CREATE, resource: MENU },
    { action: READ, resource: MENU },
    { action: UPDATE, resource: MENU },
    { action: DELETE, resource: MENU },

    { action: READ, resource: SITE_SETTING },
    { action: UPDATE, resource: SITE_SETTING },

    { action: CREATE, resource: MEDIA },
    { action: READ, resource: MEDIA },
    { action: UPDATE, resource: MEDIA },
    { action: DELETE, resource: MEDIA },

    { action: READ, resource: SMTP_SETTING },
    { action: UPDATE, resource: SMTP_SETTING },
  ],
};
