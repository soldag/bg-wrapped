import type { ReactNode } from "react";
import { FormattedMessage, defineMessage, useIntl } from "react-intl";

import { useStory } from "@/components/views/StoryView/contexts/StoryContext";
import BigNumberLayout from "@/components/views/StoryView/layouts/BigNumberLayout";
import { useFormat } from "@/hooks/useFormat";
import type { BusiestDay } from "@/stats/social/busiestDay";
import { Chapter } from "@/types/chapters";

const MIN_NEW_PEOPLE = 3;

const HEADLINE_MESSAGE = defineMessage<{ count: number }>({
  id: "StoryView.BusiestDayCard.headline",
  defaultMessage:
    "{count, plural, one {person} other {people}} played with you on a single day",
});

function getBusiestDayNote(
  day: BusiestDay,
  locationName: (id: number) => string,
): ReactNode {
  if (day.newPeople >= MIN_NEW_PEOPLE) {
    return (
      <FormattedMessage
        id="StoryView.BusiestDayCard.newPeople"
        defaultMessage="You met {count} of them for the first time that day."
        values={{ count: day.newPeople }}
      />
    );
  }

  if (day.locationId !== undefined) {
    return (
      <FormattedMessage
        id="StoryView.BusiestDayCard.location"
        defaultMessage="All plays took place in the same spot: {location}."
        values={{ location: locationName(day.locationId) }}
      />
    );
  }

  if (day.plays < 2) {
    return undefined;
  }

  return (
    <FormattedMessage
      id="StoryView.BusiestDayCard.variety"
      defaultMessage="{games, plural, one {Always the same game: that must be love} other {# different games: it never got boring}}."
      values={{ games: day.games }}
    />
  );
}

interface BusiestDayCardProps {
  day: BusiestDay;
}

export default function BusiestDayCard({ day }: BusiestDayCardProps) {
  const intl = useIntl();
  const { formatNumber, formatDate } = useFormat();
  const { getLocationName } = useStory();

  return (
    <BigNumberLayout
      chapter={Chapter.Social}
      kicker={
        <FormattedMessage
          id="StoryView.BusiestDayCard.kicker"
          defaultMessage="Busiest day"
        />
      }
      value={formatNumber(day.people)}
      headline={intl.formatMessage(HEADLINE_MESSAGE, { count: day.people })}
      subtitle={
        <FormattedMessage
          id="StoryView.BusiestDayCard.subtitle"
          defaultMessage="That was on {date}, across {plays, plural, one {# play} other {# plays}}."
          values={{
            date: formatDate(day.date, {
              weekday: "long",
              month: "long",
              day: "numeric",
            }),
            plays: day.plays,
          }}
        />
      }
      note={getBusiestDayNote(day, getLocationName)}
    />
  );
}
