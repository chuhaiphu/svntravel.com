import {
  BUSINESS_TIME_ZONE,
  type SiteSettingOpeningHoursResponse,
  type TimeZone,
} from '@svntravel/contract';

import { formatOpeningHours } from '@/utils/formatter/format-opening-hours';

import styles from './opening-hours-column.module.css';
import { OpeningStatus } from './opening-status/opening-status';
import { TimeZoneClock } from './time-zone-clock/time-zone-clock';

const CLOCK_LIST: { name: string; timeZone: TimeZone }[] = [
  { name: 'Vietnam', timeZone: BUSINESS_TIME_ZONE },
  { name: 'Singapore', timeZone: 'Asia/Singapore' },
  { name: 'London', timeZone: 'Europe/London' },
  { name: 'New York', timeZone: 'America/New_York' },
];

interface OpeningHoursColumnProps {
  openingHours: SiteSettingOpeningHoursResponse[];
}

export function OpeningHoursColumn({ openingHours }: OpeningHoursColumnProps) {
  const formattedOpeningHoursList = formatOpeningHours(openingHours);

  return (
    <div className={styles.openingHours}>
      {formattedOpeningHoursList.map(({ time, days }) => (
        <div key={`${days} ${time}`} className={styles.entry}>
          <p>{days} (GMT+7)</p>
          <p className={styles.time}>{time}</p>
        </div>
      ))}
      <OpeningStatus openingHours={openingHours} />
      <ul className={styles.clockList}>
        {CLOCK_LIST.map(({ name, timeZone }) => (
          <li key={name}>
            <TimeZoneClock name={name} timeZone={timeZone} />
          </li>
        ))}
      </ul>
    </div>
  );
}
