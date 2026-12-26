import { getTotalMinutes } from "@/data/model";
import { countBy, rankByValue } from "@/data/ranking";
import { getCoPlayerIds, getYearPlays, tracksDuration } from "@/stats/context";
import type { StatFn } from "@/stats/types";

export interface CoPlayer {
  playerId: number;
  plays: number;
  minutes: number;
}

export interface CoPlayers {
  ranking: CoPlayer[];
  distinct: number;
  /** Co-players with shared plays on at least `REGULAR_DAYS` days. */
  regulars: number;
  isByTime: boolean;
  /** The highest place N (3–5) where #1 alone beats places 2 to N combined, by time. */
  outweighedThroughPlace?: number;
  /** The game played most often with the top co-player, if it was played often enough. */
  topGameId?: number;
}

export const REGULAR_DAYS = 10;

const MAX_PLACE = 5;
const MIN_TOP_GAME_PLAYS = 3;

/** Co-players ranked by shared time, or by shared plays without durations. */
export const computeCoPlayers: StatFn<CoPlayers> = (
  dataset,
  year,
  subjectId,
) => {
  const sharedPlays = getYearPlays(dataset, year, subjectId).flatMap((play) =>
    getCoPlayerIds(dataset, play, subjectId).map((playerId) => ({
      playerId,
      play,
    })),
  );
  if (sharedPlays.length === 0) {
    return null;
  }

  const sharedByPlayer = [
    ...Map.groupBy(sharedPlays, (shared) => shared.playerId),
  ];
  const regulars = sharedByPlayer.filter(
    ([, entries]) =>
      new Set(entries.map((entry) => entry.play.date)).size >= REGULAR_DAYS,
  ).length;
  const coPlayers = sharedByPlayer.map(([playerId, entries]): CoPlayer => ({
    playerId,
    plays: entries.length,
    minutes: getTotalMinutes(entries.map((entry) => entry.play)),
  }));
  const isByTime = tracksDuration(dataset, year, subjectId);
  const ranking = rankByValue(
    dataset,
    coPlayers.map((entry) => ({
      item: entry,
      value: isByTime ? entry.minutes : entry.plays,
    })),
    (entry) => dataset.players.get(entry.playerId)!.name,
  ).map(({ item }) => item);
  const [top] = ranking;

  let outweighedThroughPlace: number | undefined;
  if (isByTime) {
    let rest = 0;
    for (let place = 2; place <= Math.min(MAX_PLACE, ranking.length); place++) {
      rest += ranking[place - 1].minutes;
      if (top.minutes <= rest) {
        break;
      }

      if (place >= 3) {
        outweighedThroughPlace = place;
      }
    }
  }

  const [topGame] = rankByValue(
    dataset,
    [
      ...countBy(
        getYearPlays(dataset, year, subjectId)
          .filter((play) =>
            getCoPlayerIds(dataset, play, subjectId).includes(top.playerId),
          )
          .map((play) => play.gameId),
      ),
    ].map(([gameId, plays]) => ({ item: gameId, value: plays })),
    (gameId) => dataset.games.get(gameId)!.name,
  );

  return {
    ranking,
    distinct: coPlayers.length,
    regulars,
    isByTime,
    ...(outweighedThroughPlace !== undefined && { outweighedThroughPlace }),
    ...(topGame.value >= MIN_TOP_GAME_PLAYS && { topGameId: topGame.item }),
  };
};
