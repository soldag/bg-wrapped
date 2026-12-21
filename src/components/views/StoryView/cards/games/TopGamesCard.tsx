import { FormattedMessage, defineMessage, useIntl } from "react-intl";

import { useStory } from "@/components/views/StoryView/contexts/StoryContext";
import RankingLayout from "@/components/views/StoryView/layouts/RankingLayout";
import { toGameEntry } from "@/components/views/StoryView/utils/entries";
import { useFormat } from "@/hooks/useFormat";
import type { GameCount } from "@/stats/types";
import { Units } from "@/translations/messages/Units";
import { Chapter } from "@/types/chapters";

const HEADLINE_MESSAGE = defineMessage({
  id: "StoryView.TopGamesCard.headline",
  defaultMessage: "The games that hit the table most",
});

interface TopGamesCardProps {
  games: GameCount[];
  totalPlays?: number;
}

export default function TopGamesCard({ games, totalPlays }: TopGamesCardProps) {
  const intl = useIntl();
  const { formatNumber, formatPercent } = useFormat();
  const { getGame } = useStory();

  const topPlays = games.reduce((sum, entry) => sum + entry.plays, 0);

  return (
    <RankingLayout
      kicker={
        <FormattedMessage
          id="StoryView.TopGamesCard.kicker"
          defaultMessage="Top games"
        />
      }
      chapter={Chapter.Games}
      headline={intl.formatMessage(HEADLINE_MESSAGE)}
      rows={games.map((entry) =>
        toGameEntry(getGame(entry.gameId), {
          value: formatNumber(entry.plays),
          unit: (
            <FormattedMessage
              {...Units.plays}
              values={{ count: entry.plays }}
            />
          ),
        }),
      )}
      note={
        totalPlays !== undefined &&
        totalPlays > 0 && (
          <FormattedMessage
            id="StoryView.TopGamesCard.note"
            defaultMessage="Your top {count} make up {share} of all your plays."
            values={{
              count: games.length,
              share: formatPercent(topPlays / totalPlays),
            }}
          />
        )
      }
    />
  );
}
