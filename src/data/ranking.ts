import type { Dataset } from "@/data/model";

export interface Ranked<T> {
  item: T;
  value: number;
}

/** Sorts the entries by value, highest first; ties go by name. */
export function rankByValue<T>(
  dataset: Dataset,
  entries: Iterable<Ranked<T>>,
  getName: (item: T) => string,
): Ranked<T>[] {
  return [...entries].toSorted(
    (a, b) =>
      b.value - a.value ||
      dataset.compareNames(getName(a.item), getName(b.item)),
  );
}

/** How often each key occurs. */
export function countBy<K>(keys: Iterable<K>): Map<K, number> {
  const counts = new Map<K, number>();
  for (const key of keys) {
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }

  return counts;
}

/** The sum of the values per key. */
export function sumBy<K>(entries: Iterable<[K, number]>): Map<K, number> {
  const sums = new Map<K, number>();
  for (const [key, value] of entries) {
    sums.set(key, (sums.get(key) ?? 0) + value);
  }

  return sums;
}

/** The median of the values, or undefined without values. */
export function getMedian(values: readonly number[]): number | undefined {
  if (values.length === 0) {
    return undefined;
  }

  const sorted = values.toSorted((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0
    ? (sorted[middle - 1] + sorted[middle]) / 2
    : sorted[middle];
}

/** Compares two games by name, for sorting. */
export function compareGames(dataset: Dataset, a: number, b: number): number {
  return dataset.compareNames(
    dataset.games.get(a)!.name,
    dataset.games.get(b)!.name,
  );
}

/** Compares two players by name, for sorting. */
export function comparePlayers(dataset: Dataset, a: number, b: number): number {
  return dataset.compareNames(
    dataset.players.get(a)!.name,
    dataset.players.get(b)!.name,
  );
}
