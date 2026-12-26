import { FormattedMessage, defineMessage, useIntl } from "react-intl";

import { useStory } from "@/components/views/StoryView/contexts/StoryContext";
import BigNumberLayout from "@/components/views/StoryView/layouts/BigNumberLayout";
import { useFormat } from "@/hooks/useFormat";
import type { OneHitWonder } from "@/stats/profile/oneHitWonder";
import { Chapter } from "@/types/chapters";

const HEADLINE_MESSAGE = defineMessage<{ year: number }>({
  id: "StoryView.OneHitWonderCard.headline",
  defaultMessage: "games you played only once in {year}",
});

interface NewGamesNoteProps {
  oneHit: OneHitWonder;
}

function NewGamesNote({ oneHit }: NewGamesNoteProps) {
  if (oneHit.newToMe === oneHit.count) {
    return (
      <FormattedMessage
        id="StoryView.OneHitWonderCard.allNew"
        defaultMessage="You didn't know any of them before."
      />
    );
  }
  return (
    <FormattedMessage
      id="StoryView.OneHitWonderCard.note"
      defaultMessage={
        "{count, plural, one {#\u00a0of them was} other {#\u00a0of them were}} new to you."
      }
      values={{ count: oneHit.newToMe }}
    />
  );
}

interface OneHitWonderCardProps {
  oneHit: OneHitWonder;
}

export default function OneHitWonderCard({ oneHit }: OneHitWonderCardProps) {
  const intl = useIntl();
  const { formatNumber } = useFormat();
  const { stats } = useStory();

  return (
    <BigNumberLayout
      chapter={Chapter.Games}
      kicker={
        <FormattedMessage
          id="StoryView.OneHitWonderCard.kicker"
          defaultMessage="One-hit wonders"
        />
      }
      value={formatNumber(oneHit.count)}
      headline={intl.formatMessage(HEADLINE_MESSAGE, { year: stats.year })}
      note={oneHit.newToMe > 0 && <NewGamesNote oneHit={oneHit} />}
    />
  );
}
