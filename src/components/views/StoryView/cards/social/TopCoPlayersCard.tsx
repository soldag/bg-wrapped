import { FormattedMessage, defineMessage, useIntl } from "react-intl";

import type { ListEntry } from "@/components/views/StoryView/components/card/ListRow";
import { useStory } from "@/components/views/StoryView/contexts/StoryContext";
import RankingLayout from "@/components/views/StoryView/layouts/RankingLayout";
import { MoreKind } from "@/components/views/StoryView/utils/enums";
import { useFormat } from "@/hooks/useFormat";
import type { CoPlayer, CoPlayers } from "@/stats/social/coPlayers";
import { Units } from "@/translations/messages/Units";
import { Chapter } from "@/types/chapters";

const MAX_ROWS = 5;

const HEADLINE_MESSAGE = defineMessage({
  id: "StoryView.TopCoPlayersCard.headline",
  defaultMessage: "The people you played with most",
});

interface TopCoPlayersCardProps {
  coPlayers: CoPlayers;
}

export default function TopCoPlayersCard({ coPlayers }: TopCoPlayersCardProps) {
  const intl = useIntl();
  const { formatNumber, formatHours, formatHoursUnit } = useFormat();
  const { getPlayer, getGame } = useStory();

  const topName = getPlayer(coPlayers.ranking[0].playerId).name;

  function toRow(entry: CoPlayer): ListEntry {
    const title = getPlayer(entry.playerId).name;
    if (!coPlayers.isByTime) {
      return {
        key: entry.playerId,
        title,
        value: formatNumber(entry.plays),
        unit: (
          <FormattedMessage {...Units.plays} values={{ count: entry.plays }} />
        ),
      };
    }

    return {
      key: entry.playerId,
      title,
      detail: (
        <FormattedMessage
          id="StoryView.TopCoPlayersCard.playsDetail"
          defaultMessage="in {count, plural, one {# play} other {# plays}}"
          values={{ count: entry.plays }}
        />
      ),
      value: formatHours(entry.minutes),
      unit: formatHoursUnit(entry.minutes, "long"),
    };
  }

  const rows = coPlayers.ranking.slice(0, MAX_ROWS);

  const note =
    coPlayers.outweighedThroughPlace !== undefined ? (
      <FormattedMessage
        id="StoryView.TopCoPlayersCard.noteBeats"
        defaultMessage="You spent more time with {name} than with places 2 to {place} combined."
        values={{ name: topName, place: coPlayers.outweighedThroughPlace }}
      />
    ) : (
      <FormattedMessage
        id="StoryView.TopCoPlayersCard.noteTopGame"
        defaultMessage="With {name}, you played «{game}» the most."
        values={{ name: topName, game: getGame(coPlayers.topGameId).name }}
      />
    );

  return (
    <RankingLayout
      kicker={
        <FormattedMessage
          id="StoryView.TopCoPlayersCard.kicker"
          defaultMessage="Top co-players"
        />
      }
      chapter={Chapter.Social}
      headline={intl.formatMessage(HEADLINE_MESSAGE)}
      rows={rows.map(toRow)}
      more={coPlayers.distinct - rows.length}
      moreKind={MoreKind.Person}
      note={note}
    />
  );
}
