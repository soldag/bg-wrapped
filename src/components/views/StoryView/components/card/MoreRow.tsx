import { FormattedMessage } from "react-intl";

import { MoreKind } from "@/components/views/StoryView/utils/enums";
import { getStaggerStyle } from "@/components/views/StoryView/utils/styles";

interface MoreRowProps {
  count: number;
  animationOrder: number;
  kind?: MoreKind;
}

export default function MoreRow({
  count,
  animationOrder,
  kind = MoreKind.Game,
}: MoreRowProps) {
  return (
    <div
      className="origin-left animate-grow-in rounded-row bg-ink/12 px-3 py-2 text-body font-bold"
      style={getStaggerStyle(animationOrder)}
    >
      <FormattedMessage
        id="StoryView.MoreRow.more"
        defaultMessage="+ {count, number} more"
        values={{ count, kind }}
      />
    </div>
  );
}
