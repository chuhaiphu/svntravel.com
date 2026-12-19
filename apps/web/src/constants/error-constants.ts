import { ERROR_RESOURCE, type ErrorResource } from '@svntravel/contract';

interface ErrorResourceTarget {
  label: string;
  href: (id: string) => string;
}

export const ERROR_RESOURCE_TARGET_MAP: Record<ErrorResource, ErrorResourceTarget> = {
  [ERROR_RESOURCE.PAGE]: { label: 'Page', href: (id) => `/pages/${id}` },
  [ERROR_RESOURCE.TOUR]: { label: 'Tour', href: (id) => `/tours/${id}` },
  [ERROR_RESOURCE.TOPIC]: { label: 'Topic', href: (id) => `/topics/${id}` },
  [ERROR_RESOURCE.SERVICE]: {
    label: 'Service',
    href: (id) => `/services/${id}`,
  },
  [ERROR_RESOURCE.TOUR_CATEGORY]: {
    label: 'Tour category',
    href: (id) => `/tour-categories?id=${id}`,
  },
  [ERROR_RESOURCE.TOPIC_CATEGORY]: {
    label: 'Topic category',
    href: (id) => `/topic-categories?id=${id}`,
  },
  [ERROR_RESOURCE.SERVICE_CATEGORY]: {
    label: 'Service category',
    href: (id) => `/service-categories?id=${id}`,
  },
  [ERROR_RESOURCE.GENERAL]: { label: 'General', href: () => '/general' },
  [ERROR_RESOURCE.BANNERS]: { label: 'Banners', href: () => '/banners' },
  [ERROR_RESOURCE.BRANDS]: { label: 'Brands', href: () => '/brands' },
  [ERROR_RESOURCE.USER]: { label: 'User', href: (id) => `/users/${id}` },
};

export const ERROR_MESSAGES_MAP_EN: Record<string, string> = {
  _FALLBACK_: 'Something went wrong. Please try again.',
  NETWORK_ERROR: 'Cannot reach the server. Please check your connection.',
  VALIDATION_FAILED: 'Some fields are invalid. Please check them and try again.',
  TOO_MANY_REQUESTS: 'Too many attempts. Please wait a few minutes and try again.',
  INTERNAL_SERVER_ERROR: 'The server ran into a problem. Please try again later.',
  AUTH_CREDENTIALS_INVALID: 'Incorrect email or password.',
  ACCOUNT_DISABLED: 'This account is disabled.',
  ACCESS_TOKEN_INVALID: 'Your session has expired. Please sign in again.',
  REFRESH_TOKEN_INVALID: 'Your session has expired. Please sign in again.',
  RESET_TOKEN_INVALID: 'This reset link is invalid or has expired.',
  CURRENT_PASSWORD_INVALID: 'Your current password is incorrect.',
  EMAIL_CHANGE_CODE_INVALID: 'The verification code is invalid or has expired.',
  ACCESS_DENIED: 'You do not have permission to do this.',
  USER_NOT_FOUND: 'This account no longer exists.',
  USER_EMAIL_TAKEN: 'This email is already in use.',
  USER_SELF_ROLE_CHANGE_DENIED: 'You cannot change your own role.',
  USER_SELF_OWNER_REVOKE_DENIED: 'You cannot turn off Owner on your own role.',
  USER_SELF_DISABLE_DENIED: 'You cannot disable your own account.',
  USER_SELF_PASSWORD_RESET_DENIED:
    'You cannot reset your own password here. Use Change password in your profile.',
  USER_SELF_EMAIL_CHANGE_DENIED:
    'You cannot change your own email here. Use Change email in your profile.',
  USER_SELF_DELETE_DENIED: 'You cannot delete your own account.',
  USER_ROLE_NOT_FOUND: 'This role no longer exists.',
  USER_ROLE_NAME_TAKEN: 'Another role already has this name.',
  USER_ROLE_HAS_USERS:
    'This role is still assigned to these users. Move them to another role first.',
  USER_ROLE_PERMISSION_READ_REQUIRED:
    'Each permission needs the View permission it depends on.',
  PERMISSION_NOT_FOUND:
    'A selected permission no longer exists. Reload the page and select again.',
  ARTICLE_NOT_FOUND: 'This post no longer exists.',
  ARTICLE_SLUG_TAKEN: 'This URL is already used by another post.',
  ARTICLE_CATEGORY_NOT_FOUND: 'This category no longer exists.',
  ARTICLE_CATEGORY_SLUG_TAKEN: 'This URL is already used by another category.',
  ARTICLE_CATEGORY_CYCLE: 'A category cannot be moved under itself or its children.',
  ARTICLE_CATEGORY_HAS_CHILDREN:
    'This category still has sub-categories. Move or delete them first.',
  TOUR_NOT_FOUND: 'This tour no longer exists.',
  TOUR_SLUG_TAKEN: 'This URL is already used by another tour.',
  TOUR_DISCOUNT_PRICE_INVALID: 'The discount price must be lower than the adult price.',
  TOUR_NOT_BOOKABLE: 'This tour is not open for booking yet.',
  TOUR_CATEGORY_NOT_FOUND: 'This category no longer exists.',
  TOUR_CATEGORY_SLUG_TAKEN: 'This URL is already used by another category.',
  TOUR_CATEGORY_CYCLE: 'A category cannot be moved under itself or its children.',
  TOUR_CATEGORY_HAS_CHILDREN:
    'This category still has sub-categories. Move or delete them first.',
  PAGE_NOT_FOUND: 'This page no longer exists.',
  PAGE_SLUG_TAKEN: 'This URL is already used by another page.',
  MENU_NOT_FOUND: 'This menu item no longer exists.',
  MENU_CYCLE: 'A menu item cannot be moved under itself or its children.',
  MEDIA_NOT_FOUND: 'This image is not in the media library.',
  MEDIA_IN_USE: 'This image is still in use. Remove it from these places first.',
  FILE_REQUIRED: 'Please choose a file.',
  FILE_TYPE_INVALID: 'The file must be a JPG, PNG, GIF or WebP.',
  FILE_TOO_LARGE: 'The file must be smaller than 5 MB.',
  UPLOAD_FAILED: 'The file could not be saved. Please try again.',
  STORAGE_DRIVER_NOT_INTEGRATED: 'File storage is not configured.',
  CONTACT_SUBMISSION_NOT_FOUND: 'This contact no longer exists.',
  BOOKING_NOT_FOUND: 'This booking no longer exists.',
  BOOKING_DEPARTURE_DATE_TOO_EARLY: 'Choose a departure date from tomorrow onward.',
  BOOKING_CHILDREN_NOT_ALLOWED: 'This tour can only be booked for adults.',
  CUSTOM_TOUR_REQUEST_NOT_FOUND: 'This custom tour request no longer exists.',
  CUSTOM_TOUR_REQUEST_DEPARTURE_DATE_TOO_EARLY: 'Choose a departure date from tomorrow onward.',
  CAPTCHA_REJECTED: 'Captcha verification failed. Please try again.',
};
