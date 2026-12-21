import { FormattedMessage, defineMessage, useIntl } from "react-intl";

import BigNumberLayout from "@/components/views/StoryView/layouts/BigNumberLayout";
import { useFormat } from "@/hooks/useFormat";
import { HOUSEHOLD_GAMES, type Totals } from "@/stats/play/totals";
import { Chapter } from "@/types/chapters";

const HEADLINE_MESSAGE = defineMessage<{ count: number }>({
  id: "StoryView.DistinctGamesCard.headline",
  defaultMessage:
    "{count, plural, one {game} other {different games}} played this year",
});

interface DistinctGamesCardProps {
  totals: Totals;
}

export default function DistinctGamesCard({ totals }: DistinctGamesCardProps) {
  const intl = useIntl();
  const { formatNumber, formatDate } = useFormat();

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
      })}
      note={
        totals.householdReached && (
          <FormattedMessage
            id="StoryView.DistinctGamesCard.household"
            defaultMessage="By {date} you'd played {count} different games, more than most households own."
            values={{
              // Keep the date on one line.
              date: formatDate(totals.householdReached, {
                month: "short",
                day: "numeric",
              }).replaceAll(" ", "\u00a0"),
              count: HOUSEHOLD_GAMES,
            }}
          />
        )
      }
    />
  );
}
