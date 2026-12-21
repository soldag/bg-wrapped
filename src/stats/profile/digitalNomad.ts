import { getYearPlays } from "@/stats/context";
import type { StatFn } from "@/stats/types";

const DIGITAL_NOMAD_MIN_SHARE = 0.2;

/** True when at least a fifth of the year's plays were online. */
export const computeDigitalNomad: StatFn<true> = (dataset, year, subjectId) => {
  const plays = getYearPlays(dataset, year, subjectId);
  const online = plays.filter((play) => play.isOnline).length;
  return plays.length > 0 && online >= plays.length * DIGITAL_NOMAD_MIN_SHARE
    ? true
    : null;
};
