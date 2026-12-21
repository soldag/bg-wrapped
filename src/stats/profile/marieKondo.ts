import { computeInAndOut } from "@/stats/collection/inAndOut";
import type { StatFn } from "@/stats/types";

/** True when more games left the collection than came in. */
export const computeMarieKondo: StatFn<true> = (dataset, year, subjectId) => {
  const changes = computeInAndOut(dataset, year, subjectId);
  return changes && changes.departed.total > changes.acquired.total
    ? true
    : null;
};
