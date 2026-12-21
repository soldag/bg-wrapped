import { getYearPlays } from "@/stats/context";
import type { StatFn } from "@/stats/types";

const DUELIST_MIN_SHARE = 0.5;

/** True when more than half of the year's plays had two players. */
export const computeDuelist: StatFn<true> = (dataset, year, subjectId) => {
  const plays = getYearPlays(dataset, year, subjectId);
  const duels = plays.filter((play) => play.players.length === 2).length;
  return duels > plays.length * DUELIST_MIN_SHARE ? true : null;
};
