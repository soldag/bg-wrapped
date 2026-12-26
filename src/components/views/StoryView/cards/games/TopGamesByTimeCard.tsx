import { FormattedMessage, defineMessage, useIntl } from "react-intl";

import { useStory } from "@/components/views/StoryView/contexts/StoryContext";
import RankingLayout from "@/components/views/StoryView/layouts/RankingLayout";
import { toGameEntry } from "@/components/views/StoryView/utils/entries";
import { useFormat } from "@/hooks/useFormat";
import type { GameTime } from "@/stats/types";
import { Units } from "@/translations/messages/Units";
import { Chapter } from "@/types/chapters";

const HEADLINE_MESSAGE = defineMessage({
  id: "StoryView.TopGamesByTimeCard.headline",
  defaultMessage: "You spent the most time on these",
});

function findLongestPerPlay(games: GameTime[]): GameTime {
  return games.reduce((best, entry) =>
    entry.minutes / entry.plays > best.minutes / best.plays ? entry : best,
  );
}

interface PerPlayNoteProps {
  entry: GameTime;
}

function PerPlayNote({ entry }: PerPlayNoteProps) {
  const { getGame } = useStory();

  const minutes = entry.minutes / entry.plays;
  const name = getGame(entry.gameId).name;
  if (minutes < 60) {
    return (
      <FormattedMessage
        id="StoryView.TopGamesByTimeCard.perPlayMinutes"
        defaultMessage={
          "«{game}» took {count, plural, one {#\u00a0minute} other {#\u00a0minutes}} per play on average."
        }
        values={{ game: name, count: Math.round(minutes) }}
      />
    );
  }

  return (
    <FormattedMessage
      id="StoryView.TopGamesByTimeCard.perPlayHours"
      defaultMessage={
        "«{game}» took {count, plural, one {#\u00a0hour} other {#\u00a0hours}} per play on average."
      }
      values={{ game: name, count: Math.round((minutes / 60) * 10) / 10 }}
    />
  );
}

interface TopGamesByTimeCardProps {
  games: GameTime[];
}

export default function TopGamesByTimeCard({ games }: TopGamesByTimeCardProps) {
  const intl = useIntl();
  const { formatHours, formatHoursUnit } = useFormat();
  const { getGame } = useStory();

  return (
    <RankingLayout
      kicker={
        <FormattedMessage
          id="StoryView.TopGamesByTimeCard.kicker"
          defaultMessage="Top games by time"
        />
      }
      chapter={Chapter.Games}
      headline={intl.formatMessage(HEADLINE_MESSAGE)}
      rows={games.map((entry) =>
        toGameEntry(getGame(entry.gameId), {
          detail: (
            <FormattedMessage
              {...Units.inPlays}
              values={{ count: entry.plays }}
            />
          ),
          value: formatHours(entry.minutes),
          unit: formatHoursUnit(entry.minutes, "long"),
        }),
      )}
      note={(shownCount) => (
        <PerPlayNote entry={findLongestPerPlay(games.slice(0, shownCount))} />
      )}
    />
  );
}
