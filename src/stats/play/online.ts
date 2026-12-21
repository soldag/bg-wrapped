import { getTotalMinutes } from "@/data/model";
import { countBy, rankByValue } from "@/data/ranking";
import { getYearPlays, tracksDuration } from "@/stats/context";
import type { GameCount, StatFn } from "@/stats/types";

export interface OnlinePlay {
  plays: number;
  share: number;
  minutes?: number;
  minutesShare?: number;
  topGame: GameCount;
}

/** Online is the `isOnlinePlay` flag only; location names are not used. */
export const computeOnline: StatFn<OnlinePlay> = (dataset, year, subjectId) => {
  const plays = getYearPlays(dataset, year, subjectId);
  const onlinePlays = plays.filter((play) => play.isOnline);
  if (onlinePlays.length === 0) {
    return null;
  }

  const isTimed = tracksDuration(dataset, year, subjectId);
  const totalMinutes = getTotalMinutes(plays);
  const minutes = getTotalMinutes(onlinePlays);

  const [top] = rankByValue(
    dataset,
    countBy(onlinePlays.map((play) => play.gameId))
      .entries()
      .map(([item, value]) => ({ item, value })),
    (gameId: number) => dataset.games.get(gameId)!.name,
  );

  return {
    plays: onlinePlays.length,
    share: onlinePlays.length / plays.length,
    minutes: isTimed ? minutes : undefined,
    minutesShare:
      isTimed && totalMinutes > 0 ? minutes / totalMinutes : undefined,
    topGame: { gameId: top.item, plays: top.value },
  };
};
