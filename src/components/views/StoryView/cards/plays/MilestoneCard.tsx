import { FormattedMessage, defineMessage, useIntl } from "react-intl";

import { useStory } from "@/components/views/StoryView/contexts/StoryContext";
import FeaturedGameLayout from "@/components/views/StoryView/layouts/FeaturedGameLayout";
import { useFormat } from "@/hooks/useFormat";
import type { PlayMilestone } from "@/stats/play/playMilestone";
import { Chapter } from "@/types/chapters";

const HEADLINE_MESSAGE = defineMessage({
  id: "StoryView.MilestoneCard.headline",
  defaultMessage: "A play worth celebrating",
});

interface MilestoneCardProps {
  milestone: PlayMilestone;
}

export default function MilestoneCard({ milestone }: MilestoneCardProps) {
  const intl = useIntl();
  const { formatNumber, formatDate } = useFormat();
  const { getGame } = useStory();

  return (
    <FeaturedGameLayout
      headline={intl.formatMessage(HEADLINE_MESSAGE)}
      chapter={Chapter.Plays}
      kicker={
        <FormattedMessage
          id="StoryView.MilestoneCard.kicker"
          defaultMessage="Play milestone"
        />
      }
      game={getGame(milestone.gameId)}
      fact={formatNumber(milestone.plays)}
      factLabel={
        <FormattedMessage
          id="StoryView.MilestoneCard.label"
          defaultMessage="plays logged in total by {date}"
          values={{
            date: formatDate(milestone.date, { month: "long", day: "numeric" }),
          }}
        />
      }
    />
  );
}
