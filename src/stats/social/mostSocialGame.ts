import { compareGames } from "@/data/ranking";
import { getCoPlayerIds, getYearPlays } from "@/stats/context";
import type { StatFn } from "@/stats/types";

const MIN_PEOPLE = 3;

export interface MostSocialGame {
  gameId: number;
  people: number;
}

/** The game played with the most different people, if there were enough. */
export const computeMostSocialGame: StatFn<MostSocialGame> = (
  dataset,
  year,
  subjectId,
) => {
  const peopleByGame = [
    ...Map.groupBy(
      getYearPlays(dataset, year, subjectId),
      (play) => play.gameId,
    ),
  ].map(
    ([gameId, plays]) =>
      [
        gameId,
        new Set(
          plays.flatMap((play) => getCoPlayerIds(dataset, play, subjectId)),
        ),
      ] as const,
  );
  const [best] = peopleByGame.toSorted(
    ([gameA, peopleA], [gameB, peopleB]) =>
      peopleB.size - peopleA.size || compareGames(dataset, gameA, gameB),
  );
  if (!best) {
    return null;
  }

  const [gameId, people] = best;
  return people.size >= MIN_PEOPLE ? { gameId, people: people.size } : null;
};
