import type { Dataset } from "@/data/model";

/**
 * A pure stat of dataset, year and subject; `null` means not enough data.
 * A pure badge is `StatFn<true>`: `true` when awarded, `null` otherwise.
 */
export type StatFn<T> = (
  dataset: Dataset,
  year: number,
  subjectId: number,
) => T | null;

export interface GameCount {
  gameId: number;
  plays: number;
}

export interface GameTime {
  gameId: number;
  minutes: number;
  plays: number;
}
