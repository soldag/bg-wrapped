import { getSubjectPlays, getYearPlays } from "@/stats/context";
import type { StatFn } from "@/stats/types";
import { type IsoDate, getYear } from "@/utils/date";

const EARLY_MILESTONES = [100, 250];
/** From the first step on, every multiple is a milestone. */
const MILESTONE_STEP = 500;

export interface PlayMilestone {
  plays: number;
  /** Game and date of the play that reached the milestone. */
  gameId: number;
  date: IsoDate;
}

/** The highest round number of logged plays the subject reached in the year. */
export const computePlayMilestone: StatFn<PlayMilestone> = (
  dataset,
  year,
  subjectId,
) => {
  const plays = getSubjectPlays(dataset, subjectId);
  const before = plays.filter((play) => getYear(play.date) < year).length;
  const after = before + getYearPlays(dataset, year, subjectId).length;
  const milestone =
    after >= MILESTONE_STEP
      ? Math.floor(after / MILESTONE_STEP) * MILESTONE_STEP
      : EARLY_MILESTONES.findLast((count) => count <= after);
  if (milestone === undefined || milestone <= before) {
    return null;
  }

  const { gameId, date } = plays[milestone - 1];
  return { plays: milestone, gameId, date };
};
