import { rankByValue } from "@/data/ranking";
import { getYearPlays } from "@/stats/context";
import type { StatFn } from "@/stats/types";

export interface LocationCount {
  locationId: number;
  plays: number;
  days: number;
}

/** Locations ranked by plays, with the days played at each. */
export const computeLocations: StatFn<LocationCount[]> = (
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

  return rankByValue(
    dataset,
    byLocation.entries().map(([locationId, locationPlays]) => ({
      item: locationId,
      value: locationPlays.length,
    })),
    (locationId) => dataset.locations.get(locationId)!.name,
  ).map(({ item, value }) => ({
    locationId: item,
    plays: value,
    days: new Set(byLocation.get(item)!.map((play) => play.date)).size,
  }));
};
