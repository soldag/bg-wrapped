import ListRow, {
  type ListEntry,
} from "@/components/views/StoryView/components/card/ListRow";
import MoreRow from "@/components/views/StoryView/components/card/MoreRow";
import { getStaggerStyle } from "@/components/views/StoryView/utils/styles";
import type { Chapter } from "@/types/chapters";

interface GameListProps {
  chapter: Chapter;
  rows: ListEntry[];
  more?: number;
}

export default function GameList({ chapter, rows, more = 0 }: GameListProps) {
  return (
    <div className="flex flex-col gap-2">
      {rows.map(({ key, ...row }, index) => (
        <div
          key={key}
          className="origin-left animate-grow-in"
          style={getStaggerStyle(index + 2)}
        >
          <ListRow chapter={chapter} {...row} />
        </div>
      ))}
      {more > 0 && <MoreRow count={more} animationOrder={rows.length + 2} />}
    </div>
  );
}
