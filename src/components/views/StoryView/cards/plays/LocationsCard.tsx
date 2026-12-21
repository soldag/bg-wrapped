import { FormattedMessage, defineMessage, useIntl } from "react-intl";

import { useStory } from "@/components/views/StoryView/contexts/StoryContext";
import RankingLayout from "@/components/views/StoryView/layouts/RankingLayout";
import { useFormat } from "@/hooks/useFormat";
import type { LocationCount } from "@/stats/play/locations";
import { Units } from "@/translations/messages/Units";
import { Chapter } from "@/types/chapters";

const FEW_PLACES = 3;
const MANY_PLACES = 10;

const HEADLINE_MESSAGE = defineMessage({
  id: "StoryView.LocationsCard.headline",
  defaultMessage: "Where you played",
});

interface TotalNoteProps {
  count: number;
}

function TotalNote({ count }: TotalNoteProps) {
  if (count <= FEW_PLACES) {
    return (
      <FormattedMessage
        id="StoryView.LocationsCard.totalFew"
        defaultMessage="You played at {count, plural, one {# place} other {# different places}} this year. You know where it's cozy."
        values={{ count }}
      />
    );
  }

  if (count < MANY_PLACES) {
    return (
      <FormattedMessage
        id="StoryView.LocationsCard.totalSome"
        defaultMessage="You played at {count, plural, one {# place} other {# different places}} this year. You sure get around!"
        values={{ count }}
      />
    );
  }

  return (
    <FormattedMessage
      id="StoryView.LocationsCard.totalMany"
      defaultMessage="You played at {count, plural, one {# place} other {# different places}} this year. Do you even have a home?"
      values={{ count }}
    />
  );
}

interface LocationsCardProps {
  locations: LocationCount[];
}

export default function LocationsCard({ locations }: LocationsCardProps) {
  const intl = useIntl();
  const { formatNumber } = useFormat();
  const { getLocationName } = useStory();

  return (
    <RankingLayout
      kicker={
        <FormattedMessage
          id="StoryView.LocationsCard.kicker"
          defaultMessage="Locations"
        />
      }
      chapter={Chapter.Plays}
      headline={intl.formatMessage(HEADLINE_MESSAGE)}
      rows={locations.slice(0, 5).map((entry) => ({
        key: entry.locationId,
        title: getLocationName(entry.locationId),
        detail: (
          <FormattedMessage
            id="StoryView.LocationsCard.days"
            defaultMessage="on {count, plural, one {# day} other {# days}}"
            values={{ count: entry.days }}
          />
        ),
        value: formatNumber(entry.plays),
        unit: (
          <FormattedMessage {...Units.plays} values={{ count: entry.plays }} />
        ),
      }))}
      note={<TotalNote count={locations.length} />}
    />
  );
}
