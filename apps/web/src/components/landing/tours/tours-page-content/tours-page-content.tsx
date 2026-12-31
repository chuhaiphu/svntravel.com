import type {
  PaginatedResponse,
  Province,
  TourCategoryResponse,
  TourPublicResponse,
} from '@svntravel/contract';

import { CategoryNav } from '@/components/landing/_shared/category-nav/category-nav';
import { Container } from '@/components/landing/_shared/container/container';
import { PageHeading } from '@/components/landing/_shared/page-heading/page-heading';
import { TourList } from '@/components/landing/tours/tour-list/tour-list';
import { LocationIcon } from '@/components/primitive/icon/location-icon';
import { ProvinceDisplay } from '@/constants/province-constants';
import { generateTourListItem } from '@/utils/generator/generate-tour-list-item';

import styles from './tours-page-content.module.css';
import { ToursRegion } from './tours-region/tours-region';

interface ToursPageContentProps {
  tourCategoryList: TourCategoryResponse[];
  provinceList: Province[];
  tourPage: PaginatedResponse<TourPublicResponse>;
}

export function ToursPageContent({
  tourCategoryList,
  provinceList,
  tourPage,
}: ToursPageContentProps) {
  const topLevelTourCategoryList = tourCategoryList.filter(
    (tourCategory) => tourCategory.parentId === null,
  );

  return (
    <Container size="xl" classNames={{ root: styles.page }}>
      <ToursRegion>
        <PageHeading title="Tours">
          {provinceList.length > 0 ? (
            <p className={styles.location}>
              <LocationIcon className={styles.locationIcon} />
              {provinceList.map((province) => ProvinceDisplay[province]).join(', ')}
            </p>
          ) : (
            <CategoryNav
              ariaLabel="Tour categories"
              categoriesPath="/tours/categories"
              categoryList={topLevelTourCategoryList}
              classNames={{ root: styles.nav }}
            />
          )}
        </PageHeading>

        {/* The key starts a new list when the provinces change, because the old pages belong to the old filter. */}
        <TourList
          key={provinceList.join(',')}
          provinceList={provinceList}
          initialTourPage={{
            items: tourPage.items.map(generateTourListItem),
            meta: tourPage.meta,
          }}
        />
      </ToursRegion>
    </Container>
  );
}
