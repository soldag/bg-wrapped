import { getYearPlays, tracksDuration } from "@/stats/context";
import type { StatFn } from "@/stats/types";
import { type IsoDate, getMonth, getWeekday } from "@/utils/date";

export enum DistributionUnit {
  Plays = "plays",
  Minutes = "minutes",
}

export interface Distribution {
  /** Minutes per bucket when durations are tracked, else plays; index 0 = Monday / January. */
  counts: number[];
  peakIndex: number;
  unit: DistributionUnit;
}

function buildDistribution(
  entries: [number, number][],
  buckets: number,
  unit: DistributionUnit,
): Distribution | null {
  if (entries.length === 0) {
    return null;
  }

  const counts = Array.from({ length: buckets }, () => 0);
  for (const [bucket, weight] of entries) {
    counts[bucket] += weight;
  }

  const peakIndex = counts.indexOf(Math.max(...counts));
  return { counts, peakIndex, unit };
}

function createDistributionStat(
  bucketIndexOf: (date: IsoDate) => number,
  buckets: number,
): StatFn<Distribution> {
  return (dataset, year, subjectId) => {
    const isTimed = tracksDuration(dataset, year, subjectId);
    return buildDistribution(
      getYearPlays(dataset, year, subjectId).map((play) => [
        bucketIndexOf(play.date),
        isTimed ? play.durationMin : 1,
      ]),
      buckets,
      isTimed ? DistributionUnit.Minutes : DistributionUnit.Plays,
    );
  };
}

/** Plays per weekday, Monday first; minutes instead when durations are tracked. */
export const computeWeekdays = createDistributionStat(
  (date) => getWeekday(date) - 1,
  7,
);

/** Plays per month; minutes instead when durations are tracked. */
export const computeMonths = createDistributionStat(
  (date) => getMonth(date) - 1,
  12,
);
