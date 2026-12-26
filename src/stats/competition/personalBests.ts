import { compareGames } from "@/data/ranking";
import { getPointPlays } from "@/stats/competition/scoredPlays";
import { getSubjectPlays } from "@/stats/context";
import type { StatFn } from "@/stats/types";
import { type IsoDate, getYear } from "@/utils/date";

const MIN_EARLIER_PLAYS = 3;
const LISTED_BESTS = 5;

export interface PersonalBest {
  gameId: number;
  score: number;
  date: IsoDate;
  previous: number;
  /** The year the previous best was first reached. */
  previousYear: number;
  earlierPlays: number;
  /** Scored plays from the last one at the previous best through the one that beat it. */
  playsToBreak: number;
}

export interface PersonalBests {
  /** Every play that beat the record standing at the time. */
  recordCount: number;
  gameCount: number;
  games: PersonalBest[];
}

interface RankedBest {
  best: PersonalBest;
  recordCount: number;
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
    .flatMap(([gameId, entries]): RankedBest[] => {
      const earlier = entries.filter((entry) => getYear(entry.date) < year);
      const inYear = entries.slice(earlier.length);
      if (earlier.length < MIN_EARLIER_PLAYS || inYear.length === 0) {
        return [];
      }

      const beats = dataset.games.get(gameId)!.highestWins
        ? (a: number, b: number) => a > b
        : (a: number, b: number) => a < b;
      // Plays are chronological, so a tie keeps the first date.
      const previousBest = earlier.reduce((top, entry) =>
        beats(entry.score, top.score) ? entry : top,
      );
      const records = inYear.filter(
        (entry, index) =>
          beats(entry.score, previousBest.score) &&
          inYear
            .slice(0, index)
            .every((earlierEntry) => beats(entry.score, earlierEntry.score)),
      );

      const best = records.at(-1);
      if (!best) {
        return [];
      }

      const lastAtPrevious = earlier.findLastIndex(
        (entry) => entry.score === previousBest.score,
      );
      const firstBeat = entries.indexOf(records[0]);
      return [
        {
          best: {
            gameId,
            score: best.score,
            date: best.date,
            previous: previousBest.score,
            previousYear: getYear(previousBest.date),
            earlierPlays: earlier.length,
            playsToBreak: firstBeat - lastAtPrevious,
          },
          recordCount: records.length,
        },
      ];
    })
    .toArray();
  if (bests.length === 0) {
    return null;
  }

  const ranked = bests
    .map(({ best }) => best)
    .toSorted(
      (a, b) =>
        b.earlierPlays - a.earlierPlays ||
        compareGames(dataset, a.gameId, b.gameId),
    );
  return {
    recordCount: bests.reduce((sum, { recordCount }) => sum + recordCount, 0),
    gameCount: bests.length,
    games: ranked.slice(0, LISTED_BESTS),
  };
};
