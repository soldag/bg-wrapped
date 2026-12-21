import type { ReactNode } from "react";

import CardFooter from "@/components/views/StoryView/components/card/CardFooter";
import CardShell from "@/components/views/StoryView/components/card/CardShell";
import CenteredFigure from "@/components/views/StoryView/components/card/CenteredFigure";
import DisplayNumber from "@/components/views/StoryView/components/card/DisplayNumber";
import Headline from "@/components/views/StoryView/components/card/Headline";
import Kicker from "@/components/views/StoryView/components/card/Kicker";
import Subtitle from "@/components/views/StoryView/components/card/Subtitle";
import type { BadgeId } from "@/types/badges";
import type { Chapter } from "@/types/chapters";

interface BigNumberLayoutProps {
  chapter: Chapter;
  kicker: ReactNode;
  value: string;
  headline: string;
  subtitle?: ReactNode;
  panel?: ReactNode;
  note?: ReactNode;
  badge?: BadgeId;
}

export default function BigNumberLayout({
  chapter,
  kicker,
  value,
  headline,
  subtitle,
  panel,
  note,
  badge,
}: BigNumberLayoutProps) {
  return (
    <CardShell chapter={chapter}>
      <Kicker>{kicker}</Kicker>
      <CenteredFigure chapter={chapter} badge={badge}>
        <DisplayNumber text={value} maxPx={panel ? 150 : undefined} />
        <Headline text={headline} className="mt-4" />
        {subtitle && <Subtitle>{subtitle}</Subtitle>}
        {panel && <div className="mt-5">{panel}</div>}
      </CenteredFigure>
      <CardFooter note={note} />
    </CardShell>
  );
}
