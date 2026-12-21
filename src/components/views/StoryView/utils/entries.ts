import type { ListEntry } from "@/components/views/StoryView/components/card/ListRow";
import type { Game } from "@/data/model";

/** A list row for the game, titled with its name. */
export function toGameEntry(
  game: Game,
  entry: Partial<Omit<ListEntry, "game" | "title">> = {},
): ListEntry {
  return { key: game.id, game, title: game.name, ...entry };
}
