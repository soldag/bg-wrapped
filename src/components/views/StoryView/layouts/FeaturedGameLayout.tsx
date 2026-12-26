import { clsx } from "clsx";
import { type ReactNode, useRef } from "react";
import { FormattedMessage } from "react-intl";

import CoverImage from "@/components/common/CoverImage";
import CardFooter from "@/components/views/StoryView/components/card/CardFooter";
import CardHeader from "@/components/views/StoryView/components/card/CardHeader";
import CardShell from "@/components/views/StoryView/components/card/CardShell";
import FactBox from "@/components/views/StoryView/components/card/FactBox";
import Kicker from "@/components/views/StoryView/components/card/Kicker";
import PaperPanel from "@/components/views/StoryView/components/card/PaperPanel";
import { getStaggerStyle } from "@/components/views/StoryView/utils/styles";
import type { Game } from "@/data/model";
import { useFitText } from "@/hooks/useFitText";
import type { BadgeId } from "@/types/badges";
import { CHAPTER_TEXT, type Chapter } from "@/types/chapters";
import { CoverVariant } from "@/types/cover";
import { getInitials } from "@/utils/initials";

const MIN_NAME_SIZE = 32;

interface FeaturedGameLayoutProps {
  chapter: Chapter;
  kicker: ReactNode;
  headline: string;
  game: Game;
  fact?: string;
  factLabel?: ReactNode;
  note?: ReactNode;
  panel?: ReactNode;
  badge?: BadgeId;
}

interface CoverFallbackProps {
  game: Game;
  chapter: Chapter;
}

function CoverFallback({ game, chapter }: CoverFallbackProps) {
  return (
    <span
      role="img"
      aria-label={game.name}
      className="flex aspect-square h-full max-h-52 flex-col items-center justify-center gap-2 rounded-panel border-3 border-ink bg-ink shadow-[8px_8px_0_rgb(21_18_15/0.35)]"
      style={{
        backgroundImage:
          "repeating-linear-gradient(135deg, rgb(255 244 230 / 0.06) 0 6px, transparent 6px 14px)",
      }}
    >
      <span
        aria-hidden="true"
        className={clsx(
          "font-display text-display-3xl font-extrabold",
          CHAPTER_TEXT[chapter],
        )}
      >
        {getInitials(game.name) || "?"}
      </span>
      <span aria-hidden="true" className="eyebrow text-paper">
        <FormattedMessage
          id="StoryView.FeaturedGameLayout.noCover"
          defaultMessage="No cover yet"
        />
      </span>
    </span>
  );
}

export default function FeaturedGameLayout({
  chapter,
  kicker,
  headline,
  game,
  fact,
  factLabel,
  note,
  panel,
  badge,
}: FeaturedGameLayoutProps) {
  const gameNameRef = useRef<HTMLHeadingElement>(null);
  const gameNameSize = useFitText(gameNameRef, game.name, {
    min: MIN_NAME_SIZE,
    max: 52,
    maxLines: 2,
  });

  return (
    <CardShell chapter={chapter}>
      <Kicker>{kicker}</Kicker>
      <CardHeader chapter={chapter} badge={badge} title={headline} />
      <div className="flex min-h-0 flex-1 items-center justify-center px-4 py-7">
        <div
          className="flex size-full -rotate-3 animate-grow-in items-center justify-center"
          style={getStaggerStyle(1)}
        >
          <CoverImage
            game={game}
            variant={CoverVariant.Image}
            maxWidth="80%"
            maxHeight="100%"
            className="rounded-cell border-3 border-ink shadow-[8px_8px_0_var(--color-ink)]"
            fallback={<CoverFallback game={game} chapter={chapter} />}
          />
        </div>
      </div>
      <h2
        ref={gameNameRef}
        className={clsx(
          "animate-lift-in font-display leading-heading font-extrabold text-balance uppercase hyphens-auto",
          // Any larger size fits, and clamping would cut off accents and tails.
          gameNameSize === MIN_NAME_SIZE && "accent-room line-clamp-3",
        )}
        style={{ fontSize: gameNameSize, ...getStaggerStyle(2) }}
      >
        {game.name}
      </h2>
      <CardFooter note={note} noteAnimationOrder={2}>
        {fact && (
          <FactBox
            chapter={chapter}
            fact={fact}
            label={factLabel}
            animationOrder={3}
          />
        )}
        {panel && <PaperPanel animationOrder={3}>{panel}</PaperPanel>}
      </CardFooter>
    </CardShell>
  );
}
