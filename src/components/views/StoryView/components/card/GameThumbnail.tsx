import { clsx } from "clsx";

import CoverImage from "@/components/common/CoverImage";
import CoverFallback from "@/components/views/StoryView/components/card/CoverFallback";
import type { Game } from "@/data/model";
import type { Chapter } from "@/types/chapters";
import { CoverVariant } from "@/types/cover";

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
        fallback={<CoverFallback game={game} chapter={chapter} />}
      />
    </span>
  );
}
