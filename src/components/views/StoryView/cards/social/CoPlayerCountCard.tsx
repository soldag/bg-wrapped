import { FormattedMessage, defineMessage, useIntl } from "react-intl";

import { useStory } from "@/components/views/StoryView/contexts/StoryContext";
import BigNumberLayout from "@/components/views/StoryView/layouts/BigNumberLayout";
import { useFormat } from "@/hooks/useFormat";
import { type CoPlayers, REGULAR_DAYS } from "@/stats/social/coPlayers";
import { Chapter } from "@/types/chapters";

const HEADLINE_MESSAGE = defineMessage<{ year: number }>({
  id: "StoryView.CoPlayerCountCard.headline",
  defaultMessage: "people played with you in {year}",
});

interface CoPlayerCountCardProps {
  coPlayers: CoPlayers;
}

export default function CoPlayerCountCard({
  coPlayers,
}: CoPlayerCountCardProps) {
  const intl = useIntl();
  const { formatNumber } = useFormat();
  const { stats } = useStory();

  const { distinct, regulars } = coPlayers;

  return (
    <BigNumberLayout
      chapter={Chapter.Social}
      kicker={
        <FormattedMessage
          id="StoryView.CoPlayerCountCard.kicker"
          defaultMessage="Co-players"
        />
      }
      value={formatNumber(distinct)}
      headline={intl.formatMessage(HEADLINE_MESSAGE, { year: stats.year })}
      note={
        regulars > 0 &&
        regulars < distinct && (
          <FormattedMessage
            id="StoryView.CoPlayerCountCard.note"
            defaultMessage={
              "{count}\u00a0of them played with you on at least {days}\u00a0days."
            }
            values={{ count: regulars, days: REGULAR_DAYS }}
          />
        )
      }
    />
  );
}
