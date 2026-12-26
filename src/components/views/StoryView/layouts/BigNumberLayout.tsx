import { type ReactNode, useRef } from "react";

import CardFooter from "@/components/views/StoryView/components/card/CardFooter";
import CardShell from "@/components/views/StoryView/components/card/CardShell";
import CenteredFigure from "@/components/views/StoryView/components/card/CenteredFigure";
import DisplayNumber from "@/components/views/StoryView/components/card/DisplayNumber";
import GameList from "@/components/views/StoryView/components/card/GameList";
import Headline from "@/components/views/StoryView/components/card/Headline";
import Kicker from "@/components/views/StoryView/components/card/Kicker";
import type { ListEntry } from "@/components/views/StoryView/components/card/ListRow";
import Subtitle from "@/components/views/StoryView/components/card/Subtitle";
import { useFittingCount } from "@/hooks/useFittingCount";
import type { BadgeId } from "@/types/badges";
import type { Chapter } from "@/types/chapters";

interface BigNumberLayoutProps {
  chapter: Chapter;
  kicker: ReactNode;
  value: string;
  headline: string;
  subtitle?: ReactNode;
  /** Listed as far as they fit the card's height. */
  rows?: ListEntry[];
  /** How many games `rows` leaves out; undefined shows no "+ N more games" row. */
  more?: number;
  note?: ReactNode;
  badge?: BadgeId;
}

export default function BigNumberLayout({
  chapter,
  kicker,
  value,
  headline,
  subtitle,
  rows,
  more,
  note,
  badge,
}: BigNumberLayoutProps) {
  const figureRef = useRef<HTMLDivElement>(null);
  const shownCount = useFittingCount(figureRef, rows?.length ?? 0);

  return (
    <CardShell chapter={chapter}>
      <Kicker>{kicker}</Kicker>
      <CenteredFigure chapter={chapter} badge={badge} ref={figureRef}>
        <DisplayNumber text={value} maxPx={rows ? 150 : undefined} />
        <Headline text={headline} className="mt-4" />
        {subtitle && <Subtitle>{subtitle}</Subtitle>}
        {rows && (
          <div className="mt-5">
            <GameList
              chapter={chapter}
              rows={rows.slice(0, shownCount)}
              more={more === undefined ? 0 : more + rows.length - shownCount}
            />
          </div>
        )}
      </CenteredFigure>
      <CardFooter note={note} />
    </CardShell>
  );
}
