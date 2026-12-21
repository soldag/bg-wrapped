import { countBy } from "@/data/ranking";
import { getNewGames, getYearPlays } from "@/stats/context";
import type { StatFn } from "@/stats/types";

export interface OneHitWonder {
  count: number;
  newToMe: number;
}

/** Games played only once in the year, and how many of them were new. */
export const computeOneHitWonder: StatFn<OneHitWonder> = (
  dataset,
  year,
  subjectId,
) => {
  const counts = countBy(
    getYearPlays(dataset, year, subjectId).map((play) => play.gameId),
  );
  const gameIds = counts
    .entries()
    .filter(([, count]) => count === 1)
    .map(([id]) => id)
    .toArray();
  const newToMe = gameIds.filter((gameId) =>
    getNewGames(dataset, year, subjectId).has(gameId),
  ).length;
  return { count: gameIds.length, newToMe };
};
