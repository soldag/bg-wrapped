import { FormattedMessage, defineMessage, useIntl } from "react-intl";

import BigNumberLayout from "@/components/views/StoryView/layouts/BigNumberLayout";
import { useFormat } from "@/hooks/useFormat";
import type { Totals } from "@/stats/play/totals";
import { Chapter } from "@/types/chapters";

const FEW_NEW_GAMES = 5;
const MAX_WEEKLY_NEW_GAMES = 25;

const roundToWhole = (value: number) => Math.max(1, Math.round(value));

const HEADLINE_MESSAGE = defineMessage<{ count: number }>({
  id: "StoryView.NewToYouCard.headline",
  defaultMessage:
    "{count, plural, one {game} other {games}} you played for the very first time",
});

interface PaceNoteProps {
  totals: Totals;
}

function PaceNote({ totals }: PaceNoteProps) {
  const { newToMe, periodDays } = totals;
  if (newToMe < FEW_NEW_GAMES) {
    return (
      <FormattedMessage
        id="StoryView.NewToYouCard.few"
        defaultMessage="You stuck to what you know."
      />
    );
  }

  if (newToMe > periodDays) {
    return (
      <FormattedMessage
        id="StoryView.NewToYouCard.perDay"
        defaultMessage="More than one new game a day. Do you even sleep?"
      />
    );
  }

  if (newToMe <= MAX_WEEKLY_NEW_GAMES) {
    const weeks = roundToWhole(periodDays / 7 / newToMe);
    return (
      <FormattedMessage
        id="StoryView.NewToYouCard.everyWeeks"
        defaultMessage="{count, plural, one {That's a new game every week.} other {That's a new game every # weeks.}}"
        values={{ count: weeks }}
      />
    );
  }

  const days = roundToWhole(periodDays / newToMe);

  return (
    <FormattedMessage
      id="StoryView.NewToYouCard.everyDays"
      defaultMessage="{count, plural, one {That's a new game every day.} other {That's a new game every # days.}}"
      values={{ count: days }}
    />
  );
}

interface NewToYouCardProps {
  totals: Totals;
}

export default function NewToYouCard({ totals }: NewToYouCardProps) {
  const intl = useIntl();
  const { formatNumber } = useFormat();

  return (
    <BigNumberLayout
      chapter={Chapter.Games}
      kicker={
        <FormattedMessage
          id="StoryView.NewToYouCard.kicker"
          defaultMessage="New to you"
        />
      }
      value={formatNumber(totals.newToMe)}
      headline={intl.formatMessage(HEADLINE_MESSAGE, { count: totals.newToMe })}
      note={<PaceNote totals={totals} />}
    />
  );
}
