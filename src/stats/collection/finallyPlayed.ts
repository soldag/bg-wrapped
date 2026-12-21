import { isOwner, wasPreviouslyPlayed } from "@/data/model";
import { compareGames } from "@/data/ranking";
import { findIntervalOn, mayStartEarlier } from "@/stats/collection/common";
import { getFirstPlayDate, getYearPlays } from "@/stats/context";
import type { StatFn } from "@/stats/types";
import { type IsoDate, diffDays, getYear } from "@/utils/date";

const MIN_DAYS_AFTER_ACQUISITION = 180;

export interface FinallyPlayedGame {
  gameId: number;
  acquired: IsoDate;
  firstPlay: IsoDate;
  days: number;
  isMinimum: boolean;
}

export interface FinallyPlayed {
  featured: FinallyPlayedGame;
}

/** Owner only: the owned game that waited longest, half a year or more, for its first play. */
export const computeFinallyPlayed: StatFn<FinallyPlayed> = (
  dataset,
  year,
  subjectId,
) => {
  if (!isOwner(dataset, subjectId)) {
    return null;
  }

  const gameIds = new Set(
    getYearPlays(dataset, year, subjectId).map((play) => play.gameId),
  );
  const games = gameIds
    .values()
    .flatMap((gameId): FinallyPlayedGame[] => {
      const game = dataset.games.get(gameId)!;
      if (game.isExpansion || wasPreviouslyPlayed(dataset, game, subjectId)) {
        return [];
      }

      const firstPlay = getFirstPlayDate(dataset, subjectId, gameId);
      if (!firstPlay || getYear(firstPlay) !== year) {
        return [];
      }

      const interval = findIntervalOn(game, firstPlay);
      if (!interval) {
        return []; // Not owned at the first play.
      }

      const days = diffDays(interval.start, firstPlay);
      return days >= MIN_DAYS_AFTER_ACQUISITION
        ? [
            {
              gameId,
              acquired: interval.start,
              firstPlay,
              days,
              isMinimum: mayStartEarlier(interval),
            },
          ]
        : [];
    })
    .toArray();
  if (games.length === 0) {
    return null;
  }

  const [featured] = games.toSorted(
    (a, b) => b.days - a.days || compareGames(dataset, a.gameId, b.gameId),
  );
  return { featured };
};
