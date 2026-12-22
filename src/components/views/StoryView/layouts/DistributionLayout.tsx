import { type ReactNode, useRef } from "react";

import BarChart, { type Bar } from "@/components/common/BarChart";
import CardFooter from "@/components/views/StoryView/components/card/CardFooter";
import CardShell from "@/components/views/StoryView/components/card/CardShell";
import CenteredFigure from "@/components/views/StoryView/components/card/CenteredFigure";
import Kicker from "@/components/views/StoryView/components/card/Kicker";
import PaperPanel from "@/components/views/StoryView/components/card/PaperPanel";
import Subtitle from "@/components/views/StoryView/components/card/Subtitle";
import { getStaggerStyle } from "@/components/views/StoryView/utils/styles";
import { useFitText } from "@/hooks/useFitText";
import type { BadgeId } from "@/types/badges";
import { CHAPTER_BG, type Chapter } from "@/types/chapters";

interface DistributionLayoutProps {
  chapter: Chapter;
  kicker: ReactNode;
  head: string;
  subtitle?: ReactNode;
  bars: Bar[];
  peakIndex: number;
  title: ReactNode;
  unit?: ReactNode;
  note?: ReactNode;
  badge?: BadgeId;
}

export default function DistributionLayout({
  chapter,
  kicker,
  head,
  subtitle,
  bars,
  peakIndex,
  title,
  unit,
  note,
  badge,
}: DistributionLayoutProps) {
  const headRef = useRef<HTMLHeadingElement>(null);
  const headSize = useFitText(headRef, head, { min: 28, max: 88, maxLines: 1 });

  return (
    <CardShell chapter={chapter}>
      <Kicker>{kicker}</Kicker>
      <CenteredFigure chapter={chapter} badge={badge}>
        <h2
          ref={headRef}
          className="origin-bottom-left animate-grow-in font-display leading-display font-extrabold tracking-display uppercase"
          style={{ fontSize: headSize, ...getStaggerStyle(1) }}
        >
          {head}
        </h2>
        {subtitle && <Subtitle>{subtitle}</Subtitle>}
      </CenteredFigure>
      <CardFooter note={note} noteAnimationOrder={2}>
        {/* First, so it doesn't hide the bars rising in it. */}
        <PaperPanel
          className="flex h-[48%] min-h-0 flex-col gap-2"
          animationOrder={0}
        >
          <div className="flex items-baseline gap-1">
            <span className="eyebrow">{title}</span>
            {unit && (
              <span className="text-micro/none font-semibold opacity-60">
                {unit}
              </span>
            )}
          </div>
          <BarChart
            bars={bars}
            peakIndex={peakIndex}
            barClassName={CHAPTER_BG[chapter]}
            peakClassName="bg-ink"
            isAnimated
          />
        </PaperPanel>
      </CardFooter>
    </CardShell>
  );
}
