import { countBy, rankByValue } from "@/data/ranking";
import { getYearPlays } from "@/stats/context";
import type { GameCount, StatFn } from "@/stats/types";

export const TOP_GAMES_COUNT = 5;

/** The year's most played games. */
export const computeTopGames: StatFn<GameCount[]> = (
  dataset,
  year,
  subjectId,
) => {
  const plays = getYearPlays(dataset, year, subjectId);
  if (plays.length === 0) {
    return null;
  }

  const counts = countBy(plays.map((play) => play.gameId));
  return rankByValue(
    dataset,
    counts.entries().map(([gameId, value]) => ({ item: gameId, value })),
    (gameId) => dataset.games.get(gameId)!.name,
  )
    .slice(0, TOP_GAMES_COUNT)
    .map(({ item, value }) => ({ gameId: item, plays: value }));
};
