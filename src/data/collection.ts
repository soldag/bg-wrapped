import { type IsoDate, diffDays, parseCompactDate } from "@/utils/date";

/**
 * Status bit flags of BGStats `CollectionHistory` codes (`code % 1000`); the
 * thousands are the wishlist priority. Mirrors the export format in full.
 */
export enum CollectionFlag {
  Owned = 1,
  Wishlist = 2,
  WantToPlay = 4,
  WantToBuy = 8,
  Preordered = 16,
  WantInTrade = 32,
  ForTrade = 64,
  PreviouslyOwned = 128,
}

const FLAG_MODULO = 1000;
/** A departure undone within this many days (e.g. a failed sale) doesn't count. */
const MAX_UNDONE_DEPARTURE_DAYS = 7;
/** An ownership this short that ended without any status was entered by mistake. */
const MAX_MISTAKEN_OWNERSHIP_DAYS = 7;
const TRACKED_FLAGS = [
  CollectionFlag.Owned,
  CollectionFlag.Wishlist,
  CollectionFlag.Preordered,
] as const;

export interface CollectionEntry {
  date: IsoDate;
  flags: number;
}

export interface CollectionTransition {
  date: IsoDate;
  flag: CollectionFlag;
  isSet: boolean;
}

export enum AcquisitionSource {
  AcquisitionDate = "acquisitionDate",
  History = "history",
  /** The first collection-history entry: may be when tracking started. */
  FirstHistoryEntry = "firstHistoryEntry",
}

export interface OwnershipInterval {
  start: IsoDate;
  end?: IsoDate;
  source: AcquisitionSource;
}

export interface CollectionTimeline {
  transitions: CollectionTransition[];
  intervals: OwnershipInterval[];
}

/** Whether the flag is set in BG Stats' collection flags. */
export function hasFlag(flags: number, flag: CollectionFlag): boolean {
  return (flags & flag) !== 0;
}

/** The collection history entries in date order; invalid dates are dropped. */
export function decodeHistory(
  history: Record<string, number> | undefined,
): CollectionEntry[] {
  if (!history) {
    return [];
  }

  return Object.entries(history)
    .flatMap(([compact, code]): CollectionEntry[] => {
      const date = parseCompactDate(compact);
      return date ? [{ date, flags: code % FLAG_MODULO }] : [];
    })
    .toSorted((a, b) => diffDays(b.date, a.date));
}

/** `AcquisitionDate` overrides the start of the latest ownership interval. */
export function buildTimeline(
  history: Record<string, number> | undefined,
  acquisitionDate: IsoDate | undefined,
  isOwnedNow: boolean,
): CollectionTimeline {
  const entries = decodeHistory(history);
  const lastEntry = entries.at(-1);
  if (lastEntry && isOwnedNow) {
    // BG Stats sometimes adds an owned game without the flag, e.g. as code 0.
    lastEntry.flags |= CollectionFlag.Owned;
  }

  const transitions: CollectionTransition[] = [];
  const intervals: OwnershipInterval[] = [];

  let previousFlags = 0;
  entries.forEach((entry, index) => {
    for (const flag of TRACKED_FLAGS) {
      const wasSet = hasFlag(previousFlags, flag);
      const isSetNow = hasFlag(entry.flags, flag);
      if (wasSet !== isSetNow) {
        transitions.push({ date: entry.date, flag, isSet: isSetNow });
      }

      if (flag !== CollectionFlag.Owned) {
        continue;
      }

      if (!wasSet && isSetNow) {
        intervals.push({
          start: entry.date,
          source:
            index === 0
              ? AcquisitionSource.FirstHistoryEntry
              : AcquisitionSource.History,
        });
      } else if (wasSet && !isSetNow) {
        intervals[intervals.length - 1].end = entry.date;
      }

      const [previous, latest] = intervals.slice(-2);
      if (
        latest?.start === entry.date &&
        previous?.end !== undefined &&
        diffDays(previous.end, entry.date) <= MAX_UNDONE_DEPARTURE_DAYS
      ) {
        delete previous.end;
        intervals.pop();
      }
    }

    previousFlags = entry.flags;
  });

  if (acquisitionDate) {
    const latest = intervals[intervals.length - 1];
    const previous = intervals[intervals.length - 2];
    const first = intervals[0];
    // An AcquisitionDate before the previous departure is the original purchase.
    const isStale =
      previous?.end !== undefined && acquisitionDate < previous.end;
    if (latest && !isStale) {
      latest.start = acquisitionDate;
      latest.source = AcquisitionSource.AcquisitionDate;
    } else if (latest && isStale) {
      if (acquisitionDate < first.start) {
        first.start = acquisitionDate;
        first.source = AcquisitionSource.AcquisitionDate;
      }
    } else if (isOwnedNow) {
      intervals.push({
        start: acquisitionDate,
        source: AcquisitionSource.AcquisitionDate,
      });
    }
  }

  // Real departures usually get a status, such as previously owned.
  const isMistake = ({ start, end }: OwnershipInterval) =>
    end !== undefined &&
    diffDays(start, end) <= MAX_MISTAKEN_OWNERSHIP_DAYS &&
    entries.some((entry) => entry.date === end && entry.flags === 0);

  return {
    transitions,
    intervals: intervals.filter((interval) => !isMistake(interval)),
  };
}

/** Whether the game was owned on the date; the departure day no longer counts. */
export function isOwnedOn(
  timeline: CollectionTimeline,
  date: IsoDate,
): boolean {
  return timeline.intervals.some(
    (interval) =>
      interval.start <= date &&
      (interval.end === undefined || date < interval.end),
  );
}

/** The last date before `before` on which the flag was set. */
export function findLastFlagSetBefore(
  timeline: CollectionTimeline,
  flag: CollectionFlag,
  before: IsoDate,
): IsoDate | undefined {
  return timeline.transitions.findLast(
    (transition) =>
      transition.flag === flag && transition.isSet && transition.date < before,
  )?.date;
}
