import { compareGames, countBy } from "@/data/ranking";
import {
  getPreviousPeriodEnd,
  getYearPlays,
  isPartialYear,
} from "@/stats/context";
import type { GameCount, StatFn } from "@/stats/types";

/** Only a game played regularly can cool off. */
const MIN_PREVIOUS_PLAYS = 10;
const MAX_REMAINING_SHARE = 0.2;

export interface CooledOff extends GameCount {
  /** For a partial year only up to the same date, so the periods match. */
  previousPlays: number;
  isPartial: boolean;
}

/** The game whose plays dropped most from the previous year. */
export const computeCooledOff: StatFn<CooledOff> = (
  dataset,
  year,
  subjectId,
) => {
  const previousEnd = getPreviousPeriodEnd(dataset, year);
  const previousCounts = countBy(
    getYearPlays(dataset, year - 1, subjectId)
      .filter((play) => play.date <= previousEnd)
      .map((play) => play.gameId),
  );
  const counts = countBy(
    getYearPlays(dataset, year, subjectId).map((play) => play.gameId),
  );
  const [top] = previousCounts
    .entries()
    .map(([gameId, previousPlays]) => ({
      gameId,
      previousPlays,
      plays: counts.get(gameId) ?? 0,
    }))
    .filter(
      ({ previousPlays, plays }) =>
        previousPlays >= MIN_PREVIOUS_PLAYS &&
        plays <= previousPlays * MAX_REMAINING_SHARE,
    )
    .toArray()
    .toSorted(
      (a, b) =>
        b.previousPlays - b.plays - (a.previousPlays - a.plays) ||
        compareGames(dataset, a.gameId, b.gameId),
    );
  return top ? { ...top, isPartial: isPartialYear(dataset, year) } : null;
};
