import { type Play, getTotalMinutes } from "@/data/model";
import { countBy } from "@/data/ranking";
import {
  getNewGames,
  getPeriodEnd,
  getPreviousPeriodEnd,
  getSubjectPlays,
  getYearPlays,
  isPartialYear,
  tracksDuration,
} from "@/stats/context";
import type { StatFn } from "@/stats/types";
import { type IsoDate, diffDays, getYear } from "@/utils/date";

/** One household in three owns more than ten games (Statista). */
export const HOUSEHOLD_GAMES = 10;
/** Plays from which a new game counts as played again. */
export const MIN_REPEATED_PLAYS = 3;
/** With a single earlier year, a record only repeats the comparison with it. */
const MIN_EARLIER_YEARS = 2;

export interface EarlierBest {
  year: number;
  count: number;
}

export interface Totals {
  plays: number;
  minutes?: number;
  distinctGames: number;
  newToMe: number;
  /** New games played at least `MIN_REPEATED_PLAYS` times in the year. */
  repeatedNewGames: number;
  daysPlayed: number;
  periodDays: number;
  /** For a partial year only up to the same date, so the periods match. */
  previousYearPlays?: number;
  isPartial: boolean;
  householdReached?: IsoDate;
  /** The best earlier year, if this year has more plays than all of them. */
  beatenPlays?: EarlierBest;
  /** The best earlier year, if this year has more distinct games than all of them. */
  beatenGames?: EarlierBest;
}

/** The year's headline numbers: plays, time, games and days played. */
export const computeTotals: StatFn<Totals> = (dataset, year, subjectId) => {
  const plays = getYearPlays(dataset, year, subjectId);
  if (plays.length === 0) {
    return null;
  }

  const gameCounts = countBy(plays.map((play) => play.gameId));
  const newGames = getNewGames(dataset, year, subjectId);
  const end = getPeriodEnd(dataset, year);
  const previousEnd = getPreviousPeriodEnd(dataset, year);
  const previousYearPlays = getYearPlays(dataset, year - 1, subjectId).filter(
    (play) => play.date <= previousEnd,
  ).length;
  const earlierYears = Map.groupBy(
    getSubjectPlays(dataset, subjectId).filter(
      (play) => getYear(play.date) < year,
    ),
    (play) => getYear(play.date),
  )
    .entries()
    .toArray();
  return {
    plays: plays.length,
    minutes: tracksDuration(dataset, year, subjectId)
      ? getTotalMinutes(plays)
      : undefined,
    distinctGames: gameCounts.size,
    newToMe: newGames.size,
    repeatedNewGames: newGames
      .keys()
      .filter((gameId) => gameCounts.get(gameId)! >= MIN_REPEATED_PLAYS)
      .toArray().length,
    daysPlayed: new Set(plays.map((play) => play.date)).size,
    periodDays: diffDays(`${year}-01-01`, end) + 1,
    previousYearPlays: previousYearPlays > 0 ? previousYearPlays : undefined,
    isPartial: isPartialYear(dataset, year),
    householdReached: getNthNewGameDate(plays, HOUSEHOLD_GAMES),
    beatenPlays: getBeatenBest(
      plays.length,
      earlierYears.map(([earlierYear, earlierPlays]) => ({
        year: earlierYear,
        count: earlierPlays.length,
      })),
    ),
    beatenGames: getBeatenBest(
      gameCounts.size,
      earlierYears.map(([earlierYear, earlierPlays]) => ({
        year: earlierYear,
        count: new Set(earlierPlays.map((play) => play.gameId)).size,
      })),
    ),
  };
};

/** The best earlier year if the count beats it; undefined without a record. */
function getBeatenBest(
  count: number,
  earlierYears: EarlierBest[],
): EarlierBest | undefined {
  if (earlierYears.length < MIN_EARLIER_YEARS) {
    return undefined;
  }

  const [best] = earlierYears.toSorted((a, b) => b.count - a.count);
  return count > best.count ? best : undefined;
}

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
