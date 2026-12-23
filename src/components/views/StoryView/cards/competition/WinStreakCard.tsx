import { FormattedMessage, defineMessage, useIntl } from "react-intl";

import { useStory } from "@/components/views/StoryView/contexts/StoryContext";
import StreakLayout from "@/components/views/StoryView/layouts/StreakLayout";
import { StreakCellKind } from "@/components/views/StoryView/utils/enums";
import { useFormat } from "@/hooks/useFormat";
import type { WinStreak } from "@/stats/competition/streaks";
import { Chapter } from "@/types/chapters";

const HEADLINE_MESSAGE = defineMessage({
  id: "StoryView.WinStreakCard.headline",
  defaultMessage: "wins in a row",
});

interface StreakEndNoteProps {
  endedBy: WinStreak["endedBy"];
}

function StreakEndNote({ endedBy }: StreakEndNoteProps) {
  const intl = useIntl();
  const { getGame, getPlayer } = useStory();

  if (!endedBy) {
    return (
      <FormattedMessage
        id="StoryView.WinStreakCard.unbroken"
        defaultMessage="Nobody stopped you after that."
      />
    );
  }

  const game = getGame(endedBy.gameId).name;
  if (endedBy.isCoop) {
    return (
      <FormattedMessage
        id="StoryView.WinStreakCard.endedByCoop"
        defaultMessage="A co-op loss at «{game}» ended the streak."
        values={{ game }}
      />
    );
  }

  const names = endedBy.playerIds.map((id) => getPlayer(id).name);
  if (names.length > 0) {
    return (
      <FormattedMessage
        id="StoryView.WinStreakCard.endedBy"
        defaultMessage="{names} ended the streak at «{game}»."
        values={{ names: intl.formatList(names), count: names.length, game }}
      />
    );
  }

  return (
    <FormattedMessage
      id="StoryView.WinStreakCard.endedByLoss"
      defaultMessage="A loss at «{game}» ended the streak."
      values={{ game }}
    />
  );
}

interface WinStreakCardProps {
  streak: WinStreak;
}

export default function WinStreakCard({ streak }: WinStreakCardProps) {
  const intl = useIntl();
  const { formatNumber } = useFormat();
  const { getGame } = useStory();

  return (
    <StreakLayout
      chapter={Chapter.Competition}
      kicker={
        <FormattedMessage
          id="StoryView.WinStreakCard.kicker"
          defaultMessage="Win streak"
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
      note={<StreakEndNote endedBy={streak.endedBy} />}
    />
  );
}
