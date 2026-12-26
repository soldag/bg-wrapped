import { FormattedMessage, defineMessage, useIntl } from "react-intl";

import { useStory } from "@/components/views/StoryView/contexts/StoryContext";
import BigNumberLayout from "@/components/views/StoryView/layouts/BigNumberLayout";
import { useFormat } from "@/hooks/useFormat";
import type { Keepers } from "@/stats/play/keepers";
import { Chapter } from "@/types/chapters";

const HEADLINE_MESSAGE = defineMessage<{
  count: number;
  newGames: number;
  year: number;
}>({
  id: "StoryView.KeepersCard.headline",
  defaultMessage:
    "of your {newGames, number}\u00a0new games from {year} stayed in rotation",
});

interface KeepersCardProps {
  keepers: Keepers;
}

export default function KeepersCard({ keepers }: KeepersCardProps) {
  const intl = useIntl();
  const { formatNumber } = useFormat();
  const { stats, getGame } = useStory();

  return (
    <BigNumberLayout
      chapter={Chapter.Games}
      kicker={
        <FormattedMessage
          id="StoryView.KeepersCard.kicker"
          defaultMessage="Class of {year}"
          values={{ year: stats.year - 1 }}
        />
      }
      value={formatNumber(keepers.count)}
      headline={intl.formatMessage(HEADLINE_MESSAGE, {
        count: keepers.count,
        newGames: keepers.newGames,
        year: stats.year - 1,
      })}
      note={
        <FormattedMessage
          id="StoryView.KeepersCard.note"
          defaultMessage={
            "«{game}» led the way with {plays}\u00a0plays in {year}."
          }
          values={{
            game: getGame(keepers.topGame.gameId).name,
            plays: keepers.topGame.plays,
            year: stats.year,
          }}
        />
      }
    />
  );
}
