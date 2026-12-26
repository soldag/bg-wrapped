import { FormattedMessage, defineMessage, useIntl } from "react-intl";

import { useStory } from "@/components/views/StoryView/contexts/StoryContext";
import BigNumberLayout from "@/components/views/StoryView/layouts/BigNumberLayout";
import { useFormat } from "@/hooks/useFormat";
import type { ShelfUtilization } from "@/stats/collection/shelfUtilization";
import { Chapter } from "@/types/chapters";

const HEADLINE_MESSAGE = defineMessage<{ owned: number; year: number }>({
  id: "StoryView.ShelfUtilizationCard.headline",
  defaultMessage: "of your {owned, number}\u00a0games hit the table in {year}",
});

interface ShelfNoteProps {
  shelf: ShelfUtilization;
}

function ShelfNote({ shelf }: ShelfNoteProps) {
  if (shelf.played === shelf.owned) {
    return (
      <FormattedMessage
        id="StoryView.ShelfUtilizationCard.noteAll"
        defaultMessage="Not a single game gathered dust on the shelf. Respect!"
      />
    );
  }

  return (
    <FormattedMessage
      id="StoryView.ShelfUtilizationCard.noteRest"
      defaultMessage={
        "At one game a week, you'd get through the rest in {weeks, plural, one {#\u00a0week} other {#\u00a0weeks}}."
      }
      values={{ weeks: shelf.owned - shelf.played }}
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
  const { stats } = useStory();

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
      headline={intl.formatMessage(HEADLINE_MESSAGE, {
        owned: shelf.owned,
        year: stats.year,
      })}
      note={<ShelfNote shelf={shelf} />}
    />
  );
}
