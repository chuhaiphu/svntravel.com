import type { TourCategoryResponse, TourPublicResponse } from '@svntravel/contract';

import { CategoryNav } from '@/components/landing/_shared/category-nav/category-nav';
import { Container } from '@/components/landing/_shared/container/container';
import { PageHeading } from '@/components/landing/_shared/page-heading/page-heading';
import { TourList } from '@/components/landing/tours/tour-list/tour-list';
import { generateTourListItem } from '@/utils/generator/generate-tour-list-item';

import styles from './tours-page-content.module.css';

interface ToursPageContentProps {
  tourCategoryList: TourCategoryResponse[];
  tourList: TourPublicResponse[];
  tourCount: number;
}

export function ToursPageContent({
  tourCategoryList,
  tourList,
  tourCount,
}: ToursPageContentProps) {
  const topLevelTourCategoryList = tourCategoryList.filter(
    (tourCategory) => tourCategory.parentId === null,
  );

  return (
    <Container size="xl" classNames={{ root: styles.page }}>
      <PageHeading title="Tours">
        <CategoryNav
          ariaLabel="Tour categories"
          categoriesPath="/tours/categories"
          categoryList={topLevelTourCategoryList}
          classNames={{ root: styles.nav }}
        />
      </PageHeading>

      <TourList initialTourList={tourList.map(generateTourListItem)} tourCount={tourCount} />
    </Container>
  );
}
