/** Days per year, averaging leap years. */
const DAYS_PER_YEAR = 365.25;

export enum DurationUnit {
  Days = "days",
  Years = "years",
}

interface DaysDuration {
  unit: DurationUnit.Days;
  days: number;
}

interface YearsDuration {
  unit: DurationUnit.Years;
  years: number;
}

export type Duration = DaysDuration | YearsDuration;

/** Spans under a year stay in days; longer ones become years with one decimal. */
export function toDuration(days: number): Duration {
  if (days < DAYS_PER_YEAR) {
    return { unit: DurationUnit.Days, days };
  }

  return {
    unit: DurationUnit.Years,
    years: Math.round((days / DAYS_PER_YEAR) * 10) / 10,
  };
}
