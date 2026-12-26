import { FormattedMessage, defineMessage, useIntl } from "react-intl";

import { useStory } from "@/components/views/StoryView/contexts/StoryContext";
import BigNumberLayout from "@/components/views/StoryView/layouts/BigNumberLayout";
import { toGameEntry } from "@/components/views/StoryView/utils/entries";
import { useFormat } from "@/hooks/useFormat";
import type { TryBeforeYouBuy } from "@/stats/collection/buyingHabits";
import { Chapter } from "@/types/chapters";

export const LISTED_GAMES = 5;

const HEADLINE_MESSAGE = defineMessage<{ total: number }>({
  id: "StoryView.TryBeforeYouBuyCard.headline",
  defaultMessage: "of your {total}\u00a0new games weren't new to you",
});

interface TestPlaysNoteProps {
  tryBefore: TryBeforeYouBuy;
}

function TestPlaysNote({ tryBefore }: TestPlaysNoteProps) {
  if (tryBefore.testWins > 0) {
    return (
      <FormattedMessage
        id="StoryView.TryBeforeYouBuyCard.wins"
        defaultMessage={
          "{plays, plural, one {You won your only test play.} other {You won {wins, number}\u00a0of #\u00a0test plays.}} Pure coincidence, of course."
        }
        values={{
          wins: tryBefore.testWins,
          plays: tryBefore.competitiveTestPlays,
        }}
      />
    );
  }

  return (
    <FormattedMessage
      id="StoryView.TryBeforeYouBuyCard.testPlays"
      defaultMessage={
        "Before buying, you played these {count, number}\u00a0games {plays, plural, one {once} other {#\u00a0times}} in total."
      }
      values={{ count: tryBefore.count, plays: tryBefore.testPlays }}
    />
  );
}

interface TryBeforeYouBuyCardProps {
  tryBefore: TryBeforeYouBuy;
}

export default function TryBeforeYouBuyCard({
  tryBefore,
}: TryBeforeYouBuyCardProps) {
  const intl = useIntl();
  const { formatNumber, formatDayCount } = useFormat();
  const { getGame } = useStory();

  const listed = tryBefore.games.slice(0, LISTED_GAMES);

  return (
    <BigNumberLayout
      chapter={Chapter.Collection}
      kicker={
        <FormattedMessage
          id="StoryView.TryBeforeYouBuyCard.kicker"
          defaultMessage="Played before buying"
        />
      }
      value={formatNumber(tryBefore.count)}
      headline={intl.formatMessage(HEADLINE_MESSAGE, {
        total: tryBefore.acquisitions,
      })}
      rows={listed.map((wait) =>
        toGameEntry(getGame(wait.gameId), {
          value: formatDayCount(wait.days),
          unit: (
            <FormattedMessage
              id="StoryView.TryBeforeYouBuyCard.unit"
              defaultMessage="to think it over"
            />
          ),
        }),
      )}
      more={tryBefore.count - listed.length}
      note={<TestPlaysNote tryBefore={tryBefore} />}
    />
  );
}
