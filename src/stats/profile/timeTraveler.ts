import { compareGames } from "@/data/ranking";
import { getYearPlays } from "@/stats/context";
import type { StatFn } from "@/stats/types";

/** A younger oldest game is no trip back in time, so the card is left out. */
export const MIN_TIME_TRAVEL_YEARS = 10;

interface OldestGame {
  gameId: number;
  releaseYear: number;
  years: number;
}

export interface TimeTraveler {
  oldest: OldestGame;
}

/** The oldest game played in the year, if it is old enough. */
export const computeTimeTraveler: StatFn<TimeTraveler> = (
  dataset,
  year,
  subjectId,
) => {
  const games = [
    ...new Set(
      getYearPlays(dataset, year, subjectId).map((play) => play.gameId),
    ),
  ]
    .map((gameId) => dataset.games.get(gameId)!)
    .filter((game) => game.releaseYear !== undefined)
    .toSorted(
      (a, b) =>
        a.releaseYear! - b.releaseYear! || compareGames(dataset, a.id, b.id),
    );
  if (games.length === 0) {
    return null;
  }

  const oldest = games[0];
  if (year - oldest.releaseYear! < MIN_TIME_TRAVEL_YEARS) {
    return null;
  }

  return {
    oldest: {
      gameId: oldest.id,
      releaseYear: oldest.releaseYear!,
      years: year - oldest.releaseYear!,
    },
  };
};
