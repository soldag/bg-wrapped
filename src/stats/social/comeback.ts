import { comparePlayers } from "@/data/ranking";
import { getSharedPlays } from "@/stats/context";
import type { StatFn } from "@/stats/types";
import { type IsoDate, diffDays, getYear } from "@/utils/date";

const MIN_GAP_DAYS = 365;

export interface Comeback {
  playerId: number;
  gapDays: number;
  previousDate: IsoDate;
  reunionDate: IsoDate;
  reunionGameId: number;
}

/** The co-player the subject met again after the longest break. */
export const computeComeback: StatFn<Comeback> = (dataset, year, subjectId) => {
  const [best] = getSharedPlays(dataset, subjectId)
    .entries()
    .flatMap(([playerId, plays]) => {
      const index = plays.findIndex((play) => getYear(play.date) === year);
      if (index <= 0) {
        return [];
      }

      const [previous, reunion] = [plays[index - 1], plays[index]];
      const gapDays = diffDays(previous.date, reunion.date);
      return gapDays > MIN_GAP_DAYS
        ? [
            {
              playerId,
              gapDays,
              previousDate: previous.date,
              reunionDate: reunion.date,
              reunionGameId: reunion.gameId,
            },
          ]
        : [];
    })
    .toArray()
    .toSorted(
      (a, b) =>
        b.gapDays - a.gapDays ||
        comparePlayers(dataset, a.playerId, b.playerId),
    );
  return best ?? null;
};
