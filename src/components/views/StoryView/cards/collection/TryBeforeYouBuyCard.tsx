import { FormattedMessage, defineMessage, useIntl } from "react-intl";

import GameList from "@/components/views/StoryView/components/card/GameList";
import { useStory } from "@/components/views/StoryView/contexts/StoryContext";
import BigNumberLayout from "@/components/views/StoryView/layouts/BigNumberLayout";
import { toGameEntry } from "@/components/views/StoryView/utils/entries";
import { useFormat } from "@/hooks/useFormat";
import type { TryBeforeYouBuy } from "@/stats/collection/buyingHabits";
import { Chapter } from "@/types/chapters";

export const LISTED_GAMES = 3;

const HEADLINE_MESSAGE = defineMessage<{ total: number }>({
  id: "StoryView.TryBeforeYouBuyCard.headline",
  defaultMessage: "of {total} newly bought games you tried out first",
});

interface TriedGameListProps {
  tryBefore: TryBeforeYouBuy;
}

function TriedGameList({ tryBefore }: TriedGameListProps) {
  const { formatDayCount } = useFormat();
  const { getGame } = useStory();

  const listed = tryBefore.games.slice(0, LISTED_GAMES);

  return (
    <GameList
      rows={listed.map((wait) =>
        toGameEntry(getGame(wait.gameId), {
          value: formatDayCount(wait.days),
          unit: (
            <FormattedMessage
              id="StoryView.TryBeforeYouBuyCard.unit"
              defaultMessage="until buying"
            />
          ),
        }),
      )}
      more={tryBefore.games.length - listed.length}
    />
  );
}

interface TestPlaysNoteProps {
  tryBefore: TryBeforeYouBuy;
}

function TestPlaysNote({ tryBefore }: TestPlaysNoteProps) {
  if (tryBefore.testWins > 0) {
    return (
      <FormattedMessage
        id="StoryView.TryBeforeYouBuyCard.wins"
        defaultMessage="{plays, plural, one {You won your only test play.} other {You won {wins, number} of # test plays.}} Pure coincidence, of course."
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
      defaultMessage="Before buying, you played {games, plural, one {this game} other {these # games}} {plays, plural, one {once} other {# times}}{games, plural, one {} other { in total}}."
      values={{ games: tryBefore.count, plays: tryBefore.testPlays }}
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
  const { formatNumber } = useFormat();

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
      panel={<TriedGameList tryBefore={tryBefore} />}
      note={<TestPlaysNote tryBefore={tryBefore} />}
    />
  );
}
