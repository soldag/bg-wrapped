import { getTotalMinutes } from "@/data/model";
import { rankByValue } from "@/data/ranking";
import { getYearPlays, tracksDuration } from "@/stats/context";
import { TOP_GAMES_COUNT } from "@/stats/play/topGames";
import type { GameTime, StatFn } from "@/stats/types";

/** The games with the most playing time in the year. */
export const computeTopGamesByTime: StatFn<GameTime[]> = (
  dataset,
  year,
  subjectId,
) => {
  if (!tracksDuration(dataset, year, subjectId)) {
    return null;
  }

  const timedPlays = getYearPlays(dataset, year, subjectId).filter(
    (play) => play.durationMin > 0,
  );
  if (timedPlays.length === 0) {
    return null;
  }

  return rankByValue(
    dataset,
    Map.groupBy(timedPlays, (play) => play.gameId)
      .entries()
      .map(([gameId, plays]) => {
        const entry: GameTime = {
          gameId,
          minutes: getTotalMinutes(plays),
          plays: plays.length,
        };
        return { item: entry, value: entry.minutes };
      }),
    (entry) => dataset.games.get(entry.gameId)!.name,
  )
    .slice(0, TOP_GAMES_COUNT)
    .map(({ item }) => item);
};
