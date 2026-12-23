'use client';

import { BUSINESS_TIME_ZONE, type SiteSettingOpeningHoursResponse } from '@svntravel/contract';
import { useSyncExternalStore } from 'react';

import { generateZonedDateTime } from '@/utils/generator/generate-zoned-date-time';
import { isWithinOpeningHours } from '@/utils/predicate/is-within-opening-hours';

import styles from './opening-status.module.css';

const SECOND_MS = 1000;

function subscribe(onStoreChange: () => void) {
  const intervalId = setInterval(onStoreChange, SECOND_MS);
  return () => clearInterval(intervalId);
}

// The text changes once a minute, so the ticks in between do not render the component again.
function getCurrentDateTime(): string {
  return generateZonedDateTime(new Date(), BUSINESS_TIME_ZONE);
}

interface OpeningStatusProps {
  openingHours: SiteSettingOpeningHoursResponse[];
}

export function OpeningStatus({ openingHours }: OpeningStatusProps) {
  // The home page is prerendered HTML, so the time is null until the browser runs this component.
  const currentDateTime = useSyncExternalStore(subscribe, getCurrentDateTime, () => null);

  let currentTime: string | null = null;
  let status: string | null = null;
  if (currentDateTime) {
    currentTime = currentDateTime.slice(11);
    status = isWithinOpeningHours(openingHours, currentDateTime) ? '(Open)' : '(Closed)';
  }

  return (
    <div>
      <p>Current time in Vietnam:</p>
      <p className={styles.time}>{currentTime}</p>
      <p className={styles.status}>{status}</p>
    </div>
  );
}
