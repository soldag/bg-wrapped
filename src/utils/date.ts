/** Calendar dates as `YYYY-MM-DD`; arithmetic on UTC midnight, so DST never shifts a date. */
export type IsoDate = string;

const MS_PER_DAY = 86_400_000;
const ISO_DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})/;

function toUtcMs(date: IsoDate): number {
  const match = ISO_DATE_PATTERN.exec(date);
  if (!match) {
    throw new Error(`Invalid date: ${date}`);
  }

  return Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
}

function fromUtcMs(ms: number): IsoDate {
  return new Date(ms).toISOString().slice(0, 10);
}

/** Whether the value is a real calendar date in `YYYY-MM-DD` form. */
export function isIsoDate(value: string): boolean {
  const match = ISO_DATE_PATTERN.exec(value);
  if (!match) {
    return false;
  }

  const date = new Date(toUtcMs(value));
  return (
    date.getUTCFullYear() === Number(match[1]) &&
    date.getUTCMonth() + 1 === Number(match[2]) &&
    date.getUTCDate() === Number(match[3])
  );
}

/** The `YYYY-MM-DD` date part of a BG Stats timestamp. */
export function toIsoDate(timestamp: string): IsoDate {
  return timestamp.slice(0, 10);
}

/** Converts `YYYYMMDD` (collection history keys) to `YYYY-MM-DD`. */
export function parseCompactDate(compact: string): IsoDate | null {
  if (!/^\d{8}$/.test(compact)) {
    return null;
  }

  const date = `${compact.slice(0, 4)}-${compact.slice(4, 6)}-${compact.slice(6, 8)}`;
  return isIsoDate(date) ? date : null;
}

/** Whole days from `from` to `to`; negative when `to` is earlier. */
export function diffDays(from: IsoDate, to: IsoDate): number {
  return Math.round((toUtcMs(to) - toUtcMs(from)) / MS_PER_DAY);
}

/** The date `days` days later, or earlier when negative. */
export function addDays(date: IsoDate, days: number): IsoDate {
  return fromUtcMs(toUtcMs(date) + days * MS_PER_DAY);
}

/** ISO weekday: 1 = Monday … 7 = Sunday. */
export function getWeekday(date: IsoDate): number {
  const day = new Date(toUtcMs(date)).getUTCDay();
  return day === 0 ? 7 : day;
}

/** The Monday of the date's week, in every locale. */
export function getWeekStart(date: IsoDate): IsoDate {
  return addDays(date, 1 - getWeekday(date));
}

/** The month of the date, 1 = January. */
export function getMonth(date: IsoDate): number {
  return Number(date.slice(5, 7));
}

/** The year of the date. */
export function getYear(date: IsoDate): number {
  return Number(date.slice(0, 4));
}

/** Dec 31 of the year. */
export function getYearEnd(year: number): IsoDate {
  return `${String(year).padStart(4, "0")}-12-31`;
}

/** The date at midnight UTC; format it with `withUtcTimeZone` options. */
export function toUtcDate(date: IsoDate): Date {
  return new Date(toUtcMs(date));
}

/** Formatter options for dates from `toUtcDate`, so they keep their calendar day. */
export function withUtcTimeZone<T extends Intl.DateTimeFormatOptions>(
  options: T,
): T & { timeZone: "UTC" } {
  return { ...options, timeZone: "UTC" };
}
