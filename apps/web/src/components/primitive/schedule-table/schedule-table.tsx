import type { Period } from '@/interfaces/calendar-interfaces';

import {
  ScheduleTableDayGrid,
  type ScheduleTableDayGridProps,
} from './schedule-table-day-grid/schedule-table-day-grid';
import {
  ScheduleTableTimeGrid,
  type ScheduleTableTimeGridProps,
} from './schedule-table-time-grid/schedule-table-time-grid';
import {
  ScheduleTableTimeline,
  type ScheduleTableTimelineProps,
} from './schedule-table-timeline/schedule-table-timeline';

export type ScheduleTableSlotMinutes = 15 | 30 | 60;

export interface BaseScheduleTableProps {
  period: Period;
  today: string;
  ariaLabel: string;
  isLoading?: boolean;
}

export type ScheduleTableProps<TData> =
  | ({ variant: 'dayGrid' } & ScheduleTableDayGridProps)
  | ({ variant: 'timeline' } & ScheduleTableTimelineProps<TData>)
  | ({ variant: 'timeGrid' } & ScheduleTableTimeGridProps<TData>);

export function ScheduleTable<TData>(props: ScheduleTableProps<TData>) {
  if (props.variant === 'dayGrid') return <ScheduleTableDayGrid {...props} />;
  if (props.variant === 'timeline') return <ScheduleTableTimeline {...props} />;

  return <ScheduleTableTimeGrid {...props} />;
}
