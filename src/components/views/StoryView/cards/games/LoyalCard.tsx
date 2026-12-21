import { FormattedMessage, defineMessage, useIntl } from "react-intl";

import { useStory } from "@/components/views/StoryView/contexts/StoryContext";
import FeaturedGameLayout from "@/components/views/StoryView/layouts/FeaturedGameLayout";
import { useFormat } from "@/hooks/useFormat";
import type { Loyal } from "@/stats/profile/loyal";
import { Chapter } from "@/types/chapters";

const HEADLINE_MESSAGE = defineMessage({
  id: "StoryView.LoyalCard.headline",
  defaultMessage: "The game that stayed with you all year",
});

interface LoyalCardProps {
  loyal: Loyal;
}

export default function LoyalCard({ loyal }: LoyalCardProps) {
  const intl = useIntl();
  const { formatNumber } = useFormat();
  const { getGame } = useStory();

  return (
    <FeaturedGameLayout
      headline={intl.formatMessage(HEADLINE_MESSAGE)}
      chapter={Chapter.Games}
      kicker={
        <FormattedMessage
          id="StoryView.LoyalCard.kicker"
          defaultMessage="Most regular game"
        />
      }
      game={getGame(loyal.gameId)}
      fact={formatNumber(loyal.months)}
      factLabel={
        <FormattedMessage
          id="StoryView.LoyalCard.label"
          defaultMessage="{count, plural, one {month} other {months}} with at least one play"
          values={{ count: loyal.months }}
        />
      }
    />
  );
}
