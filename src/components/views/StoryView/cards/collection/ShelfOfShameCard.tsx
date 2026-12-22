import { FormattedMessage, defineMessage, useIntl } from "react-intl";

import { useStory } from "@/components/views/StoryView/contexts/StoryContext";
import RankingLayout from "@/components/views/StoryView/layouts/RankingLayout";
import { toGameEntry } from "@/components/views/StoryView/utils/entries";
import type { ShelfOfShame } from "@/stats/collection/shelfOfShame";
import { Chapter } from "@/types/chapters";

export const MAX_ROWS = 5;

const HEADLINE_MESSAGE = defineMessage<{ count: number }>({
  id: "StoryView.ShelfOfShameCard.headline",
  defaultMessage:
    "{count, plural, one {# new game is} other {# new games are}} still waiting for a first play",
});

interface ShelfOfShameCardProps {
  shame: ShelfOfShame;
}

export default function ShelfOfShameCard({ shame }: ShelfOfShameCardProps) {
  const intl = useIntl();
  const { getGame } = useStory();

  return (
    <RankingLayout
      kicker={
        <FormattedMessage
          id="StoryView.ShelfOfShameCard.kicker"
          defaultMessage="Shelf of shame"
        />
      }
      chapter={Chapter.Collection}
      headline={intl.formatMessage(HEADLINE_MESSAGE, {
        count: shame.gameIds.length,
      })}
      rows={shame.gameIds
        .slice(0, MAX_ROWS)
        .map((gameId) => toGameEntry(getGame(gameId)))}
      more={Math.max(0, shame.gameIds.length - MAX_ROWS)}
      note={
        <FormattedMessage
          id="StoryView.ShelfOfShameCard.note"
          defaultMessage="Anticipation is the best part, after all."
        />
      }
    />
  );
}
