import { FormattedMessage, defineMessage, useIntl } from "react-intl";

import { useStory } from "@/components/views/StoryView/contexts/StoryContext";
import RankingLayout from "@/components/views/StoryView/layouts/RankingLayout";
import { toGameEntry } from "@/components/views/StoryView/utils/entries";
import { useFormat } from "@/hooks/useFormat";
import type { ShelfOfShame } from "@/stats/collection/shelfOfShame";
import { Units } from "@/translations/messages/Units";
import { Chapter } from "@/types/chapters";

export const MAX_ROWS = 5;

const DAYS_PER_MONTH = 365 / 12;

const HEADLINE_MESSAGE = defineMessage<{ count: number }>({
  id: "StoryView.ShelfOfShameCard.headline",
  defaultMessage: "{count, number}\u00a0new games stayed unplayed",
});

interface PlayedNoteProps {
  shame: ShelfOfShame;
}

function PlayedNote({ shame }: PlayedNoteProps) {
  const { stats } = useStory();

  const values = { played: shame.playedCount, total: shame.acquiredCount };
  if (shame.isPartial) {
    return (
      <FormattedMessage
        id="StoryView.ShelfOfShameCard.played"
        defaultMessage={
          "{played, plural, =0 {You haven't played any of your {total}\u00a0new games yet.} other {You've already played #\u00a0of your {total}\u00a0new games.}}"
        }
        values={values}
      />
    );
  }

  return (
    <FormattedMessage
      id="StoryView.ShelfOfShameCard.playedByYearEnd"
      defaultMessage={
        "By the end of {year}, you had played {played, plural, =0 {none} other {#}} of your {total}\u00a0new games."
      }
      values={{ ...values, year: stats.year }}
    />
  );
}

interface ShelfOfShameCardProps {
  shame: ShelfOfShame;
}

export default function ShelfOfShameCard({ shame }: ShelfOfShameCardProps) {
  const intl = useIntl();
  const { formatNumber } = useFormat();
  const { getGame } = useStory();

  const listed = shame.games.slice(0, MAX_ROWS);

  return (
    <RankingLayout
      kicker={
        <FormattedMessage
          id="StoryView.ShelfOfShameCard.kicker"
          defaultMessage="Shelf of shame"
        />
      }
      chapter={Chapter.Collection}
      headline={intl.formatMessage(HEADLINE_MESSAGE, {
        count: shame.games.length,
      })}
      rows={listed.map((entry) => {
        const months = Math.floor(entry.days / DAYS_PER_MONTH);
        const count = months || entry.days;
        return toGameEntry(getGame(entry.gameId), {
          value: formatNumber(count),
          unit: (
            <FormattedMessage
              {...(months > 0 ? Units.months : Units.days)}
              values={{ count }}
            />
          ),
        });
      })}
      more={shame.games.length - listed.length}
      note={<PlayedNote shame={shame} />}
    />
  );
}
