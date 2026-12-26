import { coversYear } from "@/stats/collection/common";
import { computeInAndOut } from "@/stats/collection/inAndOut";
import type { StatFn } from "@/stats/types";

const MAX_NEW_GAMES = 3;
const MIN_SHELF_GAMES = 50;

/** True when a large collection hardly got any new games. */
export const computePennyPincher: StatFn<true> = (dataset, year, subjectId) => {
  // Without any change there are no stats: the collection may just not be maintained.
  const changes = computeInAndOut(dataset, year, subjectId);
  return changes &&
    changes.acquired.total <= MAX_NEW_GAMES &&
    changes.collection.start >= MIN_SHELF_GAMES &&
    coversYear(dataset, year)
    ? true
    : null;
};
