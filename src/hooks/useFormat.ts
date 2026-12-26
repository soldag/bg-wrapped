import { useIntl } from "react-intl";

import { Units } from "@/translations/messages/Units";
import {
  type IsoDate,
  addDays,
  toUtcDate,
  withUtcTimeZone,
} from "@/utils/date";
import { DurationUnit, toDuration } from "@/utils/duration";
import { toHours } from "@/utils/hours";

const REFERENCE_MONDAY = "2024-01-01";
const REFERENCE_YEAR = 2024;

/** Formatters for numbers, dates and durations in the current locale. */
export function useFormat() {
  const intl = useIntl();

  const formatDate = (
    value: IsoDate,
    options: Intl.DateTimeFormatOptions = { month: "short", day: "numeric" },
  ) => intl.formatDate(toUtcDate(value), withUtcTimeZone(options));

  const formatUnit = (
    value: number,
    unit: "hour" | "day" | "year",
    unitDisplay: "short" | "long" = "long",
  ) =>
    intl
      .formatNumber(value, { style: "unit", unit, unitDisplay })
      .replaceAll(" ", "\u00a0");

  return {
    formatNumber: (value: number, maximumFractionDigits = 0) =>
      intl.formatNumber(value, { maximumFractionDigits }),
    formatPercent: (share: number) =>
      intl.formatNumber(share, { style: "percent", maximumFractionDigits: 0 }),
    formatMoney: (
      amount: number,
      currency: string,
      maximumFractionDigits = 2,
    ) =>
      intl.formatNumber(amount, {
        style: "currency",
        currency,
        maximumFractionDigits,
        minimumFractionDigits: maximumFractionDigits === 0 ? 0 : undefined,
      }),
    formatDate,
    formatMonthName: (index: number, month: "narrow" | "short" | "long") =>
      formatDate(`${REFERENCE_YEAR}-${String(index + 1).padStart(2, "0")}-01`, {
        month,
      }),
    formatWeekdayName: (index: number, weekday: "narrow" | "short" | "long") =>
      formatDate(addDays(REFERENCE_MONDAY, index), { weekday }),
    formatHours: (minutes: number) => intl.formatNumber(toHours(minutes)),
    formatHoursShort: (minutes: number) =>
      formatUnit(toHours(minutes), "hour", "short"),
    // Unit alone, for layouts that style it apart from the number.
    formatHoursUnit: (
      minutes: number,
      unitDisplay: "short" | "long" = "short",
    ) =>
      intl
        .formatNumberToParts(toHours(minutes), {
          style: "unit",
          unit: "hour",
          unitDisplay,
        })
        .find((part) => part.type === "unit")?.value,
    formatWholeHours: (minutes: number) =>
      intl.formatNumber(
        minutes > 0 ? Math.max(1, Math.round(minutes / 60)) : 0,
      ),
    formatDuration: (minutes: number) => {
      const hours = Math.floor(minutes / 60);
      const rest = Math.round(minutes % 60);
      return rest === 0
        ? formatUnit(hours, "hour", "short")
        : intl.formatMessage(Units.hoursMinutesShort, {
            hours: intl.formatNumber(hours),
            minutes: intl.formatNumber(rest),
          });
    },
    formatDayCount: (days: number): string => {
      const duration = toDuration(days);
      return duration.unit === DurationUnit.Days
        ? formatUnit(days, "day")
        : formatUnit(duration.years, "year");
    },
    formatYears: (years: number) => formatUnit(years, "year"),
  };
}
