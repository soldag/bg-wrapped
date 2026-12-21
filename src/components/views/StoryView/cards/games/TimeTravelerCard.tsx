import { FormattedMessage, defineMessage, useIntl } from "react-intl";

import { useStory } from "@/components/views/StoryView/contexts/StoryContext";
import FeaturedGameLayout from "@/components/views/StoryView/layouts/FeaturedGameLayout";
import { useFormat } from "@/hooks/useFormat";
import type { TimeTraveler } from "@/stats/profile/timeTraveler";
import { Chapter } from "@/types/chapters";

const HEADLINE_MESSAGE = defineMessage({
  id: "StoryView.TimeTravelerCard.headline",
  defaultMessage: "Your furthest trip back in time",
});

interface TimeTravelerCardProps {
  timeTraveler: TimeTraveler;
}

export default function TimeTravelerCard({
  timeTraveler,
}: TimeTravelerCardProps) {
  const intl = useIntl();
  const { formatYears } = useFormat();
  const { getGame } = useStory();

  const { oldest } = timeTraveler;

  return (
    <FeaturedGameLayout
      headline={intl.formatMessage(HEADLINE_MESSAGE)}
      chapter={Chapter.Games}
      kicker={
        <FormattedMessage
          id="StoryView.TimeTravelerCard.kicker"
          defaultMessage="Oldest game"
        />
      }
      game={getGame(oldest.gameId)}
      fact={formatYears(oldest.years)}
      factLabel={
        <FormattedMessage
          id="StoryView.TimeTravelerCard.label"
          defaultMessage="since its release"
        />
      }
    />
  );
}
