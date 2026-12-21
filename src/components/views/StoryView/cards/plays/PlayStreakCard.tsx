import { FormattedMessage, defineMessage, useIntl } from "react-intl";

import StreakLayout from "@/components/views/StoryView/layouts/StreakLayout";
import { StreakCellKind } from "@/components/views/StoryView/utils/enums";
import { useFormat } from "@/hooks/useFormat";
import type { PlayStreak } from "@/stats/play/playStreak";
import { Chapter } from "@/types/chapters";

const HEADLINE_MESSAGE = defineMessage({
  id: "StoryView.PlayStreakCard.headline",
  defaultMessage: "days in a row with at least one play",
});

interface PlayStreakCardProps {
  streak: PlayStreak;
}

export default function PlayStreakCard({ streak }: PlayStreakCardProps) {
  const intl = useIntl();
  const { formatNumber } = useFormat();

  return (
    <StreakLayout
      chapter={Chapter.Plays}
      kicker={
        <FormattedMessage
          id="StoryView.PlayStreakCard.kicker"
          defaultMessage="Play streak"
        />
      }
      length={streak.streak.days}
      value={formatNumber(streak.streak.days)}
      headline={intl.formatMessage(HEADLINE_MESSAGE)}
      start={streak.streak.start}
      end={streak.streak.end}
      isCalendar
      cells={streak.streak.playsPerDay.map((plays) => ({
        kind: StreakCellKind.Count,
        value: `${formatNumber(plays)}×`,
      }))}
      note={
        streak.gap && (
          <FormattedMessage
            id="StoryView.PlayStreakCard.gap"
            defaultMessage="Longest dry spell: {count, plural, one {# day} other {# days}}."
            values={{ count: streak.gap.days }}
          />
        )
      }
    />
  );
}
