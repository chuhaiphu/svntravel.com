import type { SiteSettingSocialResponse } from '@svntravel/contract';

import { Container } from '@/components/landing/_shared/container/container';
import { SocialLinkList } from '@/components/landing/landing-layout/social-link-list/social-link-list';

import styles from './footer.module.css';

interface FooterProps {
  socialList: SiteSettingSocialResponse[];
}

export function Footer({ socialList }: FooterProps) {
  return (
    <footer className={styles.footer}>
      <Container size="xl">
        <div className={styles.bar}>
          <p className={styles.copyright}>Svntravel © 2027</p>
          <SocialLinkList
            socialList={socialList}
            classNames={{ root: styles.socialLinkList, link: styles.socialLink }}
          />
        </div>
      </Container>
    </footer>
  );
}
