import { FormattedMessage, defineMessage, useIntl } from "react-intl";

import { useStory } from "@/components/views/StoryView/contexts/StoryContext";
import FeaturedGameLayout from "@/components/views/StoryView/layouts/FeaturedGameLayout";
import { useFormat } from "@/hooks/useFormat";
import type { MostSocialGame } from "@/stats/social/mostSocialGame";
import { Chapter } from "@/types/chapters";

const HEADLINE_MESSAGE = defineMessage({
  id: "StoryView.MostSocialGameCard.headline",
  defaultMessage: "Won over the most people",
});

interface MostSocialGameCardProps {
  social: MostSocialGame;
}

export default function MostSocialGameCard({
  social,
}: MostSocialGameCardProps) {
  const intl = useIntl();
  const { formatNumber } = useFormat();
  const { getGame } = useStory();

  return (
    <FeaturedGameLayout
      chapter={Chapter.Social}
      kicker={
        <FormattedMessage
          id="StoryView.MostSocialGameCard.kicker"
          defaultMessage="Most social game"
        />
      }
      headline={intl.formatMessage(HEADLINE_MESSAGE)}
      game={getGame(social.gameId)}
      fact={formatNumber(social.people)}
      factLabel={
        <FormattedMessage
          id="StoryView.MostSocialGameCard.fact"
          defaultMessage="{count, plural, one {person} other {people}} played it with you"
          values={{ count: social.people }}
        />
      }
    />
  );
}
