import {
  SOCIAL_PLATFORM,
  type SiteSettingOpeningHoursResponse,
  type SiteSettingSocialResponse,
} from '@svntravel/contract';

import { Container } from '@/components/landing/_shared/container/container';
import { ServicesColumn } from '@/components/landing/_shared/services-column/services-column';
import { VinaupSpecialLogo } from '@/components/primitive/icon/vinaup-special-logo';
import { VideoSection } from '@/components/primitive/video-section/video-section';
import { SocialPlatformDisplay } from '@/constants/site-setting-constants';

import { OpeningHoursColumn } from './opening-hours-column/opening-hours-column';
import styles from './video-and-services-showcase.module.css';

const REVIEW_PLATFORM_LIST = [SOCIAL_PLATFORM.VIATOR, SOCIAL_PLATFORM.TRIPADVISOR];

interface VideoAndServicesShowcaseProps {
  landingVideoUrl: string | null;
  siteName: string;
  openingHours: SiteSettingOpeningHoursResponse[];
  socialList: SiteSettingSocialResponse[];
}

export function VideoAndServicesShowcase({
  landingVideoUrl,
  siteName,
  openingHours,
  socialList,
}: VideoAndServicesShowcaseProps) {
  const reviewLinkList = REVIEW_PLATFORM_LIST.flatMap((platform) => {
    const social = socialList.find((item) => item.platform === platform && item.isActive);
    return social ? [{ label: SocialPlatformDisplay[platform], href: social.url }] : [];
  });

  return (
    <section className={styles.section}>
      <Container size="xl" classNames={{ root: styles.columnList }}>
        <div className={styles.videoColumn}>
          {landingVideoUrl && (
            <VideoSection
              url={landingVideoUrl}
              title={siteName}
              classNames={{ root: styles.video }}
            />
          )}
        </div>

        <div>
          <h2 className={styles.title}>Our services</h2>
          <ServicesColumn />
        </div>

        {openingHours.length > 0 && (
          <div>
            <h2 className={styles.title}>Opening hours</h2>
            <OpeningHoursColumn openingHours={openingHours} />
          </div>
        )}

        <div className={styles.license}>
          <VinaupSpecialLogo className={styles.licenseLogo} />
          <p>
            International travel license
            <br />
            79-400/2022/TCDL-GPLHQT
          </p>
        </div>

        {reviewLinkList.length > 0 && (
          <div className={styles.review}>
            <p>Review us:</p>
            <ul className={styles.reviewLinkList}>
              {reviewLinkList.map(({ label, href }) => (
                <li key={label} className={styles.reviewLinkItem}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.reviewLink}
                  >
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
      </Container>
    </section>
  );
}
