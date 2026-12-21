import { FormattedMessage, defineMessages, useIntl } from "react-intl";

import { useStory } from "@/components/views/StoryView/contexts/StoryContext";
import CollectionFlowLayout from "@/components/views/StoryView/layouts/CollectionFlowLayout";
import type { InAndOut } from "@/stats/collection/inAndOut";
import { BadgeId } from "@/types/badges";
import { Chapter } from "@/types/chapters";

const MESSAGES = defineMessages({
  quote: {
    id: "StoryView.InAndOutCard.quote",
    defaultMessage: "Does it spark joy?",
  },
  quoteSpree: {
    id: "StoryView.InAndOutCard.quoteSpree",
    defaultMessage: "Who needs space anyway?",
  },
});

interface ShelfNoteProps {
  start: number;
  end: number;
}

function ShelfNote({ start, end }: ShelfNoteProps) {
  const values = { start, end };
  if (end < start) {
    return (
      <FormattedMessage
        id="StoryView.InAndOutCard.shelfShrank"
        defaultMessage="Your shelf shrank from {start, number} to {end, number} games."
        values={values}
      />
    );
  }

  if (end > start) {
    return (
      <FormattedMessage
        id="StoryView.InAndOutCard.shelfGrew"
        defaultMessage="Your shelf grew from {start, number} to {end, number} games."
        values={values}
      />
    );
  }

  return (
    <FormattedMessage
      id="StoryView.InAndOutCard.shelfSame"
      defaultMessage="Your shelf still holds {end, number} games."
      values={values}
    />
  );
}

interface InAndOutCardProps {
  flow: InAndOut;
  hasMarieKondoBadge: boolean;
  hasShoppingSpreeBadge: boolean;
}

export default function InAndOutCard({
  flow,
  hasMarieKondoBadge,
  hasShoppingSpreeBadge,
}: InAndOutCardProps) {
  const intl = useIntl();
  const { getGame } = useStory();

  let badge: BadgeId | undefined;
  let quote: string | undefined;
  if (hasMarieKondoBadge) {
    badge = BadgeId.MarieKondo;
    quote = intl.formatMessage(MESSAGES.quote);
  } else if (hasShoppingSpreeBadge) {
    badge = BadgeId.ShoppingSpree;
    quote = intl.formatMessage(MESSAGES.quoteSpree);
  }

  return (
    <CollectionFlowLayout
      chapter={Chapter.Collection}
      badge={badge}
      kicker={
        <FormattedMessage
          id="StoryView.InAndOutCard.kicker"
          defaultMessage="In and out"
        />
      }
      quote={quote}
      inGames={flow.acquired.gameIds.map((id) => getGame(id))}
      outGames={flow.departed.gameIds.map((id) => getGame(id))}
      inLabel={
        <FormattedMessage
          id="StoryView.InAndOutCard.in"
          defaultMessage="Joined"
        />
      }
      outLabel={
        <FormattedMessage
          id="StoryView.InAndOutCard.out"
          defaultMessage="Left"
        />
      }
      note={
        <ShelfNote start={flow.collection.start} end={flow.collection.end} />
      }
    />
  );
}
