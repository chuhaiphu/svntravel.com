import {
  SOCIAL_PLATFORM,
  type SiteSettingSocialResponse,
  type SocialPlatform,
} from '@svntravel/contract';
import type { ReactNode } from 'react';

import { FacebookIcon } from '@/components/primitive/icon/facebook-icon';
import { GoogleMapIcon } from '@/components/primitive/icon/google-map-icon';
import { InstagramIcon } from '@/components/primitive/icon/instagram-icon';
import { MessengerIcon } from '@/components/primitive/icon/messenger-icon';
import { TiktokIcon } from '@/components/primitive/icon/tiktok-icon';
import { WhatsappIcon } from '@/components/primitive/icon/whatsapp-icon';
import { ZaloIcon } from '@/components/primitive/icon/zalo-icon';
import { SocialPlatformDisplay } from '@/constants/site-setting-constants';
import { generateClassNames } from '@/utils/generator/generate-class-names';

import styles from './social-link-list.module.css';

const SOCIAL_ICON_LIST: { platform: SocialPlatform; icon: ReactNode }[] = [
  { platform: SOCIAL_PLATFORM.GOOGLEMAP, icon: <GoogleMapIcon className={styles.icon} /> },
  { platform: SOCIAL_PLATFORM.INSTAGRAM, icon: <InstagramIcon className={styles.icon} /> },
  { platform: SOCIAL_PLATFORM.FACEBOOK, icon: <FacebookIcon className={styles.icon} /> },
  { platform: SOCIAL_PLATFORM.TIKTOK, icon: <TiktokIcon className={styles.icon} /> },
  { platform: SOCIAL_PLATFORM.WHATSAPP, icon: <WhatsappIcon className={styles.icon} /> },
  { platform: SOCIAL_PLATFORM.ZALO, icon: <ZaloIcon className={styles.icon} /> },
  { platform: SOCIAL_PLATFORM.MESSENGER, icon: <MessengerIcon className={styles.icon} /> },
];

export interface SocialLinkListClassNames {
  root?: string;
  link?: string;
}

interface SocialLinkListProps {
  socialList: SiteSettingSocialResponse[];
  classNames?: SocialLinkListClassNames;
}

export function SocialLinkList({ socialList, classNames }: SocialLinkListProps) {
  const socialLinkList = SOCIAL_ICON_LIST.flatMap(({ platform, icon }) => {
    const social = socialList.find((item) => item.platform === platform && item.isActive);
    return social ? [{ platform, icon, href: social.url }] : [];
  });
  if (socialLinkList.length === 0) return null;

  return (
    <ul className={generateClassNames(classNames?.root, styles.list)}>
      {socialLinkList.map(({ platform, icon, href }) => (
        <li key={platform} className={styles.item}>
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={SocialPlatformDisplay[platform]}
            data-platform={platform}
            className={generateClassNames(classNames?.link, styles.link)}
          >
            {icon}
          </a>
        </li>
      ))}
    </ul>
  );
}
