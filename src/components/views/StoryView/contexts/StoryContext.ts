import { createContext, use } from "react";

import type { Dataset, Game, Player } from "@/data/model";
import type { YearStats } from "@/stats/computeYearStats";
import { invariant } from "@/utils/invariant";

export interface StoryContextValue {
  dataset: Dataset;
  stats: YearStats;
  subject: Player;
  subjectPossessive: string;
}

export const StoryContext = createContext<StoryContextValue | null>(null);

interface Story extends StoryContextValue {
  getGame: (id: number) => Game;
  getPlayer: (id: number) => Player;
  getLocationName: (id: number) => string;
}

/** The story's data, with lookups that throw on unknown ids. */
export function useStory(): Story {
  const value = use(StoryContext);

  invariant(value, "useStory must be used inside a story");
  return {
    ...value,
    getGame: (id) => {
      const game = value.dataset.games.get(id);
      invariant(game, `Unknown game ${id}`);
      return game;
    },
    getPlayer: (id) => {
      const player = value.dataset.players.get(id);
      invariant(player, `Unknown player ${id}`);
      return player;
    },
    getLocationName: (id) => value.dataset.locations.get(id)?.name ?? "",
  };
}
