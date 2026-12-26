import { FormattedMessage, defineMessage, useIntl } from "react-intl";

import Timeline from "@/components/common/Timeline";
import { useStory } from "@/components/views/StoryView/contexts/StoryContext";
import FeaturedPersonLayout from "@/components/views/StoryView/layouts/FeaturedPersonLayout";
import type { StandingDate } from "@/stats/social/standingDate";
import { Chapter } from "@/types/chapters";

const HEADLINE_MESSAGE = defineMessage({
  id: "StoryView.StandingDateCard.headline",
  defaultMessage: "You two played every week",
});

interface StandingDateCardProps {
  standingDate: StandingDate;
}

export default function StandingDateCard({
  standingDate,
}: StandingDateCardProps) {
  const intl = useIntl();
  const { getPlayer } = useStory();

  return (
    <FeaturedPersonLayout
      chapter={Chapter.Social}
      kicker={
        <FormattedMessage
          id="StoryView.StandingDateCard.kicker"
          defaultMessage="Week after week"
        />
      }
      headline={intl.formatMessage(HEADLINE_MESSAGE)}
      name={getPlayer(standingDate.playerId).name}
      note={
        <FormattedMessage
          id="StoryView.StandingDateCard.note"
          defaultMessage={
            "In that time, you played together {plays, number}\u00a0times."
          }
          values={{ plays: standingDate.plays }}
        />
      }
      panel={
        <Timeline
          label={
            <FormattedMessage
              id="StoryView.StandingDateCard.weeks"
              defaultMessage={
                "{weeks}\u00a0weeks in a row with at least one play"
              }
              values={{ weeks: standingDate.weeks }}
            />
          }
          start={standingDate.start}
          end={standingDate.end}
        />
      }
    />
  );
}
