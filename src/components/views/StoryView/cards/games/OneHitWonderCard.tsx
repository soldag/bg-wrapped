import { FormattedMessage, defineMessage, useIntl } from "react-intl";

import BigNumberLayout from "@/components/views/StoryView/layouts/BigNumberLayout";
import { useFormat } from "@/hooks/useFormat";
import type { OneHitWonder } from "@/stats/profile/oneHitWonder";
import { Chapter } from "@/types/chapters";

const HEADLINE_MESSAGE = defineMessage<{ count: number }>({
  id: "StoryView.OneHitWonderCard.headline",
  defaultMessage:
    "{count, plural, one {game} other {games}} you played exactly once",
});

interface OneHitWonderCardProps {
  oneHit: OneHitWonder;
}

export default function OneHitWonderCard({ oneHit }: OneHitWonderCardProps) {
  const intl = useIntl();
  const { formatNumber } = useFormat();

  return (
    <BigNumberLayout
      chapter={Chapter.Games}
      kicker={
        <FormattedMessage
          id="StoryView.OneHitWonderCard.kicker"
          defaultMessage="Played once"
        />
      }
      value={formatNumber(oneHit.count)}
      headline={intl.formatMessage(HEADLINE_MESSAGE, { count: oneHit.count })}
      note={
        oneHit.newToMe > 0 && (
          <FormattedMessage
            id="StoryView.OneHitWonderCard.note"
            defaultMessage="{count, plural, one {# of them was} other {# of them were}} new to you this year."
            values={{ count: oneHit.newToMe }}
          />
        )
      }
    />
  );
}
