import { FormattedMessage, defineMessage, useIntl } from "react-intl";

import { useStory } from "@/components/views/StoryView/contexts/StoryContext";
import FeaturedGameLayout from "@/components/views/StoryView/layouts/FeaturedGameLayout";
import { useFormat } from "@/hooks/useFormat";
import type { FinallyPlayed } from "@/stats/collection/finallyPlayed";
import { BadgeId } from "@/types/badges";
import { Chapter } from "@/types/chapters";

const HEADLINE_MESSAGE = defineMessage({
  id: "StoryView.FinallyPlayedCard.headline",
  defaultMessage: "After a long wait, finally on the table",
});

interface FinallyPlayedCardProps {
  finallyPlayed: FinallyPlayed;
}

export default function FinallyPlayedCard({
  finallyPlayed,
}: FinallyPlayedCardProps) {
  const intl = useIntl();
  const { formatDayCount } = useFormat();
  const { getGame } = useStory();

  const { featured } = finallyPlayed;

  return (
    <FeaturedGameLayout
      headline={intl.formatMessage(HEADLINE_MESSAGE)}
      chapter={Chapter.Collection}
      badge={BadgeId.FinallyPlayed}
      kicker={
        <FormattedMessage
          id="StoryView.FinallyPlayedCard.kicker"
          defaultMessage="Late first play"
        />
      }
      game={getGame(featured.gameId)}
      fact={formatDayCount(featured.days)}
      factLabel={
        <FormattedMessage
          id="StoryView.FinallyPlayedCard.label"
          defaultMessage={
            "{minimum, select, true {or more } other {}}from buying it to the first play"
          }
          values={{ minimum: featured.isMinimum }}
        />
      }
    />
  );
}
