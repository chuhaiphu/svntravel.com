import { PAGE_TYPE, type PageType } from '@svntravel/contract';

export const PageTypeDisplay: Record<PageType, string> = {
  [PAGE_TYPE.LANDING]: 'Default Page',
  [PAGE_TYPE.CONTACT]: 'Contact Page',
};

export const PageTypeOptions = Object.values(PAGE_TYPE).map((pageType) => ({
  value: pageType,
  label: PageTypeDisplay[pageType],
}));
