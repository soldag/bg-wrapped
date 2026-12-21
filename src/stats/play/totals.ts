import { type Play, getTotalMinutes } from "@/data/model";
import {
  getNewGames,
  getPeriodEnd,
  getYearPlays,
  tracksDuration,
} from "@/stats/context";
import type { StatFn } from "@/stats/types";
import { type IsoDate, diffDays, getYearEnd } from "@/utils/date";

/** One household in three owns more than ten games (Statista). */
export const HOUSEHOLD_GAMES = 10;

export interface Totals {
  plays: number;
  minutes?: number;
  distinctGames: number;
  newToMe: number;
  daysPlayed: number;
  periodDays: number;
  /** For a partial year only up to the same date, so the periods match. */
  previousYearPlays?: number;
  isPartial: boolean;
  householdReached?: IsoDate;
}

/** The year's headline numbers: plays, time, games and days played. */
export const computeTotals: StatFn<Totals> = (dataset, year, subjectId) => {
  const plays = getYearPlays(dataset, year, subjectId);
  if (plays.length === 0) {
    return null;
  }

  const gameIds = new Set(plays.map((play) => play.gameId));
  const end = getPeriodEnd(dataset, year);
  const isPartial = end !== getYearEnd(year);
  // The same day one year earlier; Feb 29 maps to Feb 28.
  const previousEnd = `${year - 1}${end.slice(4) === "-02-29" ? "-02-28" : end.slice(4)}`;
  const previousYearPlays = getYearPlays(dataset, year - 1, subjectId).filter(
    (play) => play.date <= previousEnd,
  ).length;
  return {
    plays: plays.length,
    minutes: tracksDuration(dataset, year, subjectId)
      ? getTotalMinutes(plays)
      : undefined,
    distinctGames: gameIds.size,
    newToMe: getNewGames(dataset, year, subjectId).size,
    daysPlayed: new Set(plays.map((play) => play.date)).size,
    periodDays: diffDays(`${year}-01-01`, end) + 1,
    previousYearPlays: previousYearPlays > 0 ? previousYearPlays : undefined,
    isPartial,
    householdReached: getNthNewGameDate(plays, HOUSEHOLD_GAMES),
  };
};

function getNthNewGameDate(
  plays: Pick<Play, "gameId" | "date">[],
  n: number,
): IsoDate | undefined {
  const seen = new Set<number>();
  for (const play of plays) {
    seen.add(play.gameId);
    if (seen.size === n) {
      return play.date;
    }
  }

  return undefined;
}
