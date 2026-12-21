import type { Dataset } from "@/data/model";
import { countBy } from "@/data/ranking";
import { getPeriodEnd } from "@/stats/context";
import { type IsoDate, getYear, getYearEnd } from "@/utils/date";

export interface AvailableYear {
  year: number;
  playCount: number;
  /** Set when the year is still in progress at the export date. */
  partialUntil?: IsoDate;
}

/** The years with plays, newest first, with their play counts. */
export function getAvailableYears(dataset: Dataset): AvailableYear[] {
  const counts = countBy(dataset.plays.map((play) => getYear(play.date)));
  return [...counts]
    .toSorted(([a], [b]) => b - a)
    .map(([year, playCount]) => {
      const end = getPeriodEnd(dataset, year);
      return {
        year,
        playCount,
        partialUntil: end !== getYearEnd(year) ? end : undefined,
      };
    });
}
