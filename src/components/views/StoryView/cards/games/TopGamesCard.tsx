import { FormattedMessage, defineMessage, useIntl } from "react-intl";

import { useStory } from "@/components/views/StoryView/contexts/StoryContext";
import RankingLayout from "@/components/views/StoryView/layouts/RankingLayout";
import { toGameEntry } from "@/components/views/StoryView/utils/entries";
import { useFormat } from "@/hooks/useFormat";
import type { GameCount } from "@/stats/types";
import { Units } from "@/translations/messages/Units";
import { Chapter } from "@/types/chapters";

/** Shares from here on round to 100%. */
const FULL_SHARE = 0.995;

function getPlayCount(games: GameCount[]): number {
  return games.reduce((sum, entry) => sum + entry.plays, 0);
}

const HEADLINE_MESSAGE = defineMessage({
  id: "StoryView.TopGamesCard.headline",
  defaultMessage: "You played these games most often",
});

interface ShareNoteProps {
  games: GameCount[];
  totalPlays: number;
}

function ShareNote({ games, totalPlays }: ShareNoteProps) {
  const { formatPercent } = useFormat();

  return (
    <FormattedMessage
      id="StoryView.TopGamesCard.note"
      defaultMessage={
        "Together, these {count}\u00a0games make up {share} of your plays."
      }
      values={{
        count: games.length,
        share: formatPercent(getPlayCount(games) / totalPlays),
      }}
    />
  );
}

interface TopGamesCardProps {
  games: GameCount[];
  totalPlays?: number;
}

export default function TopGamesCard({ games, totalPlays }: TopGamesCardProps) {
  const intl = useIntl();
  const { formatNumber } = useFormat();
  const { getGame } = useStory();

  return (
    <RankingLayout
      kicker={
        <FormattedMessage
          id="StoryView.TopGamesCard.kicker"
          defaultMessage="Top games by plays"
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
      note={(shownCount) => {
        const shown = games.slice(0, shownCount);
        return (
          totalPlays !== undefined &&
          getPlayCount(shown) / totalPlays < FULL_SHARE && (
            <ShareNote games={shown} totalPlays={totalPlays} />
          )
        );
      }}
    />
  );
}
