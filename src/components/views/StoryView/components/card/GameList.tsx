import ListRow, {
  type ListEntry,
} from "@/components/views/StoryView/components/card/ListRow";
import MoreRow from "@/components/views/StoryView/components/card/MoreRow";
import type { MoreKind } from "@/components/views/StoryView/utils/enums";
import { getStaggerStyle } from "@/components/views/StoryView/utils/styles";

interface GameListProps {
  rows: ListEntry[];
  more?: number;
  moreKind?: MoreKind;
}

export default function GameList({ rows, more = 0, moreKind }: GameListProps) {
  return (
    <div className="flex flex-col gap-2">
      {rows.map(({ key, ...row }, index) => (
        <div
          key={key}
          className="origin-left animate-grow-in"
          style={getStaggerStyle(index + 2)}
        >
          <ListRow {...row} />
        </div>
      ))}
      {more > 0 && (
        <MoreRow
          count={more}
          animationOrder={rows.length + 2}
          kind={moreKind}
        />
      )}
    </div>
  );
}
