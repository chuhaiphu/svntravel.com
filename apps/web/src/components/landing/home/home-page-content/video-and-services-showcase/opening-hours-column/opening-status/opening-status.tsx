'use client';

import { BUSINESS_TIME_ZONE, type SiteSettingOpeningHoursResponse } from '@svntravel/contract';
import { useEffect, useState } from 'react';

import { generateZonedDateTime } from '@/utils/generator/generate-zoned-date-time';
import { isWithinOpeningHours } from '@/utils/predicate/is-within-opening-hours';

import styles from './opening-status.module.css';

const SECOND_MS = 1000;

interface OpeningStatusProps {
  openingHours: SiteSettingOpeningHoursResponse[];
}

export function OpeningStatus({ openingHours }: OpeningStatusProps) {
  // The home page is prerendered HTML, so the time is null until the first tick in the browser.
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    const intervalId = setInterval(() => setNow(new Date()), SECOND_MS);

    return () => clearInterval(intervalId);
  }, []);

  let status = '';
  if (now) {
    const currentDateTime = generateZonedDateTime(now, BUSINESS_TIME_ZONE);
    status = isWithinOpeningHours(openingHours, currentDateTime) ? '(Open)' : '(Closed)';
  }

  return <p className={styles.status}>{status}</p>;
}
