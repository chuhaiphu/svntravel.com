export const PERMISSION_ACTION = {
  CREATE: 'CREATE',
  READ: 'READ',
  UPDATE: 'UPDATE',
  DELETE: 'DELETE',
  MANAGE: 'MANAGE',
} as const;

export type PermissionAction = (typeof PERMISSION_ACTION)[keyof typeof PERMISSION_ACTION];

export const PERMISSION_RESOURCE = {
  ALL: 'ALL',

  USER: 'USER',
  USER_ROLE: 'USER_ROLE',

  TOUR: 'TOUR',
  TOPIC: 'TOPIC',
  SERVICE: 'SERVICE',
  PAGE: 'PAGE',
  MENU: 'MENU',
  MEDIA: 'MEDIA',

  SITE_SETTING: 'SITE_SETTING',
  SMTP_SETTING: 'SMTP_SETTING',

  CONTACT_SUBMISSION: 'CONTACT_SUBMISSION',
  BOOKING: 'BOOKING',
  CUSTOM_TOUR_REQUEST: 'CUSTOM_TOUR_REQUEST',
} as const;

export type PermissionResource = (typeof PERMISSION_RESOURCE)[keyof typeof PERMISSION_RESOURCE];

export type PermissionActionExcludingManage = Exclude<
  PermissionAction,
  typeof PERMISSION_ACTION.MANAGE
>;

export type PermissionResourceExcludingAll = Exclude<
  PermissionResource,
  typeof PERMISSION_RESOURCE.ALL
>;

export const PERMISSION_RESOURCE_PARENT_MAP: Partial<
  Record<string, PermissionResourceExcludingAll>
> = {};

export const ACTION_LIST_EXCLUDING_MANAGE: PermissionAction[] = Object.values(
  PERMISSION_ACTION,
).filter((action) => action !== PERMISSION_ACTION.MANAGE);

export const RESOURCE_LIST_EXCLUDING_ALL: PermissionResource[] = Object.values(
  PERMISSION_RESOURCE,
).filter((resource) => resource !== PERMISSION_RESOURCE.ALL);
