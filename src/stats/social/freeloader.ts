import { type Dataset, type Play, isOwner } from "@/data/model";
import { countBy, rankByValue } from "@/data/ranking";
import {
  findIntervalOn,
  getTrackingStart,
  mayStartEarlier,
} from "@/stats/collection/common";
import { getYearPlays } from "@/stats/context";
import type { GameCount, StatFn } from "@/stats/types";
import { getYear } from "@/utils/date";

const FREELOADER_MIN_SHARE = 0.3;
const TOP_GAMES_COUNT = 5;
const MIN_TOP_OWNER_PLAYS = 3;

interface BorrowedGame extends GameCount {
  /** The known owners, by plays of their copies. */
  ownerIds: number[];
}

interface GameOwner {
  playerId: number;
  plays: number;
}

export interface Freeloader {
  share: number;
  /** All games not owned, not only the listed ones. */
  gameCount: number;
  games: BorrowedGame[];
  /** Whose games were played most, if most plays have an owner entered. */
  topOwner?: GameOwner;
  isAwarded: boolean;
}

function ownedGamesIn(dataset: Dataset, year: number): boolean {
  return dataset.games
    .values()
    .some((game) =>
      game.collection.intervals.some(
        (interval) =>
          getYear(interval.start) <= year &&
          (interval.end === undefined || getYear(interval.end) >= year),
      ),
    );
}

/** The plays of games the subject didn't own on the play date, as far as that is known. */
function getBorrowedPlays(
  dataset: Dataset,
  plays: readonly Play[],
  year: number,
  subjectId: number,
): Play[] {
  const hasCollection = ownedGamesIn(dataset, year);
  const trackingStart = getTrackingStart(dataset);

  return plays.filter((play) => {
    const game = dataset.games.get(play.gameId)!;
    if (
      play.isOwnCopy ||
      play.gameOwnerId === subjectId ||
      findIntervalOn(game, play.date)
    ) {
      return false;
    }

    if (play.isOwnCopy === false || play.gameOwnerId !== undefined) {
      return true;
    }

    // Before tracking started, the game may already have been in the collection.
    const mayHaveOwned =
      trackingStart !== undefined &&
      play.date < trackingStart &&
      game.collection.intervals.some(mayStartEarlier);
    return hasCollection && !mayHaveOwned;
  });
}

/** The owners entered for the plays, most plays first; ties go to the latest play. */
function rankOwners(plays: readonly Play[]): GameOwner[] {
  return countBy(plays.toReversed().flatMap((play) => play.gameOwnerId ?? []))
    .entries()
    .map(([playerId, count]) => ({ playerId, plays: count }))
    .toArray()
    .toSorted((a, b) => b.plays - a.plays);
}

function getTopOwner(plays: readonly Play[]): GameOwner | undefined {
  const owners = rankOwners(plays);
  const knownPlays = owners.reduce((sum, owner) => sum + owner.plays, 0);
  // With fewer known plays, the owner's count would be far too low.
  return knownPlays > plays.length / 2 && owners[0].plays >= MIN_TOP_OWNER_PLAYS
    ? owners[0]
    : undefined;
}

/** Online plays are left out: those games are rarely owned. */
export const computeFreeloader: StatFn<Freeloader> = (
  dataset,
  year,
  subjectId,
) => {
  if (!isOwner(dataset, subjectId)) {
    return null;
  }

  const plays = getYearPlays(dataset, year, subjectId).filter(
    (play) => !play.isOnline,
  );
  const borrowed = getBorrowedPlays(dataset, plays, year, subjectId);
  if (borrowed.length === 0) {
    return null;
  }

  const playsByGame = countBy(borrowed.map((play) => play.gameId));
  const games = rankByValue(
    dataset,
    playsByGame.entries().map(([item, value]) => ({
      item,
      value,
    })),
    (gameId) => dataset.games.get(gameId)!.name,
  )
    .slice(0, TOP_GAMES_COUNT)
    .map(({ item, value }) => ({
      gameId: item,
      plays: value,
      ownerIds: rankOwners(borrowed.filter((play) => play.gameId === item)).map(
        (owner) => owner.playerId,
      ),
    }));
  const share = borrowed.length / plays.length;
  return {
    share,
    gameCount: playsByGame.size,
    games,
    topOwner: getTopOwner(borrowed),
    isAwarded: share >= FREELOADER_MIN_SHARE,
  };
};
