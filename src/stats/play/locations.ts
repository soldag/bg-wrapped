import { getTotalMinutes } from "@/data/model";
import { rankByValue } from "@/data/ranking";
import { getYearPlays, tracksDuration } from "@/stats/context";
import type { StatFn } from "@/stats/types";

export interface LocationCount {
  locationId: number;
  plays: number;
  minutes: number;
  days: number;
}

export interface Locations {
  ranking: LocationCount[];
  isByTime: boolean;
}

/** Locations ranked by play time, or by plays without durations. */
export const computeLocations: StatFn<Locations> = (
  dataset,
  year,
  subjectId,
) => {
  const plays = getYearPlays(dataset, year, subjectId).filter(
    (play) => play.locationId !== undefined,
  );
  const byLocation = Map.groupBy(plays, (play) => play.locationId!);
  if (byLocation.size === 0) {
    return null;
  }

  const locations = [...byLocation].map(
    ([locationId, locationPlays]): LocationCount => ({
      locationId,
      plays: locationPlays.length,
      minutes: getTotalMinutes(locationPlays),
      days: new Set(locationPlays.map((play) => play.date)).size,
    }),
  );
  const isByTime = tracksDuration(dataset, year, subjectId);
  const ranking = rankByValue(
    dataset,
    locations.map((entry) => ({
      item: entry,
      value: isByTime ? entry.minutes : entry.plays,
    })),
    (entry) => dataset.locations.get(entry.locationId)!.name,
  ).map(({ item }) => item);

  return { ranking, isByTime };
};
