import type { Play } from "@/data/model";
import {
  getCoPlayerIds,
  getSharedPlays,
  getYearPlays,
  hasEarlierPlays,
} from "@/stats/context";
import type { StatFn } from "@/stats/types";
import type { IsoDate } from "@/utils/date";

const MIN_PEOPLE = 3;

export interface BusiestDay {
  date: IsoDate;
  people: number;
  plays: number;
  games: number;
  /** The game played, if it was only one. */
  gameId?: number;
  /** Always 0 in the first year, when everyone would count as new. */
  newPeople: number;
  locationId?: number;
}

interface DayActivity {
  date: IsoDate;
  plays: Play[];
  people: Set<number>;
}

export const computeBusiestDay: StatFn<BusiestDay> = (
  dataset,
  year,
  subjectId,
) => {
  const days = [
    ...Map.groupBy(getYearPlays(dataset, year, subjectId), (play) => play.date),
  ].map(([date, plays]): DayActivity => ({
    date,
    plays,
    people: new Set(
      plays.flatMap((play) => getCoPlayerIds(dataset, play, subjectId)),
    ),
  }));
  if (days.length === 0) {
    return null;
  }

  // Days come in chronological order, so ties go to the earlier day.
  const best = days.reduce((top, day) =>
    day.people.size > top.people.size ? day : top,
  );
  if (best.people.size < MIN_PEOPLE) {
    return null;
  }

  const shared = getSharedPlays(dataset, subjectId);
  const newPeople = hasEarlierPlays(dataset, year, subjectId)
    ? best.people
        .values()
        .filter((playerId) => shared.get(playerId)![0].date === best.date)
        .toArray().length
    : 0;
  const gameIds = new Set(best.plays.map((play) => play.gameId));
  const [gameId] = gameIds;
  const locationIds = new Set(best.plays.map((play) => play.locationId));
  const [locationId] = locationIds;
  return {
    date: best.date,
    people: best.people.size,
    plays: best.plays.length,
    games: gameIds.size,
    ...(gameIds.size === 1 && { gameId }),
    newPeople,
    ...(locationIds.size === 1 && locationId !== undefined
      ? { locationId }
      : {}),
  };
};
