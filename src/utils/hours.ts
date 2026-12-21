const DECIMAL_HOURS_BELOW = 10;

/** Hours, with one decimal for short durations, so they don't round to 0. */
export function toHours(minutes: number): number {
  const hours = minutes / 60;
  return hours < DECIMAL_HOURS_BELOW
    ? Math.round(hours * 10) / 10
    : Math.round(hours);
}
