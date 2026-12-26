import { compareGames } from "@/data/ranking";
import { getYearPlays } from "@/stats/context";
import type { StatFn } from "@/stats/types";
import { getMonth } from "@/utils/date";

/** Half the year, so the game really went with the user through it. */
const MIN_MONTHS = 6;

export interface Loyal {
  gameId: number;
  months: number;
  plays: number;
}

/** The game played in the most months of the year, from six months on. */
export const computeLoyal: StatFn<Loyal> = (dataset, year, subjectId) => {
  const byGame = Map.groupBy(
    getYearPlays(dataset, year, subjectId),
    (play) => play.gameId,
  );
  const [top] = byGame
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
  return top && top.months >= MIN_MONTHS ? top : null;
};
