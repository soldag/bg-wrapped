import CardBadge from "@/components/views/StoryView/components/card/CardBadge";
import CardTitle from "@/components/views/StoryView/components/card/CardTitle";
import type { BadgeId } from "@/types/badges";
import type { Chapter } from "@/types/chapters";

interface CardHeaderProps {
  chapter: Chapter;
  badge?: BadgeId;
  title?: string;
}

export default function CardHeader({ chapter, badge, title }: CardHeaderProps) {
  if (!badge && !title) {
    return null;
  }

  return (
    <div>
      {badge && <CardBadge chapter={chapter} badge={badge} />}
      {title && <CardTitle text={title} />}
    </div>
  );
}
