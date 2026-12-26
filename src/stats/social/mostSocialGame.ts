import { compareGames } from "@/data/ranking";
import { getCoPlayerIds, getYearPlays } from "@/stats/context";
import type { StatFn } from "@/stats/types";

const MIN_PEOPLE = 3;
/** A single big round says more about that day than about the game. */
const MIN_PLAYS = 5;

export interface MostSocialGame {
  gameId: number;
  people: number;
  plays: number;
}

/** The game played with the most different people, if there were enough people and plays. */
export const computeMostSocialGame: StatFn<MostSocialGame> = (
  dataset,
  year,
  subjectId,
) => {
  const [best] = [
    ...Map.groupBy(
      getYearPlays(dataset, year, subjectId),
      (play) => play.gameId,
    ),
  ]
    .map(([gameId, plays]): MostSocialGame => ({
      gameId,
      people: new Set(
        plays.flatMap((play) => getCoPlayerIds(dataset, play, subjectId)),
      ).size,
      plays: plays.length,
    }))
    .filter(({ people, plays }) => people >= MIN_PEOPLE && plays >= MIN_PLAYS)
    .toSorted(
      (a, b) =>
        b.people - a.people || compareGames(dataset, a.gameId, b.gameId),
    );
  return best ?? null;
};
