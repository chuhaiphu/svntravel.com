import { CMS_SUBDOMAIN, OPERATOR_SUBDOMAIN } from '@svntravel/contract';

const siteBaseUrl = process.env.NEXT_PUBLIC_SITE_BASE_URL;
if (!siteBaseUrl) {
  throw new Error('Missing NEXT_PUBLIC_SITE_BASE_URL env variable');
}

export const SITE_BASE_URL = siteBaseUrl;

// Example:
// SITE_BASE_URL = 'https://myshop.com/store/vietnam'
// -> SITE_ORIGIN = 'https://myshop.com'
// -> SITE_HOST = 'myshop.com'
// -> CMS_HOST = 'cms.myshop.com'
// -> CMS_ORIGIN = 'https://cms.myshop.com'
// -> OPERATOR_HOST = 'cms-sup.myshop.com'
export const SITE_ORIGIN = new URL(siteBaseUrl).origin;
export const SITE_HOST = new URL(siteBaseUrl).host;
export const CMS_HOST = `${CMS_SUBDOMAIN}.${SITE_HOST}`;
export const CMS_ORIGIN = `${new URL(siteBaseUrl).protocol}//${CMS_HOST}`;
export const OPERATOR_HOST = `${OPERATOR_SUBDOMAIN}.${SITE_HOST}`;

export const CMS_TITLE = 'SVN Travel CMS';
