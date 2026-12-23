import type { SiteSettingOpeningHoursResponse } from '@svntravel/contract';

import { formatOpeningHours } from '@/utils/formatter/format-opening-hours';

import styles from './opening-hours-column.module.css';
import { OpeningStatus } from './opening-status/opening-status';

interface OpeningHoursColumnProps {
  openingHours: SiteSettingOpeningHoursResponse[];
}

export function OpeningHoursColumn({ openingHours }: OpeningHoursColumnProps) {
  const formattedOpeningHoursList = formatOpeningHours(openingHours);

  return (
    <div className={styles.openingHours}>
      {formattedOpeningHoursList.map(({ time, days }) => (
        <div key={`${days} ${time}`}>
          <p>{days} (GMT+7)</p>
          <p className={styles.time}>{time}</p>
        </div>
      ))}
      <OpeningStatus openingHours={openingHours} />
    </div>
  );
}
