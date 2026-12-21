import { clsx } from "clsx";

import CoverImage from "@/components/common/CoverImage";
import { ThumbnailVariant } from "@/components/views/StoryView/utils/enums";
import type { Game } from "@/data/model";
import { CoverVariant } from "@/types/cover";
import { getInitials } from "@/utils/initials";

interface GameThumbnailProps {
  game: Game;
  className?: string;
  variant?: ThumbnailVariant;
}

export default function GameThumbnail({
  game,
  className,
  variant = ThumbnailVariant.Plain,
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
              "flex size-full items-center justify-center bg-ink text-paper",
              variant === ThumbnailVariant.Outlined &&
                "rounded-cell shadow-[inset_0_0_0_2px_var(--color-paper)]",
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
