import { comparePlayers } from "@/data/ranking";
import { getSharedPlays, hasEarlierPlays } from "@/stats/context";
import { hasReturned } from "@/stats/social/newPeople";
import type { StatFn } from "@/stats/types";
import { type IsoDate, getYear } from "@/utils/date";

const MIN_PLAYS = 10;

export interface NewAcquaintance {
  playerId: number;
  plays: number;
  firstDate: IsoDate;
}

/** The co-player met this year whom the subject played with most and again later, unless it is their first year. */
export const computeNewAcquaintance: StatFn<NewAcquaintance> = (
  dataset,
  year,
  subjectId,
) => {
  if (!hasEarlierPlays(dataset, year, subjectId)) {
    return null;
  }

  const [best] = getSharedPlays(dataset, subjectId)
    .entries()
    .filter(([, plays]) => getYear(plays[0].date) === year)
    .map(([playerId, plays]) => ({
      playerId,
      plays: plays.filter((play) => getYear(play.date) === year),
    }))
    .filter(({ plays }) => plays.length > MIN_PLAYS && hasReturned(plays))
    .toArray()
    .toSorted(
      (a, b) =>
        b.plays.length - a.plays.length ||
        comparePlayers(dataset, a.playerId, b.playerId),
    );
  return best
    ? {
        playerId: best.playerId,
        plays: best.plays.length,
        firstDate: best.plays[0].date,
      }
    : null;
};
