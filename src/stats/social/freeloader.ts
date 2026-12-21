import { isOwner } from "@/data/model";
import { countBy, rankByValue } from "@/data/ranking";
import { findIntervalOn } from "@/stats/collection/common";
import { getYearPlays } from "@/stats/context";
import type { GameCount, StatFn } from "@/stats/types";

const FREELOADER_MIN_SHARE = 0.3;
const TOP_GAMES_COUNT = 5;

export interface Freeloader {
  share: number;
  games: GameCount[];
  isAwarded: boolean;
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
  const notOwned = plays.filter(
    (play) => !findIntervalOn(dataset.games.get(play.gameId)!, play.date),
  );
  if (notOwned.length === 0) {
    return null;
  }

  const games = rankByValue(
    dataset,
    countBy(notOwned.map((play) => play.gameId))
      .entries()
      .map(([item, value]) => ({
        item,
        value,
      })),
    (gameId) => dataset.games.get(gameId)!.name,
  )
    .slice(0, TOP_GAMES_COUNT)
    .map(({ item, value }) => ({ gameId: item, plays: value }));
  const share = notOwned.length / plays.length;
  return {
    share,
    games,
    isAwarded: share >= FREELOADER_MIN_SHARE,
  };
};
