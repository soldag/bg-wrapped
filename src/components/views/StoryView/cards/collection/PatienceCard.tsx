import { FormattedMessage, defineMessage, useIntl } from "react-intl";

import { useStory } from "@/components/views/StoryView/contexts/StoryContext";
import FeaturedGameLayout from "@/components/views/StoryView/layouts/FeaturedGameLayout";
import { useFormat } from "@/hooks/useFormat";
import type { PatienceAward } from "@/stats/collection/buyingHabits";
import { BadgeId } from "@/types/badges";
import { Chapter } from "@/types/chapters";

const HEADLINE_MESSAGE = defineMessage({
  id: "StoryView.PatienceCard.headline",
  defaultMessage: "The long wait is over",
});

interface PatienceCardProps {
  patience: PatienceAward;
}

export default function PatienceCard({ patience }: PatienceCardProps) {
  const intl = useIntl();
  const { formatDayCount } = useFormat();
  const { getGame } = useStory();

  const { longest } = patience;

  return (
    <FeaturedGameLayout
      headline={intl.formatMessage(HEADLINE_MESSAGE)}
      chapter={Chapter.Collection}
      badge={BadgeId.PatienceAward}
      kicker={
        <FormattedMessage
          id="StoryView.PatienceCard.kicker"
          defaultMessage="Longest wait"
        />
      }
      game={getGame(longest.gameId)}
      fact={formatDayCount(longest.days)}
      factLabel={
        <FormattedMessage
          id="StoryView.PatienceCard.label"
          defaultMessage="on your wishlist"
        />
      }
    />
  );
}
