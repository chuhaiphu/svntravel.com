import {
  SOCIAL_PLATFORM,
  type SiteSettingSocialResponse,
  type TourPublicResponse,
} from '@svntravel/contract';
import Image from 'next/image';
import Link from 'next/link';

import { likeTourActionPublic, unlikeTourActionPublic } from '@/actions/tour-actions';
import { getTourLikeApiPublic } from '@/apis/tour-apis';
import { Container } from '@/components/landing/_shared/container/container';
import { DetailContent } from '@/components/landing/_shared/detail-content/detail-content';
import { DetailInfoBar } from '@/components/landing/_shared/detail-info-bar/detail-info-bar';
import { LikeSection } from '@/components/landing/_shared/like-section/like-section';
import { IncrementTourView } from '@/components/landing/tours/increment-tour-view/increment-tour-view';
import { SITE_BASE_URL } from '@/constants/app-constants';
import { generateWhatsappMessageUrl } from '@/utils/generator/generate-whatsapp-message-url';

import styles from './tour-detail-page-content.module.css';
import { TourHeading } from './tour-heading/tour-heading';
import { WhyBookCard } from './why-book-card/why-book-card';

interface TourDetailPageContentProps {
  tour: TourPublicResponse;
  socialList: SiteSettingSocialResponse[];
}

export function TourDetailPageContent({ tour, socialList }: TourDetailPageContentProps) {
  const tourUrl = `${SITE_BASE_URL}/tours/${tour.slug}`;
  const inquiryMessage = `Hi, I'd like to inquire about the tour "${tour.title}".\n${tourUrl}`;
  const whatsappSocial = socialList.find(
    ({ platform, isActive }) => platform === SOCIAL_PLATFORM.WHATSAPP && isActive,
  );
  const inquiryUrl = whatsappSocial
    ? generateWhatsappMessageUrl(whatsappSocial.url, inquiryMessage)
    : null;

  return (
    <Container size="xl" classNames={{ root: styles.page }}>
      <IncrementTourView tourId={tour.id} />
      <TourHeading tour={tour} inquiryUrl={inquiryUrl} />

      <div className={styles.body}>
        <DetailInfoBar
          url={tourUrl}
          provinceList={tour.provinces}
          views={tour.views}
          likeSection={
            <LikeSection
              itemId={tour.id}
              likes={tour.likes}
              getLikeApi={getTourLikeApiPublic}
              likeAction={likeTourActionPublic}
              unlikeAction={unlikeTourActionPublic}
            />
          }
          classNames={{ root: styles.infoBar }}
        />

        <DetailContent
          title={tour.title}
          content={tour.content}
          mainImageUrl={tour.mainImageUrl}
          additionalMedia={tour.additionalMedia}
          classNames={{ root: styles.content }}
        />

        <aside className={styles.side}>
          <WhyBookCard />
          <Link href="#" className={styles.miceLink}>
            <Image
              src="/images/mice-events.png"
              alt="MICE: Meetings, Incentives, Conferences, Exhibitions"
              width={1240}
              height={1748}
              sizes="310px"
              className={styles.miceImage}
            />
          </Link>
        </aside>
      </div>
    </Container>
  );
}
