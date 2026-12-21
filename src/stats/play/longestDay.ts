import { type Play, getTotalMinutes } from "@/data/model";
import { sumBy } from "@/data/ranking";
import { getYearPlays, tracksDuration } from "@/stats/context";
import type { StatFn } from "@/stats/types";
import type { IsoDate } from "@/utils/date";

export interface DayGame {
  gameId: number;
  minutes: number;
}

interface TimedDay {
  date: IsoDate;
  plays: Play[];
  minutes: number;
}

export interface LongestDay {
  date: IsoDate;
  minutes: number;
  games: DayGame[];
  averageMinutes: number;
}

function getDayGames(plays: Play[]): DayGame[] {
  const byGame = sumBy(plays.map((play) => [play.gameId, play.durationMin]));
  // Stable sort: ties keep the order of the first play.
  return byGame
    .entries()
    .map(([gameId, minutes]) => ({ gameId, minutes }))
    .toArray()
    .toSorted((a, b) => b.minutes - a.minutes);
}

/** The day with the most playing time. */
export const computeLongestDay: StatFn<LongestDay> = (
  dataset,
  year,
  subjectId,
) => {
  if (!tracksDuration(dataset, year, subjectId)) {
    return null;
  }

  const byDate = Map.groupBy(
    getYearPlays(dataset, year, subjectId),
    (play) => play.date,
  );
  const timedDays = byDate
    .entries()
    .map(([date, plays]): TimedDay => ({
      date,
      plays,
      minutes: getTotalMinutes(plays),
    }))
    .filter((day) => day.minutes > 0)
    .toArray();
  if (timedDays.length === 0) {
    return null;
  }

  // Days are in chronological order; ties go to the earlier date.
  const longest = timedDays.reduce((best, day) =>
    day.minutes > best.minutes ? day : best,
  );
  const timedMinutes = timedDays.reduce((sum, day) => sum + day.minutes, 0);
  return {
    date: longest.date,
    minutes: longest.minutes,
    games: getDayGames(longest.plays),
    averageMinutes: timedMinutes / timedDays.length,
  };
};
