import type { TourCategoryResponse } from '@svntravel/contract';

import { Container } from '@/components/landing/_shared/container/container';
import { PageHeading } from '@/components/landing/_shared/page-heading/page-heading';
import { CUSTOM_TOUR_DESCRIPTION } from '@/constants/custom-tour-request-constants';

import styles from './custom-tour-page-content.module.css';
import { CustomTourRequestForm } from './custom-tour-request-form/custom-tour-request-form';

interface CustomTourPageContentProps {
  tourCategoryList: TourCategoryResponse[];
  captchaSiteKey: string | null;
}

export function CustomTourPageContent({
  tourCategoryList,
  captchaSiteKey,
}: CustomTourPageContentProps) {
  const topLevelTourCategoryList = tourCategoryList.filter(
    (tourCategory) => tourCategory.parentId === null,
  );

  return (
    <div className={styles.page}>
      <Container size="xl">
        <PageHeading title="Customized Tour">
          <p className={styles.description}>{CUSTOM_TOUR_DESCRIPTION}</p>
        </PageHeading>
      </Container>

      <Container size="lg" classNames={{ root: styles.body }}>
        <div className={styles.formCard}>
          <CustomTourRequestForm
            tourCategoryList={topLevelTourCategoryList.map(({ id, title }) => ({ id, title }))}
            captchaSiteKey={captchaSiteKey}
          />
        </div>
      </Container>
    </div>
  );
}
