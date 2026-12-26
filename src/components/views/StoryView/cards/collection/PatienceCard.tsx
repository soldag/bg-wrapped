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

interface PlaysNoteProps {
  count: number;
}

function PlaysNote({ count }: PlaysNoteProps) {
  return count > 0 ? (
    <FormattedMessage
      id="StoryView.PatienceCard.playsSince"
      defaultMessage={
        "You've played it {count, plural, one {once} other {#\u00a0times}} since."
      }
      values={{ count }}
    />
  ) : (
    <FormattedMessage
      id="StoryView.PatienceCard.unplayed"
      defaultMessage="You just haven't played it yet."
    />
  );
}

interface PatienceCardProps {
  patience: PatienceAward;
}

export default function PatienceCard({ patience }: PatienceCardProps) {
  const intl = useIntl();
  const { formatDayCount } = useFormat();
  const { getGame } = useStory();

  const { longest, playsSince, wasPlayedBefore } = patience;
  // Only played before buying it: neither note would be true.
  const hasNote = playsSince > 0 || !wasPlayedBefore;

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
      note={hasNote && <PlaysNote count={playsSince} />}
    />
  );
}
