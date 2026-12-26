import { comparePlayers, countBy } from "@/data/ranking";
import { getCoPlayerIds, getNewGames } from "@/stats/context";
import type { StatFn } from "@/stats/types";

const MIN_GAMES = 5;
const MIN_SHARE = 0.25;

export interface DiscoveryPartner {
  playerId: number;
  games: number;
  /** All games new to the subject in the year. */
  newGames: number;
}

/** The co-player who discovered the most new games together with the subject. */
export const computeDiscoveryPartner: StatFn<DiscoveryPartner> = (
  dataset,
  year,
  subjectId,
) => {
  const newToSubject = getNewGames(dataset, year, subjectId);
  const gamesByPlayer = countBy(
    newToSubject.entries().flatMap(([gameId, play]) =>
      // A shared discovery: the game was new to the co-player in this same play.
      getCoPlayerIds(dataset, play, subjectId).filter(
        (playerId) =>
          getNewGames(dataset, year, playerId).get(gameId)?.id === play.id,
      ),
    ),
  );
  const [best] = [...gamesByPlayer].toSorted(
    ([playerA, gamesA], [playerB, gamesB]) =>
      gamesB - gamesA || comparePlayers(dataset, playerA, playerB),
  );
  if (!best) {
    return null;
  }

  const [playerId, games] = best;
  return games >= MIN_GAMES && games / newToSubject.size >= MIN_SHARE
    ? { playerId, games, newGames: newToSubject.size }
    : null;
};
