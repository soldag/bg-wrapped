import { clsx } from "clsx";
import type { ReactNode } from "react";

import CardFooter from "@/components/views/StoryView/components/card/CardFooter";
import CardHeader from "@/components/views/StoryView/components/card/CardHeader";
import CardShell from "@/components/views/StoryView/components/card/CardShell";
import GameThumbnail from "@/components/views/StoryView/components/card/GameThumbnail";
import Kicker from "@/components/views/StoryView/components/card/Kicker";
import ListRow, {
  type ListEntry,
} from "@/components/views/StoryView/components/card/ListRow";
import MoreRow from "@/components/views/StoryView/components/card/MoreRow";
import {
  MoreKind,
  ThumbnailVariant,
} from "@/components/views/StoryView/utils/enums";
import { getStaggerStyle } from "@/components/views/StoryView/utils/styles";
import type { BadgeId } from "@/types/badges";
import { CHAPTER_TEXT, type Chapter } from "@/types/chapters";

const MAX_ROWS = 5;

interface RankingLayoutProps {
  chapter: Chapter;
  kicker: ReactNode;
  headline: string;
  rows: ListEntry[];
  more?: number;
  moreKind?: MoreKind;
  note?: ReactNode;
  badge?: BadgeId;
}

export default function RankingLayout({
  chapter,
  kicker,
  headline,
  rows,
  more = 0,
  moreKind,
  note,
  badge,
}: RankingLayoutProps) {
  // The "+ N more" row replaces the last entry, so lists fit the card.
  const shown = rows.slice(0, more > 0 ? MAX_ROWS - 1 : MAX_ROWS);
  const hidden = more > 0 ? more + rows.length - shown.length : 0;
  const [top, ...rest] = shown;

  return (
    <CardShell chapter={chapter}>
      <Kicker>{kicker}</Kicker>
      <CardHeader chapter={chapter} badge={badge} title={headline} />
      {top && (
        <div
          className="flex animate-grow-in items-center gap-3 rounded-panel bg-ink p-4 text-paper"
          style={getStaggerStyle(1)}
        >
          <span className="w-9 shrink-0 font-display text-display-2xl font-extrabold text-profile">
            1
          </span>
          {top.game && (
            <GameThumbnail
              game={top.game}
              className="size-16 text-display-xs"
              variant={ThumbnailVariant.Outlined}
            />
          )}
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <span className="line-clamp-2 text-lead/snug font-bold hyphens-auto">
              {top.title}
            </span>
            {top.detail && (
              <span className="-mt-1 text-detail font-semibold opacity-70">
                {top.detail}
              </span>
            )}
          </div>
          {top.value && (
            <span className="shrink-0 text-right">
              <span
                className={clsx(
                  "block font-display text-display-sm font-extrabold",
                  CHAPTER_TEXT[chapter],
                )}
              >
                {top.value}
              </span>
              <span className="block text-micro/relaxed font-bold tracking-caps uppercase">
                {top.unit}
              </span>
            </span>
          )}
        </div>
      )}
      {rest.map(({ key, ...row }, index) => (
        <div
          key={key}
          className="origin-left animate-grow-in"
          style={getStaggerStyle(index + 2)}
        >
          <ListRow rank={index + 2} {...row} />
        </div>
      ))}
      {hidden > 0 && (
        <MoreRow
          count={hidden}
          animationOrder={shown.length + 1}
          kind={moreKind}
        />
      )}
      <div className="flex-1" />
      <CardFooter
        note={note}
        noteAnimationOrder={shown.length + (hidden > 0 ? 2 : 1)}
      />
    </CardShell>
  );
}
