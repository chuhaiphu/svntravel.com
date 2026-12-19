import { PERMISSION_ACTION, PERMISSION_RESOURCE } from '@svntravel/permission';
import type {
  PermissionAction,
  PermissionActionExcludingManage,
  PermissionResource,
  PermissionResourceExcludingAll,
} from '@svntravel/permission';

export interface PermissionCatalogCell {
  action: PermissionAction;
  resource: PermissionResource;
}

export interface GrantablePermission {
  action: PermissionActionExcludingManage;
  resource: PermissionResourceExcludingAll;
  label: string;
}

export interface GrantablePermissionGroup {
  label: string;
  permissionList: GrantablePermission[];
}

const { CREATE, READ, UPDATE, DELETE } = PERMISSION_ACTION;
const {
  CONTACT_SUBMISSION,
  BOOKING,
  CUSTOM_TOUR_REQUEST,
  TOUR,
  TOPIC,
  SERVICE,
  PAGE,
  MEDIA,
  USER,
  MENU,
  SITE_SETTING,
  SMTP_SETTING,
  USER_ROLE,
} = PERMISSION_RESOURCE;

export const GRANTABLE_PERMISSION_GROUP_LIST: GrantablePermissionGroup[] = [
  {
    label: 'Contacts',
    permissionList: [
      { action: READ, resource: CONTACT_SUBMISSION, label: 'View contacts' },
      { action: DELETE, resource: CONTACT_SUBMISSION, label: 'Delete contacts' },
    ],
  },
  {
    label: 'Bookings',
    permissionList: [
      { action: READ, resource: BOOKING, label: 'View bookings' },
      { action: UPDATE, resource: BOOKING, label: 'Edit bookings' },
      { action: DELETE, resource: BOOKING, label: 'Delete bookings' },
    ],
  },
  {
    label: 'Custom tour requests',
    permissionList: [
      { action: READ, resource: CUSTOM_TOUR_REQUEST, label: 'View custom tour requests' },
      { action: UPDATE, resource: CUSTOM_TOUR_REQUEST, label: 'Edit custom tour requests' },
      { action: DELETE, resource: CUSTOM_TOUR_REQUEST, label: 'Delete custom tour requests' },
    ],
  },
  {
    label: 'Tours',
    permissionList: [
      { action: READ, resource: TOUR, label: 'View tours' },
      { action: CREATE, resource: TOUR, label: 'Create tours' },
      { action: UPDATE, resource: TOUR, label: 'Edit tours' },
      { action: DELETE, resource: TOUR, label: 'Delete tours' },
    ],
  },
  {
    label: 'Topics',
    permissionList: [
      { action: READ, resource: TOPIC, label: 'View topics' },
      { action: CREATE, resource: TOPIC, label: 'Create topics' },
      { action: UPDATE, resource: TOPIC, label: 'Edit topics' },
      { action: DELETE, resource: TOPIC, label: 'Delete topics' },
    ],
  },
  {
    label: 'Services',
    permissionList: [
      { action: READ, resource: SERVICE, label: 'View services' },
      { action: CREATE, resource: SERVICE, label: 'Create services' },
      { action: UPDATE, resource: SERVICE, label: 'Edit services' },
      { action: DELETE, resource: SERVICE, label: 'Delete services' },
    ],
  },
  {
    label: 'Pages',
    permissionList: [
      { action: READ, resource: PAGE, label: 'View pages' },
      { action: CREATE, resource: PAGE, label: 'Create pages' },
      { action: UPDATE, resource: PAGE, label: 'Edit pages' },
      { action: DELETE, resource: PAGE, label: 'Delete pages' },
    ],
  },
  {
    label: 'Media',
    permissionList: [
      { action: READ, resource: MEDIA, label: 'View media' },
      { action: CREATE, resource: MEDIA, label: 'Upload media' },
      { action: UPDATE, resource: MEDIA, label: 'Edit media' },
      { action: DELETE, resource: MEDIA, label: 'Delete media' },
    ],
  },
  {
    label: 'Users',
    permissionList: [
      { action: READ, resource: USER, label: 'View users' },
      { action: CREATE, resource: USER, label: 'Create users' },
      { action: UPDATE, resource: USER, label: 'Edit users' },
      { action: DELETE, resource: USER, label: 'Delete users' },
      { action: READ, resource: USER_ROLE, label: 'View roles' },
    ],
  },
  {
    label: 'Menus',
    permissionList: [
      { action: READ, resource: MENU, label: 'View menus' },
      { action: CREATE, resource: MENU, label: 'Create menus' },
      { action: UPDATE, resource: MENU, label: 'Edit menus' },
      { action: DELETE, resource: MENU, label: 'Delete menus' },
    ],
  },
  {
    label: 'Settings',
    permissionList: [
      { action: READ, resource: SITE_SETTING, label: 'View site settings' },
      { action: UPDATE, resource: SITE_SETTING, label: 'Edit site settings' },
      { action: READ, resource: SMTP_SETTING, label: 'View email settings' },
      { action: UPDATE, resource: SMTP_SETTING, label: 'Edit email settings' },
    ],
  },
];

const GRANTABLE_PERMISSION_LIST = GRANTABLE_PERMISSION_GROUP_LIST.flatMap(
  (group) => group.permissionList,
);

export const PERMISSION_CELL_LIST: PermissionCatalogCell[] = GRANTABLE_PERMISSION_LIST.map(
  (permission) => ({ action: permission.action, resource: permission.resource }),
);
