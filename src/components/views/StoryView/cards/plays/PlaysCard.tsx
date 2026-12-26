import { FormattedMessage, defineMessage, useIntl } from "react-intl";

import { useStory } from "@/components/views/StoryView/contexts/StoryContext";
import BigNumberLayout from "@/components/views/StoryView/layouts/BigNumberLayout";
import { useFormat } from "@/hooks/useFormat";
import type { Totals } from "@/stats/play/totals";
import { Chapter } from "@/types/chapters";

const HEADLINE_MESSAGE = defineMessage<{ count: number; year: number }>({
  id: "StoryView.PlaysCard.headline",
  defaultMessage: "{count, plural, one {play} other {plays}} logged in {year}",
});

interface PlaysNoteProps {
  totals: Totals;
}

function PlaysNote({ totals }: PlaysNoteProps) {
  const { formatNumber } = useFormat();
  const { stats } = useStory();

  const previous = totals.previousYearPlays;
  const year = stats.year - 1;
  const partial = totals.isPartial;
  if (totals.beatenPlays) {
    return (
      <FormattedMessage
        id="StoryView.PlaysCard.record"
        defaultMessage={
          "You beat your old record from {year} by {count, number}\u00a0{count, plural, one {play} other {plays}}."
        }
        values={{
          count: totals.plays - totals.beatenPlays.count,
          year: totals.beatenPlays.year,
        }}
      />
    );
  }

  if (previous === undefined) {
    return (
      <FormattedMessage
        id="StoryView.PlaysCard.days"
        defaultMessage={"You played on {days}\u00a0of {total}\u00a0days."}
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
        defaultMessage="You logged exactly as many plays as {partial, select, true {by this time in} other {in}} {year}."
        values={{ year, partial }}
      />
    );
  }

  // A change below 0.5% is too small to be worth an exact number.
  if (Math.abs(totals.plays - previous) / previous < 0.005) {
    return (
      <FormattedMessage
        id="StoryView.PlaysCard.aboutAsLastYear"
        defaultMessage="You logged about as many plays as {partial, select, true {by this time in} other {in}} {year}."
        values={{ year, partial }}
      />
    );
  }

  return (
    <FormattedMessage
      id="StoryView.PlaysCard.vsLastYear"
      defaultMessage={
        "You logged {count, number}\u00a0{more, select, true {more} other {fewer}} {count, plural, one {play} other {plays}} than {partial, select, true {by this time in} other {in}} {year}."
      }
      values={{
        partial,
        more: totals.plays > previous,
        count: Math.abs(totals.plays - previous),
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
          defaultMessage="Games played"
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
