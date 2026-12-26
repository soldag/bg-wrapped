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
    "{count, plural, one {hour} other {hours}} made up your longest game day, {date}",
});

interface DayNoteProps {
  day: LongestDay;
}

function DayNote({ day }: DayNoteProps) {
  const { getGame } = useStory();
  const { formatHours } = useFormat();

  const [top] = day.games;
  if (day.games.length === 1) {
    return (
      <FormattedMessage
        id="StoryView.LongestDayCard.onlyGame"
        defaultMessage="Only «{game}» made it to the table that day."
        values={{ game: getGame(top.gameId).name }}
      />
    );
  }

  if (top.minutes > day.minutes / 2) {
    return (
      <FormattedMessage
        id="StoryView.LongestDayCard.mainGame"
        defaultMessage="«{game}» was on the table for more than half of the time."
        values={{ game: getGame(top.gameId).name }}
      />
    );
  }

  const hours = day.minutes / 60;
  if (hours >= 12) {
    return (
      <FormattedMessage
        id="StoryView.LongestDayCard.halfDay"
        defaultMessage="You spent half the day at the table."
      />
    );
  }

  if (hours >= 10) {
    return (
      <FormattedMessage
        id="StoryView.LongestDayCard.weekend"
        defaultMessage="Others don't get that much play time in a whole weekend."
      />
    );
  }

  if (hours >= COMPARISON_FROM_HOURS) {
    return (
      <FormattedMessage
        id="StoryView.LongestDayCard.workday"
        defaultMessage="At the office, you'd have logged overtime for that."
      />
    );
  }

  const ratio = day.minutes / day.averageMinutes;
  if (ratio < SIMILAR_DAYS_BELOW) {
    return (
      <FormattedMessage
        id="StoryView.LongestDayCard.similar"
        defaultMessage="For you, that was almost a normal game day."
      />
    );
  }

  return (
    <FormattedMessage
      id="StoryView.LongestDayCard.average"
      defaultMessage={
        "Your average game day lasts {count, plural, one {{hours}\u00a0hour} other {{hours}\u00a0hours}}."
      }
      values={{
        count: toHours(day.averageMinutes),
        hours: formatHours(day.averageMinutes),
      }}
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
