import { FormattedMessage } from "react-intl";

import { getStaggerStyle } from "@/components/views/StoryView/utils/styles";

interface MoreRowProps {
  /** How many games the list leaves out. */
  count: number;
  animationOrder: number;
}

export default function MoreRow({ count, animationOrder }: MoreRowProps) {
  return (
    <div
      className="origin-left animate-grow-in rounded-row bg-ink/12 px-3 py-2 text-body font-bold"
      style={getStaggerStyle(animationOrder)}
    >
      <FormattedMessage
        id="StoryView.MoreRow.more"
        defaultMessage={
          "+ {count, plural, one {#\u00a0more game} other {#\u00a0more games}}"
        }
        values={{ count }}
      />
    </div>
  );
}
