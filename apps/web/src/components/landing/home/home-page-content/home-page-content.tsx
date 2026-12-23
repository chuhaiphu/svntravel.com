import type {
  SiteSettingResponse,
  TourCategoryResponse,
  TourPublicResponse,
} from '@svntravel/contract';

import { CategoryNav } from '@/components/landing/_shared/category-nav/category-nav';
import { Container } from '@/components/landing/_shared/container/container';
import { FALLBACK_SITE_NAME } from '@/constants/site-setting-constants';
import { generatePinnedTourCategoryList } from '@/utils/generator/generate-pinned-tour-category-list';

import { AttractionSection } from './attraction-section/attraction-section';
import { BannerCarouselSection } from './banner-carousel-section/banner-carousel-section';
import { BrandIntroduction } from './brand-introduction/brand-introduction';
import { CustomizedTourSection } from './customized-tour-section/customized-tour-section';
import styles from './home-page-content.module.css';
import { TourPackageSection } from './tour-package-section/tour-package-section';
import { VideoAndServicesShowcase } from './video-and-services-showcase/video-and-services-showcase';
import { WhyBookSection } from './why-book-section/why-book-section';

interface HomePageContentProps {
  siteSetting: SiteSettingResponse | undefined;
  tourCategoryList: TourCategoryResponse[];
  tourList: TourPublicResponse[];
}

export function HomePageContent({
  siteSetting,
  tourCategoryList,
  tourList,
}: HomePageContentProps) {
  const topLevelTourCategoryList = tourCategoryList.filter(
    (tourCategory) => tourCategory.parentId === null,
  );
  const pinnedTourCategoryList = generatePinnedTourCategoryList(tourCategoryList);

  return (
    <div>
      <Container size="xl">
        <BannerCarouselSection bannerList={siteSetting?.banners ?? []} />
        <BrandIntroduction />
        <CategoryNav
          ariaLabel="Tour categories"
          categoriesPath="/tours/categories"
          categoryList={topLevelTourCategoryList}
        />

        <div className={styles.sectionList}>
          <AttractionSection tourCategoryList={pinnedTourCategoryList} />
          <div className={styles.panelList}>
            <WhyBookSection />
            <CustomizedTourSection />
          </div>
          <TourPackageSection tourList={tourList} />
        </div>
      </Container>

      <VideoAndServicesShowcase
        landingVideoUrl={siteSetting?.landingVideoUrl ?? null}
        siteName={siteSetting?.siteName || FALLBACK_SITE_NAME}
        openingHours={siteSetting?.openingHours ?? []}
        socialList={siteSetting?.socials ?? []}
      />
    </div>
  );
}
