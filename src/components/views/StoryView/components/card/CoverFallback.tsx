import { clsx } from "clsx";

import type { Game } from "@/data/model";
import { CHAPTER_BG, type Chapter } from "@/types/chapters";
import { getInitials } from "@/utils/initials";

interface CoverFallbackProps {
  game: Game;
  chapter: Chapter;
}

/** Stands in for a missing cover: the game's initials, filling and scaled to its box. */
export default function CoverFallback({ game, chapter }: CoverFallbackProps) {
  return (
    <span
      role="img"
      aria-label={game.name}
      className={clsx(
        "@container flex size-full items-center justify-center text-ink",
        CHAPTER_BG[chapter],
      )}
    >
      <span className="font-display text-[40cqw] leading-none font-extrabold">
        {getInitials(game.name) || "?"}
      </span>
    </span>
  );
}
