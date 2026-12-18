import { BUSINESS_TIME_ZONE } from '@svntravel/contract';

const CALENDAR_DATE_FORMATTER = new Intl.DateTimeFormat('en-US', {
  timeZone: BUSINESS_TIME_ZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

export const generateCalendarDate = (instant: Date): string => {
  const partList = CALENDAR_DATE_FORMATTER.formatToParts(instant);
  const readPart = (type: Intl.DateTimeFormatPartTypes) =>
    partList.find((part) => part.type === type)?.value;

  return `${readPart('year')}-${readPart('month')}-${readPart('day')}`;
};
