import { comparePlayers, countBy } from "@/data/ranking";
import { getCoPlayerIds, getSharedPlays, getYearPlays } from "@/stats/context";
import type { StatFn } from "@/stats/types";
import { type IsoDate, getYear } from "@/utils/date";

const MIN_PLAYS = 10;

export interface NewAcquaintance {
  playerId: number;
  plays: number;
  firstDate: IsoDate;
}

/** The co-player met this year whom the subject played with most. */
export const computeNewAcquaintance: StatFn<NewAcquaintance> = (
  dataset,
  year,
  subjectId,
) => {
  const firstDates = new Map(
    getSharedPlays(dataset, subjectId)
      .entries()
      .filter(([, shared]) => getYear(shared[0].date) === year)
      .map(([playerId, shared]) => [playerId, shared[0].date]),
  );
  const plays = countBy(
    getYearPlays(dataset, year, subjectId).flatMap((play) =>
      getCoPlayerIds(dataset, play, subjectId).filter((id) =>
        firstDates.has(id),
      ),
    ),
  );
  const [best] = [...plays].toSorted(
    ([playerA, playsA], [playerB, playsB]) =>
      playsB - playsA || comparePlayers(dataset, playerA, playerB),
  );
  if (!best) {
    return null;
  }

  const [playerId, sharedPlayCount] = best;
  return sharedPlayCount > MIN_PLAYS
    ? { playerId, plays: sharedPlayCount, firstDate: firstDates.get(playerId)! }
    : null;
};
