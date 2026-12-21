import { FormattedMessage, defineMessage, useIntl } from "react-intl";

import { useStory } from "@/components/views/StoryView/contexts/StoryContext";
import FeaturedGameLayout from "@/components/views/StoryView/layouts/FeaturedGameLayout";
import { useFormat } from "@/hooks/useFormat";
import type { Marathon } from "@/stats/profile/marathon";
import { Chapter } from "@/types/chapters";

const HEADLINE_MESSAGE = defineMessage({
  id: "StoryView.MarathonCard.headline",
  defaultMessage: "The play that just wouldn't end",
});

interface MarathonCardProps {
  marathon: Marathon;
}

export default function MarathonCard({ marathon }: MarathonCardProps) {
  const intl = useIntl();
  const { formatDate, formatDuration } = useFormat();
  const { getGame } = useStory();

  return (
    <FeaturedGameLayout
      headline={intl.formatMessage(HEADLINE_MESSAGE)}
      chapter={Chapter.Plays}
      kicker={
        <FormattedMessage
          id="StoryView.MarathonCard.kicker"
          defaultMessage="Longest play"
        />
      }
      game={getGame(marathon.gameId)}
      fact={formatDuration(marathon.minutes)}
      factLabel={
        <FormattedMessage
          id="StoryView.MarathonCard.label"
          defaultMessage="on {date}"
          values={{
            date: formatDate(marathon.date, { month: "long", day: "numeric" }),
          }}
        />
      }
    />
  );
}
