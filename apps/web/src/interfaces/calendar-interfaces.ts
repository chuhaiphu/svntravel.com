export interface Period {
  startDate: string;
  endDate: string;
}

export interface OpenEndedPeriod {
  startDate: string;
  endDate?: undefined;
}

export type PickedPeriod = Period | OpenEndedPeriod;

export interface PeriodShortcut {
  label: string;
  period: PickedPeriod | null;
}
