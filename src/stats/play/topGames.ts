import { countBy, rankByValue } from "@/data/ranking";
import { getYearPlays } from "@/stats/context";
import type { GameCount, StatFn } from "@/stats/types";
import type { IsoDate } from "@/utils/date";

export const TOP_GAMES_COUNT = 5;

export interface TopGame extends GameCount {
  /** The day the game was played most often, the earliest on a tie. */
  busiestDay: { date: IsoDate; plays: number };
}

/** The year's most played games, each with its busiest day. */
export const computeTopGames: StatFn<TopGame[]> = (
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
    .map(({ item: gameId, value }) => {
      const [[date, dayPlays]] = countBy(
        plays.filter((play) => play.gameId === gameId).map((play) => play.date),
      )
        .entries()
        .toArray()
        .toSorted(([, a], [, b]) => b - a);
      return { gameId, plays: value, busiestDay: { date, plays: dayPlays } };
    });
};
