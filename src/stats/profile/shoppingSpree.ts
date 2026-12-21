import { computeInAndOut } from "@/stats/collection/inAndOut";
import type { StatFn } from "@/stats/types";

const MIN_GROWTH = 0.15;

/** An empty start usually means collection tracking began, so there's no spree to measure. */
export const computeShoppingSpree: StatFn<true> = (
  dataset,
  year,
  subjectId,
) => {
  const changes = computeInAndOut(dataset, year, subjectId);
  if (!changes || changes.collection.start === 0) {
    return null;
  }

  return changes.net / changes.collection.start >= MIN_GROWTH ? true : null;
};
