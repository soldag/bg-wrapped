import Badge from "@/components/common/Badge";
import { getStaggerStyle } from "@/components/views/StoryView/utils/styles";
import type { BadgeId } from "@/types/badges";
import { CHAPTER_TEXT, type Chapter } from "@/types/chapters";

interface CardBadgeProps {
  chapter: Chapter;
  badge: BadgeId;
}

export default function CardBadge({ chapter, badge }: CardBadgeProps) {
  return (
    <div
      className="mb-4 origin-left animate-grow-in"
      style={getStaggerStyle(0)}
    >
      <Badge badge={badge} iconClassName={CHAPTER_TEXT[chapter]} />
    </div>
  );
}
