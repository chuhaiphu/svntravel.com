import type { Metadata } from 'next';

import { getCaptchaSettingApiPublic } from '@/apis/captcha-setting-apis';
import { getTourCategoriesApiPublic } from '@/apis/tour-category-apis';
import { CustomTourPageContent } from '@/components/landing/custom-tour/custom-tour-page-content/custom-tour-page-content';
import { CUSTOM_TOUR_DESCRIPTION } from '@/constants/custom-tour-request-constants';
import { SHARED_OPEN_GRAPH } from '@/constants/site-setting-constants';

export const metadata: Metadata = {
  title: 'Customized Tour',
  description: CUSTOM_TOUR_DESCRIPTION,
  openGraph: {
    ...SHARED_OPEN_GRAPH,
    url: '/custom-tour',
    title: 'Customized Tour',
    description: CUSTOM_TOUR_DESCRIPTION,
  },
  alternates: { canonical: '/custom-tour' },
};

export default async function CustomTourPage() {
  const [tourCategoriesResponse, captchaSettingResponse] = await Promise.all([
    getTourCategoriesApiPublic(),
    getCaptchaSettingApiPublic(),
  ]);

  return (
    <CustomTourPageContent
      tourCategoryList={tourCategoriesResponse.data ?? []}
      captchaSiteKey={captchaSettingResponse.data?.siteKey ?? null}
    />
  );
}
