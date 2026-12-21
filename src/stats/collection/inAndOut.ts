import { isOwnedOn } from "@/data/collection";
import { type Dataset, type Game, isOwner } from "@/data/model";
import { getAcquisitionsIn, getDeparturesIn } from "@/stats/collection/common";
import type { StatFn } from "@/stats/types";
import { type IsoDate, diffDays, getYearEnd } from "@/utils/date";

export interface GameFlow {
  total: number;
  gameIds: number[];
}

interface CollectionSize {
  start: number;
  end: number;
}

interface DatedGame {
  game: Game;
  date: IsoDate;
}

export interface InAndOut {
  acquired: GameFlow;
  departed: GameFlow;
  net: number;
  collection: CollectionSize;
}

/** Each game once, at its first date: one bought back in the same year shows once. */
function toFlow(entries: DatedGame[]): GameFlow {
  const gameIds = new Set(
    entries
      .filter(({ game }) => !game.isExpansion)
      .toSorted((a, b) => diffDays(b.date, a.date))
      .map(({ game }) => game.id),
  );
  return { total: gameIds.size, gameIds: [...gameIds] };
}

function countOwnedBaseGamesOn(dataset: Dataset, date: IsoDate): number {
  return dataset.games
    .values()
    .filter((game) => !game.isExpansion && isOwnedOn(game.collection, date))
    .toArray().length;
}

/** Owner only: base games acquired and departed in the year, and the collection size. */
export const computeInAndOut: StatFn<InAndOut> = (dataset, year, subjectId) => {
  if (!isOwner(dataset, subjectId)) {
    return null;
  }

  const acquired = toFlow(getAcquisitionsIn(dataset, year));
  const departed = toFlow(getDeparturesIn(dataset, year));
  if (acquired.total === 0 && departed.total === 0) {
    return null;
  }

  // Counted, not summed from the flows: those list a game bought back only once.
  const start = countOwnedBaseGamesOn(dataset, getYearEnd(year - 1));
  const end = countOwnedBaseGamesOn(dataset, getYearEnd(year));
  return {
    acquired,
    departed,
    net: end - start,
    collection: { start, end },
  };
};
