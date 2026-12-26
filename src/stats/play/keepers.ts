import { rankByValue } from "@/data/ranking";
import { getNewGames, getYearPlays } from "@/stats/context";
import type { GameCount, StatFn } from "@/stats/types";

/** Several plays on one evening don't make a habit. */
const MIN_DAYS = 3;
/** Fewer new games are no base for a share. */
const MIN_NEW_GAMES = 5;

export interface Keepers {
  count: number;
  /** All games that were new to the subject in the previous year. */
  newGames: number;
  topGame: GameCount;
}

/** The previous year's new games that the subject still plays. */
export const computeKeepers: StatFn<Keepers> = (dataset, year, subjectId) => {
  const newGames = getNewGames(dataset, year - 1, subjectId);
  if (newGames.size < MIN_NEW_GAMES) {
    return null;
  }

  const keepers = Map.groupBy(
    getYearPlays(dataset, year, subjectId).filter((play) =>
      newGames.has(play.gameId),
    ),
    (play) => play.gameId,
  )
    .entries()
    .filter(
      ([, plays]) => new Set(plays.map((play) => play.date)).size >= MIN_DAYS,
    )
    .map(([gameId, plays]) => ({ item: gameId, value: plays.length }));
  const ranking = rankByValue(
    dataset,
    keepers,
    (gameId) => dataset.games.get(gameId)!.name,
  );
  if (ranking.length === 0) {
    return null;
  }

  const [{ item: gameId, value: plays }] = ranking;
  return {
    count: ranking.length,
    newGames: newGames.size,
    topGame: { gameId, plays },
  };
};
