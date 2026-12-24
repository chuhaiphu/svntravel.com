import {
  PAGE_TYPE,
  type PagePublicResponse,
  type SiteSettingResponse,
} from '@svntravel/contract';

import { Container } from '@/components/landing/_shared/container/container';
import { DetailContent } from '@/components/landing/_shared/detail-content/detail-content';
import { PageHeading } from '@/components/landing/_shared/page-heading/page-heading';

import { ContactSection } from './contact-section/contact-section';
import styles from './page-detail-page-content.module.css';

interface PageDetailPageContentProps {
  page: PagePublicResponse;
  siteSetting: SiteSettingResponse | undefined;
  captchaSiteKey: string | null;
}

export function PageDetailPageContent({
  page,
  siteSetting,
  captchaSiteKey,
}: PageDetailPageContentProps) {
  return (
    <div className={styles.page}>
      <Container size="xl">
        <PageHeading title={page.title} />
      </Container>

      <Container size="lg" classNames={{ root: styles.body }}>
        <DetailContent
          title={page.title}
          content={page.content}
          mainImageUrl={page.mainImageUrl}
          additionalMedia={page.additionalMedia}
          classNames={{ text: styles.text }}
        >
          {page.type === PAGE_TYPE.CONTACT && (
            <ContactSection siteSetting={siteSetting} captchaSiteKey={captchaSiteKey} />
          )}
        </DetailContent>
      </Container>
    </div>
  );
}
