import { FormattedMessage, defineMessage, useIntl } from "react-intl";

import type { ListEntry } from "@/components/views/StoryView/components/card/ListRow";
import { useStory } from "@/components/views/StoryView/contexts/StoryContext";
import RankingLayout from "@/components/views/StoryView/layouts/RankingLayout";
import { useFormat } from "@/hooks/useFormat";
import type { LocationCount, Locations } from "@/stats/play/locations";
import { Units } from "@/translations/messages/Units";
import { Chapter } from "@/types/chapters";

const MAX_ROWS = 5;

const HEADLINE_MESSAGE = defineMessage({
  id: "StoryView.LocationsCard.headline",
  defaultMessage: "You played here the most",
});

interface LocationsCardProps {
  locations: Locations;
}

export default function LocationsCard({ locations }: LocationsCardProps) {
  const intl = useIntl();
  const { formatNumber, formatHours, formatHoursUnit } = useFormat();
  const { getLocationName } = useStory();

  function toRow(entry: LocationCount): ListEntry {
    const title = getLocationName(entry.locationId);
    if (!locations.isByTime) {
      return {
        key: entry.locationId,
        title,
        detail: (
          <FormattedMessage
            id="StoryView.LocationsCard.days"
            defaultMessage={
              "on {count, plural, one {#\u00a0day} other {#\u00a0days}}"
            }
            values={{ count: entry.days }}
          />
        ),
        value: formatNumber(entry.plays),
        unit: (
          <FormattedMessage {...Units.plays} values={{ count: entry.plays }} />
        ),
      };
    }

    return {
      key: entry.locationId,
      title,
      detail: (
        <FormattedMessage
          id="StoryView.LocationsCard.playsAndDays"
          defaultMessage={
            "{plays, plural, one {#\u00a0play} other {#\u00a0plays}} on {days, plural, one {#\u00a0day} other {#\u00a0days}}"
          }
          values={{ plays: entry.plays, days: entry.days }}
        />
      ),
      value: formatHours(entry.minutes),
      unit: formatHoursUnit(entry.minutes, "long"),
    };
  }

  return (
    <RankingLayout
      kicker={
        <FormattedMessage
          id="StoryView.LocationsCard.kicker"
          defaultMessage="Top locations"
        />
      }
      chapter={Chapter.Plays}
      headline={intl.formatMessage(HEADLINE_MESSAGE)}
      rows={locations.ranking.slice(0, MAX_ROWS).map(toRow)}
    />
  );
}
