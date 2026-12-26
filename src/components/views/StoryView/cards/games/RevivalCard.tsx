import { FormattedMessage, defineMessage, useIntl } from "react-intl";

import Timeline from "@/components/common/Timeline";
import { useStory } from "@/components/views/StoryView/contexts/StoryContext";
import FeaturedGameLayout from "@/components/views/StoryView/layouts/FeaturedGameLayout";
import { useFormat } from "@/hooks/useFormat";
import type { Revival } from "@/stats/profile/revival";
import { Chapter } from "@/types/chapters";

const HEADLINE_MESSAGE = defineMessage({
  id: "StoryView.RevivalCard.headline",
  defaultMessage: "Played again after a long time",
});

interface RevivalCardProps {
  revival: Revival;
}

export default function RevivalCard({ revival }: RevivalCardProps) {
  const intl = useIntl();
  const { formatDayCount } = useFormat();
  const { getGame } = useStory();

  return (
    <FeaturedGameLayout
      headline={intl.formatMessage(HEADLINE_MESSAGE)}
      chapter={Chapter.Games}
      kicker={
        <FormattedMessage
          id="StoryView.RevivalCard.kicker"
          defaultMessage="Rediscovered"
        />
      }
      game={getGame(revival.gameId)}
      note={
        revival.otherGames > 0 && (
          <FormattedMessage
            id="StoryView.RevivalCard.note"
            defaultMessage={
              "In the meantime, you played {count, plural, one {#\u00a0other game} other {#\u00a0other games}}."
            }
            values={{ count: revival.otherGames }}
          />
        )
      }
      panel={
        <Timeline
          label={
            <FormattedMessage
              id="StoryView.RevivalCard.gap"
              defaultMessage="{span} without touching this game"
              values={{ span: formatDayCount(revival.gapDays) }}
            />
          }
          start={revival.lastBefore}
          end={revival.revived}
        />
      }
    />
  );
}
