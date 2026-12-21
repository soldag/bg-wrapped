import { countBy } from "@/data/ranking";
import { getYearPlays } from "@/stats/context";
import type { StatFn } from "@/stats/types";

interface PlayerCountPlays {
  playerCount: number;
  plays: number;
}

interface LargestTable {
  playerCount: number;
  gameId: number;
}

export interface PlayerCounts {
  distribution: PlayerCountPlays[];
  mostCommon: number;
  largest: LargestTable;
}

/** How many plays had each player count, and the largest table. */
export const computePlayerCounts: StatFn<PlayerCounts> = (
  dataset,
  year,
  subjectId,
) => {
  const plays = getYearPlays(dataset, year, subjectId);
  if (plays.length === 0) {
    return null;
  }

  const counts = countBy(plays.map((play) => play.players.length));
  // Ties keep the earlier play.
  const largest = plays.reduce((best, play) =>
    play.players.length > best.players.length ? play : best,
  );
  const distribution = counts
    .entries()
    .map(([playerCount, value]) => ({ playerCount, plays: value }))
    .toArray()
    .toSorted((a, b) => a.playerCount - b.playerCount);
  const mostCommon = distribution.reduce((best, entry) =>
    entry.plays > best.plays ? entry : best,
  ).playerCount;
  return {
    distribution,
    mostCommon,
    largest: {
      playerCount: largest.players.length,
      gameId: largest.gameId,
    },
  };
};
