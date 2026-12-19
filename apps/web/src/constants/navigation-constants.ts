import {
  PERMISSION_RESOURCE,
  type PermissionResourceExcludingAll,
} from '@svntravel/permission';
import type { IconType } from 'react-icons';
import {
  LuCalendar,
  LuFileText,
  LuFolderOpen,
  LuGalleryHorizontalEnd,
  LuHouse,
  LuImage,
  LuInbox,
  LuLayoutTemplate,
  LuListChecks,
  LuMail,
  LuMap,
  LuMenu,
  LuNewspaper,
  LuNotebookPen,
  LuRoute,
  LuSearch,
  LuSettings,
  LuShare2,
  LuShieldCheck,
  LuSlidersHorizontal,
  LuTags,
  LuUsers,
  LuVideo,
} from 'react-icons/lu';

export interface NavItem {
  label: string;
  href: string;
  icon?: IconType;
  resource?: PermissionResourceExcludingAll;
}

export interface NavSection {
  id: string;
  heading: string;
  icon: IconType;
  items: NavItem[];
}

export type NavEntry = NavItem | NavSection;

export const CMS_NAV_ENTRIES: NavEntry[] = [
  { label: 'Dashboard', href: '/', icon: LuHouse },
  {
    label: 'Contacts',
    href: '/contacts',
    icon: LuInbox,
    resource: PERMISSION_RESOURCE.CONTACT_SUBMISSION,
  },
  {
    label: 'Bookings',
    href: '/bookings',
    icon: LuCalendar,
    resource: PERMISSION_RESOURCE.BOOKING,
  },
  {
    label: 'Custom Tour Requests',
    href: '/custom-tour-requests',
    icon: LuRoute,
    resource: PERMISSION_RESOURCE.CUSTOM_TOUR_REQUEST,
  },
  {
    id: 'tour',
    heading: 'Tour',
    icon: LuMap,
    items: [
      {
        label: 'All Tours',
        href: '/tours',
        icon: LuListChecks,
        resource: PERMISSION_RESOURCE.TOUR,
      },
      {
        label: 'Tour Categories',
        href: '/tour-categories',
        icon: LuFolderOpen,
        resource: PERMISSION_RESOURCE.TOUR,
      },
    ],
  },
  {
    id: 'topic',
    heading: 'Topic',
    icon: LuNewspaper,
    items: [
      {
        label: 'All Topics',
        href: '/topics',
        icon: LuListChecks,
        resource: PERMISSION_RESOURCE.TOPIC,
      },
      {
        label: 'Topic Categories',
        href: '/topic-categories',
        icon: LuFolderOpen,
        resource: PERMISSION_RESOURCE.TOPIC,
      },
    ],
  },
  {
    id: 'service',
    heading: 'Service',
    icon: LuNotebookPen,
    items: [
      {
        label: 'All Services',
        href: '/services',
        icon: LuListChecks,
        resource: PERMISSION_RESOURCE.SERVICE,
      },
      {
        label: 'Service Categories',
        href: '/service-categories',
        icon: LuFolderOpen,
        resource: PERMISSION_RESOURCE.SERVICE,
      },
    ],
  },
  {
    label: 'Pages',
    href: '/pages',
    icon: LuFileText,
    resource: PERMISSION_RESOURCE.PAGE,
  },
  {
    label: 'Media',
    href: '/media',
    icon: LuImage,
    resource: PERMISSION_RESOURCE.MEDIA,
  },
  {
    id: 'user',
    heading: 'User',
    icon: LuUsers,
    items: [
      {
        label: 'All Users',
        href: '/users',
        icon: LuListChecks,
        resource: PERMISSION_RESOURCE.USER,
      },
      {
        label: 'Roles',
        href: '/roles',
        icon: LuShieldCheck,
        resource: PERMISSION_RESOURCE.USER_ROLE,
      },
    ],
  },
  {
    id: 'theme',
    heading: 'Theme Custom',
    icon: LuLayoutTemplate,
    items: [
      {
        label: 'Menus',
        href: '/menus',
        icon: LuMenu,
        resource: PERMISSION_RESOURCE.MENU,
      },
      {
        label: 'Socials',
        href: '/socials',
        icon: LuShare2,
        resource: PERMISSION_RESOURCE.SITE_SETTING,
      },
      {
        label: 'Banners',
        href: '/banners',
        icon: LuGalleryHorizontalEnd,
        resource: PERMISSION_RESOURCE.SITE_SETTING,
      },
      {
        label: 'Brands',
        href: '/brands',
        icon: LuTags,
        resource: PERMISSION_RESOURCE.SITE_SETTING,
      },
      {
        label: 'Video',
        href: '/video',
        icon: LuVideo,
        resource: PERMISSION_RESOURCE.SITE_SETTING,
      },
    ],
  },
  {
    id: 'settings',
    heading: 'Settings',
    icon: LuSettings,
    items: [
      {
        label: 'General',
        href: '/general',
        icon: LuSlidersHorizontal,
        resource: PERMISSION_RESOURCE.SITE_SETTING,
      },
      {
        label: 'SEO',
        href: '/seo',
        icon: LuSearch,
        resource: PERMISSION_RESOURCE.SITE_SETTING,
      },
      {
        label: 'Email',
        href: '/email',
        icon: LuMail,
        resource: PERMISSION_RESOURCE.SMTP_SETTING,
      },
    ],
  },
];
