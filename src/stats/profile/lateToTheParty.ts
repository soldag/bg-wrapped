import { compareGames, countBy } from "@/data/ranking";
import { getNewGames, getYearPlays } from "@/stats/context";
import { computeTimeTraveler } from "@/stats/profile/timeTraveler";
import type { StatFn } from "@/stats/types";

const MIN_AGE_YEARS = 5;

export interface LateGame {
  gameId: number;
  plays: number;
  releaseYear: number;
}

export interface LateToTheParty {
  featured: LateGame;
}

/** The oldest game new to the subject this year, released five or more years earlier. */
export const computeLateToTheParty: StatFn<LateToTheParty> = (
  dataset,
  year,
  subjectId,
) => {
  const counts = countBy(
    getYearPlays(dataset, year, subjectId).map((play) => play.gameId),
  );
  // Time Traveler already features the year's oldest game.
  const oldestId = computeTimeTraveler(dataset, year, subjectId)?.oldest.gameId;
  const games = getNewGames(dataset, year, subjectId)
    .keys()
    .flatMap((gameId): LateGame[] => {
      const { releaseYear } = dataset.games.get(gameId)!;
      return releaseYear !== undefined &&
        releaseYear <= year - MIN_AGE_YEARS &&
        gameId !== oldestId
        ? [{ gameId, plays: counts.get(gameId)!, releaseYear }]
        : [];
    })
    .toArray();
  if (games.length === 0) {
    return null;
  }

  const [featured] = games.toSorted(
    (a, b) =>
      a.releaseYear - b.releaseYear ||
      b.plays - a.plays ||
      compareGames(dataset, a.gameId, b.gameId),
  );
  return { featured };
};
