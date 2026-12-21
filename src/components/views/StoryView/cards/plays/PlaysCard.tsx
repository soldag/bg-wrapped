import { FormattedMessage, defineMessage, useIntl } from "react-intl";

import { useStory } from "@/components/views/StoryView/contexts/StoryContext";
import BigNumberLayout from "@/components/views/StoryView/layouts/BigNumberLayout";
import { useFormat } from "@/hooks/useFormat";
import type { Totals } from "@/stats/play/totals";
import { Chapter } from "@/types/chapters";

const MULTIPLE_FROM = 2;

const HEADLINE_MESSAGE = defineMessage<{ count: number; year: number }>({
  id: "StoryView.PlaysCard.headline",
  defaultMessage: "{count, plural, one {play} other {plays}} logged in {year}",
});

interface PlaysNoteProps {
  totals: Totals;
}

function PlaysNote({ totals }: PlaysNoteProps) {
  const { formatNumber, formatPercent } = useFormat();
  const { stats } = useStory();

  const previous = totals.previousYearPlays;
  const year = stats.year - 1;
  const partial = totals.isPartial;
  if (previous === undefined) {
    return (
      <FormattedMessage
        id="StoryView.PlaysCard.days"
        defaultMessage="Played on {days} of {total} days."
        values={{
          days: formatNumber(totals.daysPlayed),
          total: formatNumber(totals.periodDays),
        }}
      />
    );
  }

  if (totals.plays === previous) {
    return (
      <FormattedMessage
        id="StoryView.PlaysCard.sameAsLastYear"
        defaultMessage="{partial, select, true {As many as by this date in {year}.} other {As many as in {year}.}}"
        values={{ year, partial }}
      />
    );
  }

  // A change that rounds to 0% would read "0% more".
  if (Math.abs(totals.plays - previous) / previous < 0.005) {
    return (
      <FormattedMessage
        id="StoryView.PlaysCard.aboutAsLastYear"
        defaultMessage="{partial, select, true {About as many as by this date in {year}.} other {About as many as in {year}.}}"
        values={{ year, partial }}
      />
    );
  }

  if (totals.plays >= previous * MULTIPLE_FROM) {
    return (
      <FormattedMessage
        id="StoryView.PlaysCard.multipleOfLastYear"
        defaultMessage="{partial, select, true {{ratio}× as many as by this date in {year}.} other {{ratio}× as many as in {year}.}}"
        values={{
          year,
          partial,
          ratio: formatNumber(totals.plays / previous, 1),
        }}
      />
    );
  }

  return (
    <FormattedMessage
      id="StoryView.PlaysCard.vsLastYear"
      defaultMessage="{more, select, true {{change} more} other {{change} fewer}} than {partial, select, true {by this date in} other {in}} {year}."
      values={{
        partial,
        more: totals.plays > previous,
        change: formatPercent(Math.abs(totals.plays - previous) / previous),
        year,
      }}
    />
  );
}

interface PlaysCardProps {
  totals: Totals;
}

export default function PlaysCard({ totals }: PlaysCardProps) {
  const intl = useIntl();
  const { formatNumber } = useFormat();
  const { stats } = useStory();

  return (
    <BigNumberLayout
      chapter={Chapter.Plays}
      kicker={
        <FormattedMessage
          id="StoryView.PlaysCard.kicker"
          defaultMessage="Plays"
        />
      }
      value={formatNumber(totals.plays)}
      headline={intl.formatMessage(HEADLINE_MESSAGE, {
        count: totals.plays,
        year: stats.year,
      })}
      note={<PlaysNote totals={totals} />}
    />
  );
}
