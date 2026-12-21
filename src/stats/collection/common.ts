/** All collection stats are owner-only. */
import {
  AcquisitionSource,
  type OwnershipInterval,
  isOwnedOn,
} from "@/data/collection";
import type { Dataset, Game } from "@/data/model";
import { countBy } from "@/data/ranking";
import { getPeriodEnd } from "@/stats/context";
import { type IsoDate, getYear } from "@/utils/date";

export interface Acquisition {
  game: Game;
  date: IsoDate;
  interval: OwnershipInterval;
}

export interface Departure {
  game: Game;
  date: IsoDate;
  acquired: IsoDate;
  interval: OwnershipInterval;
}

/** The real acquisition may predate the interval's start, e.g. when tracking began. */
export function mayStartEarlier(interval: OwnershipInterval): boolean {
  return interval.source === AcquisitionSource.FirstHistoryEntry;
}

/** Games whose ownership started in the year, one entry per ownership interval. */
export function getAcquisitionsIn(
  dataset: Dataset,
  year: number,
): Acquisition[] {
  return dataset.games
    .values()
    .flatMap((game) =>
      game.collection.intervals
        .filter((interval) => getYear(interval.start) === year)
        .map((interval) => ({ game, date: interval.start, interval })),
    )
    .toArray();
}

/** Games whose ownership ended in the year. */
export function getDeparturesIn(dataset: Dataset, year: number): Departure[] {
  return dataset.games
    .values()
    .flatMap((game) =>
      game.collection.intervals.flatMap((interval) =>
        interval.end && getYear(interval.end) === year
          ? [{ game, date: interval.end, acquired: interval.start, interval }]
          : [],
      ),
    )
    .toArray();
}

/** Games owned at the end of the reviewed period. */
export function getOwnedAtPeriodEnd(dataset: Dataset, year: number): Game[] {
  const end = getPeriodEnd(dataset, year);
  return dataset.games
    .values()
    .filter((game) => isOwnedOn(game.collection, end))
    .toArray();
}

/** The departure day counts as owned: games are often played once more before they go. */
export function findIntervalOn(
  game: Game,
  date: IsoDate,
): OwnershipInterval | undefined {
  return game.collection.intervals.find(
    (interval) =>
      interval.start <= date &&
      (interval.end === undefined || date <= interval.end),
  );
}

/** The currency most copies are priced in; ties go alphabetically. */
export function getPrimaryCurrency(dataset: Dataset): string | undefined {
  const counts = countBy(
    dataset.games
      .values()
      .flatMap((game) =>
        game.copies.flatMap((copy) => copy.price?.currency ?? []),
      ),
  );
  return [...counts]
    .toSorted(
      ([codeA, copiesA], [codeB, copiesB]) =>
        copiesB - copiesA || (codeA < codeB ? -1 : 1),
    )
    .map(([code]) => code)
    .at(0);
}
