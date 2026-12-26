import { isOwner } from "@/data/model";
import { compareGames } from "@/data/ranking";
import {
  getAcquisitionsIn,
  getOwnedAtPeriodEnd,
} from "@/stats/collection/common";
import { getPeriodEnd, hasPlayedBy } from "@/stats/context";
import type { StatFn } from "@/stats/types";
import { diffDays, getYearEnd } from "@/utils/date";

interface UnplayedGame {
  gameId: number;
  /** Days from the acquisition to the end of the reviewed period. */
  days: number;
}

export interface ShelfOfShame {
  /** Still owned and unplayed, longest wait first. */
  games: UnplayedGame[];
  /** All base games acquired in the year, including those that left again. */
  acquiredCount: number;
  playedCount: number;
  /** Whether the export was made before the year ended. */
  isPartial: boolean;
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
  // A game acquired twice in the year counts once, from the latest acquisition.
  const acquisitions = new Map(
    getAcquisitionsIn(dataset, year)
      .filter(({ game }) => !game.isExpansion)
      .map(({ game, date }) => [game, date]),
  );

  const unplayed = [...acquisitions].filter(
    ([game]) => !hasPlayedBy(dataset, subjectId, game, end),
  );
  const games = unplayed
    .filter(([game]) => ownedIds.has(game.id))
    .map(([game, date]) => ({ gameId: game.id, days: diffDays(date, end) }))
    .toSorted(
      (a, b) => b.days - a.days || compareGames(dataset, a.gameId, b.gameId),
    );
  if (games.length === 0) {
    return null;
  }

  return {
    games,
    acquiredCount: acquisitions.size,
    playedCount: acquisitions.size - unplayed.length,
    isPartial: end !== getYearEnd(year),
  };
};
