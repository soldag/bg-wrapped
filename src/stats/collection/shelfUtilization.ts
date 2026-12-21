import { isOwner } from "@/data/model";
import { getOwnedAtPeriodEnd } from "@/stats/collection/common";
import { getPlayDates } from "@/stats/context";
import type { StatFn } from "@/stats/types";
import { getYear } from "@/utils/date";

export interface ShelfUtilization {
  owned: number;
  played: number;
  share: number;
}

/** Owner only: the share of owned base games played in the year. */
export const computeShelfUtilization: StatFn<ShelfUtilization> = (
  dataset,
  year,
  subjectId,
) => {
  if (!isOwner(dataset, subjectId)) {
    return null;
  }

  const owned = getOwnedAtPeriodEnd(dataset, year).filter(
    (game) => !game.isExpansion,
  );
  if (owned.length === 0) {
    return null;
  }

  const dates = getPlayDates(dataset, subjectId);
  const played = owned.filter((game) =>
    (dates.get(game.id) ?? []).some((date) => getYear(date) === year),
  ).length;
  return { owned: owned.length, played, share: played / owned.length };
};
