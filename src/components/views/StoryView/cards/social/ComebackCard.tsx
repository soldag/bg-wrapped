import { FormattedMessage, defineMessage, useIntl } from "react-intl";

import Timeline from "@/components/common/Timeline";
import { useStory } from "@/components/views/StoryView/contexts/StoryContext";
import FeaturedPersonLayout from "@/components/views/StoryView/layouts/FeaturedPersonLayout";
import { useFormat } from "@/hooks/useFormat";
import type { Comeback } from "@/stats/social/comeback";
import { BadgeId } from "@/types/badges";
import { Chapter } from "@/types/chapters";

const HEADLINE_MESSAGE = defineMessage({
  id: "StoryView.ComebackCard.headline",
  defaultMessage: "Back at the game table together",
});

interface ComebackCardProps {
  comeback: Comeback;
}

export default function ComebackCard({ comeback }: ComebackCardProps) {
  const intl = useIntl();
  const { formatDayCount } = useFormat();
  const { getPlayer, getGame } = useStory();

  return (
    <FeaturedPersonLayout
      chapter={Chapter.Social}
      badge={BadgeId.Comeback}
      kicker={
        <FormattedMessage
          id="StoryView.ComebackCard.kicker"
          defaultMessage="Reunion"
        />
      }
      headline={intl.formatMessage(HEADLINE_MESSAGE)}
      name={getPlayer(comeback.playerId).name}
      note={
        <FormattedMessage
          id="StoryView.ComebackCard.note"
          defaultMessage="«{game}» brought you back to the same table."
          values={{ game: getGame(comeback.reunionGameId).name }}
        />
      }
      panel={
        <Timeline
          label={
            <FormattedMessage
              id="StoryView.ComebackCard.gap"
              defaultMessage="{span} between two games together"
              values={{ span: formatDayCount(comeback.gapDays) }}
            />
          }
          start={comeback.previousDate}
          end={comeback.reunionDate}
        />
      }
    />
  );
}
