import { clsx } from "clsx";
import { type ReactNode, useState } from "react";

import type { Game } from "@/data/model";
import { CoverFit, CoverVariant } from "@/types/cover";

interface CoverImageProps {
  game: Game;
  variant: CoverVariant;
  maxWidth: number | string;
  maxHeight: number | string;
  className?: string;
  fit?: CoverFit;
  fallback: ReactNode;
  onLoad?: (image: HTMLImageElement) => void;
}

export default function CoverImage({
  game,
  variant,
  maxWidth,
  maxHeight,
  className,
  fit = CoverFit.Contain,
  fallback,
  onLoad,
}: CoverImageProps) {
  const url =
    variant === CoverVariant.Thumb
      ? (game.thumbUrl ?? game.imageUrl)
      : (game.imageUrl ?? game.thumbUrl);

  const [failedUrl, setFailedUrl] = useState<string>();

  if (!url || failedUrl === url) {
    return fallback;
  }

  return (
    <img
      src={url}
      alt={game.name}
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      onLoad={(event) => onLoad?.(event.currentTarget)}
      onError={() => setFailedUrl(url)}
      className={clsx(
        "block",
        fit === CoverFit.Cover
          ? "size-full object-cover"
          : "h-auto w-auto object-contain",
        className,
      )}
      style={fit === CoverFit.Cover ? undefined : { maxWidth, maxHeight }}
    />
  );
}
