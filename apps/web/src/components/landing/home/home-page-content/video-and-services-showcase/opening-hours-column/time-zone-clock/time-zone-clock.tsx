'use client';

import type { TimeZone } from '@svntravel/contract';
import { useEffect, useState } from 'react';

import { AnalogClock } from '@/components/primitive/analog-clock/analog-clock';
import { generateZonedDateTime } from '@/utils/generator/generate-zoned-date-time';

import styles from './time-zone-clock.module.css';

const SECOND_MS = 1000;

interface TimeZoneClockProps {
  name: string;
  timeZone: TimeZone;
}

export function TimeZoneClock({ name, timeZone }: TimeZoneClockProps) {
  // The home page is prerendered HTML, so the time is null until the first tick in the browser.
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    const intervalId = setInterval(() => setNow(new Date()), SECOND_MS);

    return () => clearInterval(intervalId);
  }, []);

  // Only the hour and the minute depend on the time zone, the second is the same everywhere.
  const time = now ? generateZonedDateTime(now, timeZone).slice(11) : '';
  const [hour, minute] = time.split(':').map(Number);

  return (
    <div className={styles.root}>
      <p className={styles.name}>{name}</p>
      <div className={styles.dial}>
        {now && (
          <AnalogClock hour={hour} minute={minute} second={now.getSeconds()} hasSecondHand />
        )}
      </div>
      <p className={styles.time}>{time}</p>
    </div>
  );
}
