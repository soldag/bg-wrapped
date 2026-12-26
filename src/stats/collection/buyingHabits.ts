import { CollectionFlag, findLastFlagSetBefore } from "@/data/collection";
import { type Dataset, isOwner } from "@/data/model";
import { PlayKind } from "@/data/playKind";
import { compareGames } from "@/data/ranking";
import { getAcquisitionsIn } from "@/stats/collection/common";
import {
  Outcome,
  getFirstPlayDate,
  getOutcome,
  getSubjectPlays,
} from "@/stats/context";
import type { StatFn } from "@/stats/types";
import { type IsoDate, diffDays, getYearEnd } from "@/utils/date";

const MIN_WISHLIST_DAYS = 180;

export interface Wait {
  gameId: number;
  days: number;
  from: IsoDate;
  to: IsoDate;
}

export interface PatienceAward {
  longest: Wait;
  /** Up to the export, not only in the year. */
  playsSince: number;
  wasPlayedBefore: boolean;
}

/** Owner only: the longest wait, half a year or more, from wishlist or release to purchase. */
export const computePatienceAward: StatFn<PatienceAward> = (
  dataset,
  year,
  subjectId,
) => {
  if (!isOwner(dataset, subjectId)) {
    return null;
  }

  const waits: Wait[] = getBaseGameAcquisitionsIn(dataset, year).flatMap(
    ({ game, date }) => {
      const wishlisted = findLastFlagSetBefore(
        game.collection,
        CollectionFlag.Wishlist,
        date,
      );
      if (!wishlisted) {
        return [];
      }

      // Waiting for the release is no patience; only the release year is known, so assume its end.
      const released = game.releaseYear && getYearEnd(game.releaseYear);
      const from = released && released > wishlisted ? released : wishlisted;
      const days = diffDays(from, date);
      return days >= MIN_WISHLIST_DAYS
        ? [{ gameId: game.id, days, from, to: date }]
        : [];
    },
  );
  if (waits.length === 0) {
    return null;
  }

  const [longest] = waits.toSorted(
    (a, b) => b.days - a.days || compareGames(dataset, a.gameId, b.gameId),
  );

  // Plays on the day of the purchase count as after it.
  const plays = getSubjectPlays(dataset, subjectId).filter((play) =>
    [play.gameId, ...play.expansionIds].includes(longest.gameId),
  );
  const playsSince = plays.filter((play) => play.date >= longest.to).length;
  return {
    longest,
    playsSince,
    wasPlayedBefore: plays.length > playsSince,
  };
};

function getBaseGameAcquisitionsIn(dataset: Dataset, year: number) {
  return getAcquisitionsIn(dataset, year).filter(
    ({ game }) => !game.isExpansion,
  );
}

function sortWaits(dataset: Dataset, waits: Wait[]): Wait[] {
  return waits.toSorted(
    (a, b) => a.days - b.days || compareGames(dataset, a.gameId, b.gameId),
  );
}

export interface TryBeforeYouBuy {
  count: number;
  acquisitions: number;
  games: Wait[];
  testPlays: number;
  competitiveTestPlays: number;
  testWins: number;
}

/** Owner only: games played before they were first bought, and those test plays. */
export const computeTryBeforeYouBuy: StatFn<TryBeforeYouBuy> = (
  dataset,
  year,
  subjectId,
) => {
  if (!isOwner(dataset, subjectId)) {
    return null;
  }

  const acquisitions = getBaseGameAcquisitionsIn(dataset, year);
  const games: Wait[] = acquisitions.flatMap(({ game, date, interval }) => {
    // A re-acquisition of a game owned before is not "trying before buying".
    const isFirstAcquisition = game.collection.intervals[0] === interval;
    const firstPlay = getFirstPlayDate(dataset, subjectId, game.id);
    return isFirstAcquisition && firstPlay && firstPlay < date
      ? [
          {
            gameId: game.id,
            days: diffDays(firstPlay, date),
            from: firstPlay,
            to: date,
          },
        ]
      : [];
  });
  if (games.length === 0) {
    return null;
  }

  const boughtOn = new Map(games.map((wait) => [wait.gameId, wait.to]));
  const testPlays = getSubjectPlays(dataset, subjectId).filter((play) =>
    [play.gameId, ...play.expansionIds].some((gameId) => {
      const date = boughtOn.get(gameId);
      return date !== undefined && play.date < date;
    }),
  );
  const competitive = testPlays.filter(
    (play) => play.kind === PlayKind.Competitive,
  );
  return {
    count: games.length,
    acquisitions: acquisitions.length,
    games: sortWaits(dataset, games),
    testPlays: testPlays.length,
    competitiveTestPlays: competitive.length,
    testWins: competitive.filter(
      (play) => getOutcome(play, subjectId) === Outcome.Win,
    ).length,
  };
};
