import { FormattedMessage, defineMessage, useIntl } from "react-intl";

import BigNumberLayout from "@/components/views/StoryView/layouts/BigNumberLayout";
import { useFormat } from "@/hooks/useFormat";
import type { ShelfUtilization } from "@/stats/collection/shelfUtilization";
import { Chapter } from "@/types/chapters";

const HEADLINE_MESSAGE = defineMessage<{ owned: number }>({
  id: "StoryView.ShelfUtilizationCard.headline",
  defaultMessage: "of your {owned, number} games hit the table",
});

interface ShelfNoteProps {
  shelf: ShelfUtilization;
}

function ShelfNote({ shelf }: ShelfNoteProps) {
  if (shelf.played === shelf.owned) {
    return (
      <FormattedMessage
        id="StoryView.ShelfUtilizationCard.noteAll"
        defaultMessage="Not a single game was forgotten. Respect!"
      />
    );
  }

  if (shelf.share >= 0.8) {
    return (
      <FormattedMessage
        id="StoryView.ShelfUtilizationCard.noteMost"
        defaultMessage="Hardly a game had time to gather dust."
      />
    );
  }

  if (shelf.share >= 0.5) {
    return (
      <FormattedMessage
        id="StoryView.ShelfUtilizationCard.noteHalf"
        defaultMessage="Your shelf is more than storage, but there's still room to grow."
      />
    );
  }

  if (shelf.share >= 0.25) {
    return (
      <FormattedMessage
        id="StoryView.ShelfUtilizationCard.noteSome"
        defaultMessage="There's always next year for the rest."
      />
    );
  }

  return (
    <FormattedMessage
      id="StoryView.ShelfUtilizationCard.noteFew"
      defaultMessage="Your shelf is mostly decoration."
    />
  );
}

interface ShelfUtilizationCardProps {
  shelf: ShelfUtilization;
}

export default function ShelfUtilizationCard({
  shelf,
}: ShelfUtilizationCardProps) {
  const intl = useIntl();
  const { formatPercent } = useFormat();

  return (
    <BigNumberLayout
      chapter={Chapter.Collection}
      kicker={
        <FormattedMessage
          id="StoryView.ShelfUtilizationCard.kicker"
          defaultMessage="Shelf utilization"
        />
      }
      value={formatPercent(shelf.share)}
      headline={intl.formatMessage(HEADLINE_MESSAGE, { owned: shelf.owned })}
      note={<ShelfNote shelf={shelf} />}
    />
  );
}
