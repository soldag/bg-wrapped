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
  gameName: (id: number) => string,
): ReactNode {
  if (day.newPeople >= MIN_NEW_PEOPLE) {
    return (
      <FormattedMessage
        id="StoryView.BusiestDayCard.newPeople"
        defaultMessage={
          "{count}\u00a0of them played with you for the first time that day."
        }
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

  if (day.gameId !== undefined) {
    return (
      <FormattedMessage
        id="StoryView.BusiestDayCard.oneGame"
        defaultMessage="Only «{game}» hit the table."
        values={{ game: gameName(day.gameId) }}
      />
    );
  }

  return (
    <FormattedMessage
      id="StoryView.BusiestDayCard.variety"
      defaultMessage={"{games}\u00a0different games hit the table."}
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
  const { getLocationName, getGame } = useStory();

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
          defaultMessage={
            "That was on {date}, over {plays, plural, one {a single play} other {#\u00a0plays in total}}."
          }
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
      note={getBusiestDayNote(day, getLocationName, (id) => getGame(id).name)}
    />
  );
}
