import type { Game } from "@/data/model";
import { CoverVariant } from "@/types/cover";

/** The URL of the game's cover in the variant, or in the other one if it's missing. */
export function getCoverUrl(
  game: Game,
  variant: CoverVariant,
): string | undefined {
  return variant === CoverVariant.Thumb
    ? (game.thumbUrl ?? game.imageUrl)
    : (game.imageUrl ?? game.thumbUrl);
}
