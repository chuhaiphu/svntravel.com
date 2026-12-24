import type { Province } from '@svntravel/contract';
import type { ReactNode } from 'react';

import { CopyLinkButton } from '@/components/landing/_shared/copy-link-button/copy-link-button';
import { EyeIcon } from '@/components/primitive/icon/eye-icon';
import { LocationIcon } from '@/components/primitive/icon/location-icon';
import { ProvinceDisplay } from '@/constants/province-constants';
import { generateClassNames } from '@/utils/generator/generate-class-names';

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
        <p className={styles.location}>
          <LocationIcon className={styles.locationIcon} />
          {provinceList.map((province) => ProvinceDisplay[province]).join(', ')}
        </p>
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
