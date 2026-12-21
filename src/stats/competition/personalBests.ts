import { compareGames } from "@/data/ranking";
import { getPointPlays } from "@/stats/competition/scoredPlays";
import { getSubjectPlays } from "@/stats/context";
import type { StatFn } from "@/stats/types";
import { type IsoDate, getYear } from "@/utils/date";

const MIN_EARLIER_PLAYS = 3;
const LISTED_BESTS = 3;

export interface PersonalBest {
  gameId: number;
  score: number;
  date: IsoDate;
  previous: number;
  earlierPlays: number;
  /** Scored plays from the last one at the previous best through the one that beat it. */
  playsToBreak: number;
}

export interface PersonalBests {
  count: number;
  games: PersonalBest[];
}

/** Games in which the subject beat their earlier best score this year. */
export const computePersonalBests: StatFn<PersonalBests> = (
  dataset,
  year,
  subjectId,
) => {
  const scores = Map.groupBy(
    getPointPlays(dataset, getSubjectPlays(dataset, subjectId), subjectId)
      .filter(({ play }) => getYear(play.date) <= year)
      .map(({ play, score }) => ({
        gameId: play.gameId,
        score,
        date: play.date,
      })),
    (entry) => entry.gameId,
  );

  const bests = scores
    .entries()
    .flatMap(([gameId, entries]): PersonalBest[] => {
      const earlier = entries.filter((entry) => getYear(entry.date) < year);
      const inYear = entries.slice(earlier.length);
      if (earlier.length < MIN_EARLIER_PLAYS || inYear.length === 0) {
        return [];
      }

      const beats = dataset.games.get(gameId)!.highestWins
        ? (a: number, b: number) => a > b
        : (a: number, b: number) => a < b;
      const previousBest = earlier
        .map((entry) => entry.score)
        .reduce((top, score) => (beats(score, top) ? score : top));
      // Plays are chronological, so a tie keeps the first date.
      const best = inYear.reduce((top, entry) =>
        beats(entry.score, top.score) ? entry : top,
      );
      if (!beats(best.score, previousBest)) {
        return [];
      }

      const lastAtPrevious = earlier.findLastIndex(
        (entry) => entry.score === previousBest,
      );
      const firstBeat =
        earlier.length +
        inYear.findIndex((entry) => beats(entry.score, previousBest));
      return [
        {
          gameId,
          score: best.score,
          date: best.date,
          previous: previousBest,
          earlierPlays: earlier.length,
          playsToBreak: firstBeat - lastAtPrevious,
        },
      ];
    })
    .toArray();
  if (bests.length === 0) {
    return null;
  }

  const ranked = bests.toSorted(
    (a, b) =>
      b.earlierPlays - a.earlierPlays ||
      compareGames(dataset, a.gameId, b.gameId),
  );
  return { count: bests.length, games: ranked.slice(0, LISTED_BESTS) };
};
