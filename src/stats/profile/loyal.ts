import { compareGames } from "@/data/ranking";
import { getYearPlays } from "@/stats/context";
import type { StatFn } from "@/stats/types";
import { getMonth } from "@/utils/date";

export interface Loyal {
  gameId: number;
  months: number;
  plays: number;
}

/** The game played in the most months of the year. */
export const computeLoyal: StatFn<Loyal> = (dataset, year, subjectId) => {
  const byGame = Map.groupBy(
    getYearPlays(dataset, year, subjectId),
    (play) => play.gameId,
  );
  const ranked = byGame
    .entries()
    .map(([gameId, plays]) => ({
      gameId,
      months: new Set(plays.map((play) => getMonth(play.date))).size,
      plays: plays.length,
    }))
    .toArray()
    .toSorted(
      (a, b) =>
        b.months - a.months ||
        b.plays - a.plays ||
        compareGames(dataset, a.gameId, b.gameId),
    );
  return ranked[0] ?? null;
};
