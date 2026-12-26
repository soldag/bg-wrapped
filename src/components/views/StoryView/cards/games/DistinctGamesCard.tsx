import { FormattedMessage, defineMessage, useIntl } from "react-intl";

import { useStory } from "@/components/views/StoryView/contexts/StoryContext";
import BigNumberLayout from "@/components/views/StoryView/layouts/BigNumberLayout";
import { useFormat } from "@/hooks/useFormat";
import { HOUSEHOLD_GAMES, type Totals } from "@/stats/play/totals";
import { Chapter } from "@/types/chapters";
import type { IsoDate } from "@/utils/date";

/** The last day (MM-DD) on which reaching ten games counts as early. */
const EARLY_UNTIL = "06-30";
/** Averages below this round to 1. */
const MIN_AVERAGE = 1.05;

const HEADLINE_MESSAGE = defineMessage<{ count: number; year: number }>({
  id: "StoryView.DistinctGamesCard.headline",
  defaultMessage:
    "{count, plural, one {game} other {different games}} played in {year}",
});

interface HouseholdNoteProps {
  reached: IsoDate;
}

function HouseholdNote({ reached }: HouseholdNoteProps) {
  const { formatDate } = useFormat();

  return (
    <FormattedMessage
      id="StoryView.DistinctGamesCard.household"
      defaultMessage={
        "Most households own {count}\u00a0games at most. You'd already played that many by {date}."
      }
      values={{
        // Keep the date on one line.
        date: formatDate(reached, {
          month: "long",
          day: "numeric",
        }).replaceAll(" ", "\u00a0"),
        count: HOUSEHOLD_GAMES,
      }}
    />
  );
}

interface AverageNoteProps {
  average: number;
}

function AverageNote({ average }: AverageNoteProps) {
  const { formatNumber } = useFormat();

  return (
    <FormattedMessage
      id="StoryView.DistinctGamesCard.average"
      defaultMessage={"On average, you played each game {average}\u00a0times."}
      values={{ average: formatNumber(average, 1) }}
    />
  );
}

interface DistinctGamesCardProps {
  totals: Totals;
}

export default function DistinctGamesCard({ totals }: DistinctGamesCardProps) {
  const intl = useIntl();
  const { formatNumber } = useFormat();
  const { stats } = useStory();

  const reached = totals.householdReached;
  const average = totals.plays / totals.distinctGames;
  const hasAverage = totals.distinctGames > 1 && average >= MIN_AVERAGE;

  return (
    <BigNumberLayout
      chapter={Chapter.Games}
      kicker={
        <FormattedMessage
          id="StoryView.DistinctGamesCard.kicker"
          defaultMessage="Different games"
        />
      }
      value={formatNumber(totals.distinctGames)}
      headline={intl.formatMessage(HEADLINE_MESSAGE, {
        count: totals.distinctGames,
        year: stats.year,
      })}
      note={
        reached !== undefined && reached.slice(5) <= EARLY_UNTIL ? (
          <HouseholdNote reached={reached} />
        ) : (
          hasAverage && <AverageNote average={average} />
        )
      }
    />
  );
}
