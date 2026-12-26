import { compareGames } from "@/data/ranking";
import { getSubjectPlays } from "@/stats/context";
import type { StatFn } from "@/stats/types";
import { type IsoDate, diffDays, getYear } from "@/utils/date";

/** Two years; a shorter break is nothing unusual. */
const MIN_GAP_DAYS = 730;

export interface Revival {
  gameId: number;
  gapDays: number;
  lastBefore: IsoDate;
  revived: IsoDate;
  otherGames: number;
}

/** The game played again after the longest break of two or more years, and how many games came in between. */
export const computeRevival: StatFn<Revival> = (dataset, year, subjectId) => {
  const plays = getSubjectPlays(dataset, subjectId);
  // Plays are chronological, so later dates overwrite earlier ones.
  const lastBefore = new Map(
    plays
      .filter((play) => getYear(play.date) < year)
      .map((play) => [play.gameId, play.date]),
  );
  const yearPlaysByGame = Map.groupBy(
    plays.filter((play) => getYear(play.date) === year),
    (play) => play.gameId,
  );
  const [best] = yearPlaysByGame
    .entries()
    .flatMap(([gameId, [{ date: revived }]]) => {
      const last = lastBefore.get(gameId);
      return last
        ? [
            {
              gameId,
              gapDays: diffDays(last, revived),
              lastBefore: last,
              revived,
            },
          ]
        : [];
    })
    .toArray()
    .toSorted(
      (a, b) =>
        b.gapDays - a.gapDays || compareGames(dataset, a.gameId, b.gameId),
    );
  if (!best || best.gapDays < MIN_GAP_DAYS) {
    return null;
  }

  const { gameId, lastBefore: from, revived: to } = best;
  const others = new Set(
    plays
      .filter(
        (play) => play.date > from && play.date < to && play.gameId !== gameId,
      )
      .map((play) => play.gameId),
  );
  return { ...best, otherGames: others.size };
};
