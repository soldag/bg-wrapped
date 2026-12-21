import type { ReactNode } from "react";

import CardBadge from "@/components/views/StoryView/components/card/CardBadge";
import type { BadgeId } from "@/types/badges";
import type { Chapter } from "@/types/chapters";

interface CenteredFigureProps {
  chapter: Chapter;
  badge?: BadgeId;
  children: ReactNode;
}

export default function CenteredFigure({
  chapter,
  badge,
  children,
}: CenteredFigureProps) {
  return (
    <div className="flex min-h-0 flex-1 flex-col justify-center">
      {badge && <CardBadge chapter={chapter} badge={badge} />}
      {children}
    </div>
  );
}
