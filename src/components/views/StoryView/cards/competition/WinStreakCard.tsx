import { FormattedMessage, defineMessage, useIntl } from "react-intl";

import { useStory } from "@/components/views/StoryView/contexts/StoryContext";
import StreakLayout from "@/components/views/StoryView/layouts/StreakLayout";
import { StreakCellKind } from "@/components/views/StoryView/utils/enums";
import { useFormat } from "@/hooks/useFormat";
import type { WinStreak } from "@/stats/competition/streaks";
import { Chapter } from "@/types/chapters";

const HEADLINE_MESSAGE = defineMessage({
  id: "StoryView.WinStreakCard.headline",
  defaultMessage: "wins in a row, your longest streak",
});

interface StreakEndNoteProps {
  endedBy: WinStreak["endedBy"];
}

function StreakEndNote({ endedBy }: StreakEndNoteProps) {
  const intl = useIntl();
  const { stats, getGame, getPlayer } = useStory();

  if (!endedBy) {
    return (
      <FormattedMessage
        id="StoryView.WinStreakCard.unbroken"
        defaultMessage="Nobody broke this streak in {year}."
        values={{ year: stats.year }}
      />
    );
  }

  const game = getGame(endedBy.gameId).name;
  if (endedBy.isCoop) {
    return (
      <FormattedMessage
        id="StoryView.WinStreakCard.endedByCoop"
        defaultMessage="Then you lost to «{game}» together."
        values={{ game }}
      />
    );
  }

  const names = endedBy.playerIds.map((id) => getPlayer(id).name);
  if (names.length > 0) {
    return (
      <FormattedMessage
        id="StoryView.WinStreakCard.endedBy"
        defaultMessage="Then {names} came along and beat you at «{game}»."
        values={{ names: intl.formatList(names), count: names.length, game }}
      />
    );
  }

  return (
    <FormattedMessage
      id="StoryView.WinStreakCard.endedByLoss"
      defaultMessage="Then you lost at «{game}»."
      values={{ game }}
    />
  );
}

interface WinStreakCardProps {
  streak: WinStreak;
  /** Length of the longest losing streak that ended with a win. */
  endedLosses?: number;
}

export default function WinStreakCard({
  streak,
  endedLosses = 0,
}: WinStreakCardProps) {
  const intl = useIntl();
  const { formatNumber } = useFormat();
  const { getGame } = useStory();

  return (
    <StreakLayout
      chapter={Chapter.Competition}
      kicker={
        <FormattedMessage
          id="StoryView.WinStreakCard.kicker"
          defaultMessage="Longest win streak"
        />
      }
      length={streak.length}
      value={formatNumber(streak.length)}
      headline={intl.formatMessage(HEADLINE_MESSAGE)}
      start={streak.start}
      end={streak.end}
      cells={streak.gameIds.map((gameId) => ({
        kind: StreakCellKind.Game,
        game: getGame(gameId),
      }))}
      note={
        endedLosses >= streak.length ? (
          <FormattedMessage
            id="StoryView.WinStreakCard.losses"
            defaultMessage={
              "There was also a streak of {count}\u00a0losses. It ended with a win."
            }
            values={{ count: endedLosses }}
          />
        ) : (
          <StreakEndNote endedBy={streak.endedBy} />
        )
      }
    />
  );
}
