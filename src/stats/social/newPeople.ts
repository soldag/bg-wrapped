import { getSharedPlays } from "@/stats/context";
import type { StatFn } from "@/stats/types";
import { getYear } from "@/utils/date";

export interface NewPeople {
  count: number;
}

/** How many co-players the subject first played with in the year. */
export const computeNewPeople: StatFn<NewPeople> = (
  dataset,
  year,
  subjectId,
) => {
  const count = getSharedPlays(dataset, subjectId)
    .values()
    .filter((plays) => getYear(plays[0].date) === year)
    .toArray().length;
  return { count };
};
