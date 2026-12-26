import { clsx } from "clsx";

import CoverImage from "@/components/common/CoverImage";
import type { Game } from "@/data/model";
import { CHAPTER_BG, type Chapter } from "@/types/chapters";
import { CoverVariant } from "@/types/cover";
import { getInitials } from "@/utils/initials";

interface GameThumbnailProps {
  game: Game;
  chapter: Chapter;
  className?: string;
}

export default function GameThumbnail({
  game,
  chapter,
  className,
}: GameThumbnailProps) {
  return (
    <span
      className={clsx(
        "flex shrink-0 items-center justify-center overflow-hidden rounded-cell",
        className,
      )}
    >
      <CoverImage
        game={game}
        variant={CoverVariant.Thumb}
        maxWidth="100%"
        maxHeight="100%"
        className="rounded-segment"
        fallback={
          <span
            className={clsx(
              "flex size-full items-center justify-center text-ink",
              CHAPTER_BG[chapter],
            )}
          >
            <span className="font-display leading-none font-extrabold">
              {getInitials(game.name) || "?"}
            </span>
          </span>
        }
      />
    </span>
  );
}
