import type { StoryCard } from "@/components/views/StoryView/cards/catalog";
import type { Dataset } from "@/data/model";
import { getCoverUrl } from "@/utils/cover";

/** The URLs of all images the cards can show, each once, in story order. */
export function getImageUrls(
  dataset: Dataset,
  cards: readonly StoryCard[],
): string[] {
  const urls = cards.flatMap(({ covers }) =>
    covers
      ? covers.gameIds.map((gameId) => {
          const game = dataset.games.get(gameId);
          return game && getCoverUrl(game, covers.variant);
        })
      : [],
  );

  return [...new Set(urls)].filter((url) => url !== undefined);
}
