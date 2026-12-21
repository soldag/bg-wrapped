import { getYearPlays, tracksDuration } from "@/stats/context";
import type { StatFn } from "@/stats/types";
import type { IsoDate } from "@/utils/date";

export interface Marathon {
  gameId: number;
  date: IsoDate;
  minutes: number;
}

/** The year's longest single play. */
export const computeMarathon: StatFn<Marathon> = (dataset, year, subjectId) => {
  if (!tracksDuration(dataset, year, subjectId)) {
    return null;
  }

  const plays = getYearPlays(dataset, year, subjectId).filter(
    (play) => play.durationMin > 0,
  );
  if (plays.length === 0) {
    return null;
  }

  const longest = plays.reduce((best, play) =>
    play.durationMin > best.durationMin ? play : best,
  );
  return {
    gameId: longest.gameId,
    date: longest.date,
    minutes: longest.durationMin,
  };
};
