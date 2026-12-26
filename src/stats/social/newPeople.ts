import type { Play } from "@/data/model";
import { getSharedPlays, hasEarlierPlays } from "@/stats/context";
import type { StatFn } from "@/stats/types";
import { diffDays, getYear } from "@/utils/date";

export interface NewPeople {
  count: number;
  /** How many of them played with the subject again later in the year. */
  returned: number;
}

/**
 * Whether chronological plays span more than one meeting. Consecutive days
 * count as one, as a game night can end after midnight.
 */
export function hasReturned(plays: Play[]): boolean {
  return plays.some(
    (play, index) =>
      index > 0 && diffDays(plays[index - 1].date, play.date) > 1,
  );
}

/** How many co-players the subject first played with in the year, unless it is their first. */
export const computeNewPeople: StatFn<NewPeople> = (
  dataset,
  year,
  subjectId,
) => {
  if (!hasEarlierPlays(dataset, year, subjectId)) {
    return null;
  }

  const newPeople = getSharedPlays(dataset, subjectId)
    .values()
    .filter((plays) => getYear(plays[0].date) === year)
    .map((plays) => plays.filter((play) => getYear(play.date) === year))
    .toArray();
  return {
    count: newPeople.length,
    returned: newPeople.filter(hasReturned).length,
  };
};
