export const DAYS_PER_WEEK = 7;

export const WeekdayDisplay: Record<number, string> = {
  1: 'Monday',
  2: 'Tuesday',
  3: 'Wednesday',
  4: 'Thursday',
  5: 'Friday',
  6: 'Saturday',
  7: 'Sunday',
};

export const WeekdayOptions = [
  { value: '1', label: 'Mon', ariaLabel: 'Monday' },
  { value: '2', label: 'Tue', ariaLabel: 'Tuesday' },
  { value: '3', label: 'Wed', ariaLabel: 'Wednesday' },
  { value: '4', label: 'Thu', ariaLabel: 'Thursday' },
  { value: '5', label: 'Fri', ariaLabel: 'Friday' },
  { value: '6', label: 'Sat', ariaLabel: 'Saturday' },
  { value: '7', label: 'Sun', ariaLabel: 'Sunday' },
];

export const PERIOD_SHORTCUT_KIND = {
  TODAY: 'TODAY',
  YESTERDAY: 'YESTERDAY',
  TOMORROW: 'TOMORROW',
  THIS_WEEK: 'THIS_WEEK',
  LAST_WEEK: 'LAST_WEEK',
  NEXT_WEEK: 'NEXT_WEEK',
  THIS_MONTH: 'THIS_MONTH',
  LAST_MONTH: 'LAST_MONTH',
  NEXT_MONTH: 'NEXT_MONTH',
  FROM_TODAY: 'FROM_TODAY',
} as const;

export type PeriodShortcutKind =
  (typeof PERIOD_SHORTCUT_KIND)[keyof typeof PERIOD_SHORTCUT_KIND];

export const PeriodShortcutKindDisplay: Record<PeriodShortcutKind, string> = {
  [PERIOD_SHORTCUT_KIND.TODAY]: 'Today',
  [PERIOD_SHORTCUT_KIND.YESTERDAY]: 'Yesterday',
  [PERIOD_SHORTCUT_KIND.TOMORROW]: 'Tomorrow',
  [PERIOD_SHORTCUT_KIND.THIS_WEEK]: 'This week',
  [PERIOD_SHORTCUT_KIND.LAST_WEEK]: 'Last week',
  [PERIOD_SHORTCUT_KIND.NEXT_WEEK]: 'Next week',
  [PERIOD_SHORTCUT_KIND.THIS_MONTH]: 'This month',
  [PERIOD_SHORTCUT_KIND.LAST_MONTH]: 'Last month',
  [PERIOD_SHORTCUT_KIND.NEXT_MONTH]: 'Next month',
  [PERIOD_SHORTCUT_KIND.FROM_TODAY]: 'From today',
};
