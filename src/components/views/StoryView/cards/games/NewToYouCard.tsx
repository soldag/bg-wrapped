import { FormattedMessage, defineMessage, useIntl } from "react-intl";

import { useStory } from "@/components/views/StoryView/contexts/StoryContext";
import BigNumberLayout from "@/components/views/StoryView/layouts/BigNumberLayout";
import { useFormat } from "@/hooks/useFormat";
import { MIN_REPEATED_PLAYS, type Totals } from "@/stats/play/totals";
import { Chapter } from "@/types/chapters";

const MIN_NOTE_NEW_GAMES = 5;
const MIN_REPEATED_GAMES = 2;
const MAX_WEEKLY_NEW_GAMES = 25;

const roundToWhole = (value: number) => Math.max(1, Math.round(value));

const HEADLINE_MESSAGE = defineMessage<{ count: number; year: number }>({
  id: "StoryView.NewToYouCard.headline",
  defaultMessage:
    "{count, plural, one {game} other {games}} you played for the first time in {year}",
});

interface PaceNoteProps {
  totals: Totals;
}

function PaceNote({ totals }: PaceNoteProps) {
  const { newToMe, periodDays } = totals;
  if (newToMe > periodDays) {
    return (
      <FormattedMessage
        id="StoryView.NewToYouCard.perDay"
        defaultMessage="That's more than one a day. Who explains all the rules to you?"
      />
    );
  }

  if (newToMe <= MAX_WEEKLY_NEW_GAMES) {
    const weeks = roundToWhole(periodDays / 7 / newToMe);
    return (
      <FormattedMessage
        id="StoryView.NewToYouCard.everyWeeks"
        defaultMessage={
          "On average, you got to know a new game every {count, plural, one {week} other {#\u00a0weeks}}."
        }
        values={{ count: weeks }}
      />
    );
  }

  const days = roundToWhole(periodDays / newToMe);

  return (
    <FormattedMessage
      id="StoryView.NewToYouCard.everyDays"
      defaultMessage={
        "On average, you got to know a new game every {count, plural, one {day} other {#\u00a0days}}."
      }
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
  const { stats } = useStory();

  const hasFacts = totals.newToMe >= MIN_NOTE_NEW_GAMES;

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
      headline={intl.formatMessage(HEADLINE_MESSAGE, {
        count: totals.newToMe,
        year: stats.year,
      })}
      subtitle={
        hasFacts &&
        totals.repeatedNewGames >= MIN_REPEATED_GAMES && (
          <FormattedMessage
            id="StoryView.NewToYouCard.repeated"
            defaultMessage={
              "You played {count}\u00a0of them at least {times}\u00a0times."
            }
            values={{
              count: totals.repeatedNewGames,
              times: MIN_REPEATED_PLAYS,
            }}
          />
        )
      }
      note={hasFacts && <PaceNote totals={totals} />}
    />
  );
}
