import { coversYear } from "@/stats/collection/common";
import { computeInAndOut } from "@/stats/collection/inAndOut";
import type { StatFn } from "@/stats/types";

const MIN_SHELF_GAMES = 50;

/** True when nothing left a large collection. */
export const computeClingy: StatFn<true> = (dataset, year, subjectId) => {
  // Without any change there are no stats: the collection may just not be maintained.
  const changes = computeInAndOut(dataset, year, subjectId);
  return changes &&
    changes.collection.start >= MIN_SHELF_GAMES &&
    changes.departed.total === 0 &&
    coversYear(dataset, year)
    ? true
    : null;
};
