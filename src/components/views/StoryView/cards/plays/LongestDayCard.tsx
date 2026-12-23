import { FormattedMessage, defineMessage, useIntl } from "react-intl";

import { useStory } from "@/components/views/StoryView/contexts/StoryContext";
import BigNumberLayout from "@/components/views/StoryView/layouts/BigNumberLayout";
import { useFormat } from "@/hooks/useFormat";
import type { LongestDay } from "@/stats/play/longestDay";
import { Chapter } from "@/types/chapters";
import { toHours } from "@/utils/hours";

const COMPARISON_FROM_HOURS = 8;
const SIMILAR_DAYS_BELOW = 1.5;

const HEADLINE_MESSAGE = defineMessage<{ count: number; date: string }>({
  id: "StoryView.LongestDayCard.headline",
  defaultMessage:
    "{count, plural, one {hour of play} other {hours of play}} made {date} your record day",
});

interface DayNoteProps {
  day: LongestDay;
}

function DayNote({ day }: DayNoteProps) {
  const { getGame } = useStory();
  const { formatHours, formatNumber } = useFormat();

  const [top] = day.games;
  if (day.games.length === 1) {
    return (
      <FormattedMessage
        id="StoryView.LongestDayCard.onlyGame"
        defaultMessage="«{game}» from start to finish."
        values={{ game: getGame(top.gameId).name }}
      />
    );
  }

  if (top.minutes > day.minutes / 2) {
    return (
      <FormattedMessage
        id="StoryView.LongestDayCard.mainGame"
        defaultMessage="{count, plural, one {{hours} hour} other {{hours} hours}} of it went to «{game}» alone."
        values={{
          count: toHours(top.minutes),
          hours: formatHours(top.minutes),
          game: getGame(top.gameId).name,
        }}
      />
    );
  }

  const hours = day.minutes / 60;
  if (hours >= 12) {
    return (
      <FormattedMessage
        id="StoryView.LongestDayCard.halfDay"
        defaultMessage="Half a day. At least."
      />
    );
  }

  if (hours >= 10) {
    return (
      <FormattedMessage
        id="StoryView.LongestDayCard.flight"
        defaultMessage="Longer than a flight across the Atlantic."
      />
    );
  }

  if (hours >= COMPARISON_FROM_HOURS) {
    return (
      <FormattedMessage
        id="StoryView.LongestDayCard.workday"
        defaultMessage="Longer than a workday, only more fun."
      />
    );
  }

  const ratio = day.minutes / day.averageMinutes;
  if (ratio < SIMILAR_DAYS_BELOW) {
    return (
      <FormattedMessage
        id="StoryView.LongestDayCard.similar"
        defaultMessage="Your game days are remarkably even in length."
      />
    );
  }

  return (
    <FormattedMessage
      id="StoryView.LongestDayCard.average"
      defaultMessage="{ratio}× as long as your average game day."
      values={{ ratio: formatNumber(ratio, 1) }}
    />
  );
}

interface LongestDayCardProps {
  day: LongestDay;
}

export default function LongestDayCard({ day }: LongestDayCardProps) {
  const intl = useIntl();
  const { formatDate, formatHours } = useFormat();

  const longDate = formatDate(day.date, { month: "long", day: "numeric" });

  return (
    <BigNumberLayout
      chapter={Chapter.Plays}
      kicker={
        <FormattedMessage
          id="StoryView.LongestDayCard.kicker"
          defaultMessage="Longest day"
        />
      }
      value={formatHours(day.minutes)}
      headline={intl.formatMessage(HEADLINE_MESSAGE, {
        count: toHours(day.minutes),
        date: longDate,
      })}
      note={<DayNote day={day} />}
    />
  );
}
