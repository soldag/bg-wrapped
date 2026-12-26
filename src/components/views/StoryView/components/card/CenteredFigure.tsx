import type { ReactNode, Ref } from "react";

import CardBadge from "@/components/views/StoryView/components/card/CardBadge";
import type { BadgeId } from "@/types/badges";
import type { Chapter } from "@/types/chapters";

interface CenteredFigureProps {
  chapter: Chapter;
  badge?: BadgeId;
  ref?: Ref<HTMLDivElement>;
  children: ReactNode;
}

export default function CenteredFigure({
  chapter,
  badge,
  ref,
  children,
}: CenteredFigureProps) {
  return (
    <div ref={ref} className="flex min-h-0 flex-1 flex-col justify-center">
      {badge && <CardBadge chapter={chapter} badge={badge} />}
      {children}
    </div>
  );
}
