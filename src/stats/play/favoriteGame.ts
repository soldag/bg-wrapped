import { getTotalMinutes, isOwner } from "@/data/model";
import { compareGames } from "@/data/ranking";
import { getYearPlays } from "@/stats/context";
import type { StatFn } from "@/stats/types";

export interface RatedGame {
  gameId: number;
  rating: number;
  plays: number;
  minutes: number;
}

export interface FavoriteGame {
  favorite: RatedGame;
}

/** Owner only: personal ratings belong to the export owner's collection. */
export const computeFavoriteGame: StatFn<FavoriteGame> = (
  dataset,
  year,
  subjectId,
) => {
  if (!isOwner(dataset, subjectId)) {
    return null;
  }

  const ratedPlays = getYearPlays(dataset, year, subjectId).filter(
    (play) => dataset.games.get(play.gameId)!.rating !== undefined,
  );
  const ranked = Map.groupBy(ratedPlays, (play) => play.gameId)
    .entries()
    .map(([gameId, plays]): RatedGame => ({
      gameId,
      rating: dataset.games.get(gameId)!.rating!,
      plays: plays.length,
      minutes: getTotalMinutes(plays),
    }))
    .toArray()
    .toSorted(
      (a, b) =>
        b.rating - a.rating ||
        b.plays - a.plays ||
        b.minutes - a.minutes ||
        compareGames(dataset, a.gameId, b.gameId),
    );
  if (ranked.length === 0) {
    return null;
  }

  return {
    favorite: ranked[0],
  };
};
