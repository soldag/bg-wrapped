import { isOwner } from "@/data/model";
import { compareGames } from "@/data/ranking";
import {
  getAcquisitionsIn,
  getOwnedAtPeriodEnd,
} from "@/stats/collection/common";
import { getPeriodEnd, hasPlayedBy } from "@/stats/context";
import type { StatFn } from "@/stats/types";

export interface ShelfOfShame {
  gameIds: number[];
}

/** Owner only: base games acquired in the year that are still owned and unplayed. */
export const computeShelfOfShame: StatFn<ShelfOfShame> = (
  dataset,
  year,
  subjectId,
) => {
  if (!isOwner(dataset, subjectId)) {
    return null;
  }

  const end = getPeriodEnd(dataset, year);
  const ownedIds = new Set(
    getOwnedAtPeriodEnd(dataset, year).map((game) => game.id),
  );
  const acquisitions = getAcquisitionsIn(dataset, year)
    .filter(({ game }) => !game.isExpansion && ownedIds.has(game.id))
    .toSorted((a, b) => compareGames(dataset, a.game.id, b.game.id));

  const unplayed = acquisitions.filter(
    ({ game }) => !hasPlayedBy(dataset, subjectId, game, end),
  );

  if (unplayed.length === 0) {
    return null;
  }

  return {
    gameIds: [...new Set(unplayed.map(({ game }) => game.id))],
  };
};
