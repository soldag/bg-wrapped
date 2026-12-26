import { getMedian } from "@/data/ranking";
import { getYearPlays } from "@/stats/context";
import type { StatFn } from "@/stats/types";

/** With fewer plays, the age is not typical for the year. */
const MIN_PLAYS = 10;

export interface GamingAge {
  age: number;
  newReleaseShare: number;
}

/** How old the year's games were, by the median release year of the plays, if there are enough. */
export const computeGamingAge: StatFn<GamingAge> = (
  dataset,
  year,
  subjectId,
) => {
  const plays = getYearPlays(dataset, year, subjectId).filter(
    (play) => dataset.games.get(play.gameId)!.releaseYear !== undefined,
  );
  if (plays.length < MIN_PLAYS) {
    return null;
  }

  const getReleaseYear = (gameId: number) =>
    dataset.games.get(gameId)!.releaseYear!;
  const medianReleaseYear = Math.round(
    getMedian(plays.map((play) => getReleaseYear(play.gameId)))!,
  );
  const newReleases = plays.filter(
    (play) => getReleaseYear(play.gameId) >= year - 1,
  ).length;
  return {
    // Games can be played before their official release.
    age: Math.max(0, year - medianReleaseYear),
    newReleaseShare: newReleases / plays.length,
  };
};
