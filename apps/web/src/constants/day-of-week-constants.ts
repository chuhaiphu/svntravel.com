import { DAY_OF_WEEK, type DayOfWeek } from '@svntravel/contract';

export const DayOfWeekDisplay: Record<DayOfWeek, string> = {
  [DAY_OF_WEEK.MONDAY]: 'Monday',
  [DAY_OF_WEEK.TUESDAY]: 'Tuesday',
  [DAY_OF_WEEK.WEDNESDAY]: 'Wednesday',
  [DAY_OF_WEEK.THURSDAY]: 'Thursday',
  [DAY_OF_WEEK.FRIDAY]: 'Friday',
  [DAY_OF_WEEK.SATURDAY]: 'Saturday',
  [DAY_OF_WEEK.SUNDAY]: 'Sunday',
};
