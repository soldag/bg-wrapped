import { FormattedMessage, defineMessage, useIntl } from "react-intl";

import { useStory } from "@/components/views/StoryView/contexts/StoryContext";
import FeaturedGameLayout from "@/components/views/StoryView/layouts/FeaturedGameLayout";
import { useFormat } from "@/hooks/useFormat";
import type { LateToTheParty } from "@/stats/profile/lateToTheParty";
import { BadgeId } from "@/types/badges";
import { Chapter } from "@/types/chapters";

const HEADLINE_MESSAGE = defineMessage({
  id: "StoryView.LateToThePartyCard.headline",
  defaultMessage: "You finally got around to this game",
});

interface LateToThePartyCardProps {
  late: LateToTheParty;
}

export default function LateToThePartyCard({ late }: LateToThePartyCardProps) {
  const intl = useIntl();
  const { formatNumber } = useFormat();
  const { getGame, stats } = useStory();

  const { featured } = late;
  const yearsLate = stats.year - featured.releaseYear;

  return (
    <FeaturedGameLayout
      headline={intl.formatMessage(HEADLINE_MESSAGE)}
      chapter={Chapter.Games}
      badge={BadgeId.LateToTheParty}
      kicker={
        <FormattedMessage
          id="StoryView.LateToThePartyCard.kicker"
          defaultMessage="Late discovery"
        />
      }
      game={getGame(featured.gameId)}
      fact={formatNumber(yearsLate)}
      factLabel={
        <FormattedMessage
          id="StoryView.LateToThePartyCard.label"
          defaultMessage="{count, plural, one {year} other {years}} after its release, you played it for the first time"
          values={{ count: yearsLate }}
        />
      }
    />
  );
}
