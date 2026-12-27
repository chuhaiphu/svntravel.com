import type { Province } from '@svntravel/contract';
import Link from 'next/link';
import type { ReactNode } from 'react';

import { CopyLinkButton } from '@/components/landing/_shared/copy-link-button/copy-link-button';
import { EyeIcon } from '@/components/primitive/icon/eye-icon';
import { LocationIcon } from '@/components/primitive/icon/location-icon';
import { ProvinceDisplay } from '@/constants/province-constants';
import { generateClassNames } from '@/utils/generator/generate-class-names';
import { generateToursPath } from '@/utils/generator/generate-tours-path';

import styles from './detail-info-bar.module.css';

export interface DetailInfoBarClassNames {
  root?: string;
}

interface DetailInfoBarProps {
  url: string;
  provinceList: Province[];
  views: number;
  likeSection: ReactNode;
  classNames?: DetailInfoBarClassNames;
}

export function DetailInfoBar({
  url,
  provinceList,
  views,
  likeSection,
  classNames,
}: DetailInfoBarProps) {
  return (
    <div className={generateClassNames(classNames?.root, styles.infoBar)}>
      {provinceList.length > 0 && (
        <div className={styles.location}>
          <LocationIcon className={styles.locationIcon} />
          <ul className={styles.provinceList}>
            {provinceList.map((province, index) => (
              <li key={province} className={styles.province}>
                <Link href={generateToursPath([province])} className={styles.provinceLink}>
                  {ProvinceDisplay[province]}
                </Link>
                {index < provinceList.length - 1 && ', '}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className={styles.actionList}>
        <CopyLinkButton url={url} />
        <span className={styles.stat}>
          <EyeIcon className={styles.viewsIcon} />
          {views}
        </span>
        {likeSection}
      </div>
    </div>
  );
}
