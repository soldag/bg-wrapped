import { FormattedMessage, defineMessage, useIntl } from "react-intl";

import BigNumberLayout from "@/components/views/StoryView/layouts/BigNumberLayout";
import { useFormat } from "@/hooks/useFormat";
import type { GamingAge } from "@/stats/profile/gamingAge";
import { Chapter } from "@/types/chapters";

const HEADLINE_MESSAGE = defineMessage<{ count: number }>({
  id: "StoryView.GamingAgeCard.headline",
  defaultMessage:
    "{count, plural, =0 {years old: your games are typically brand new} one {year old is typical for your games} other {years old is typical for your games}}",
});

interface GamingAgeCardProps {
  age: GamingAge;
}

export default function GamingAgeCard({ age }: GamingAgeCardProps) {
  const intl = useIntl();
  const { formatNumber, formatPercent } = useFormat();

  return (
    <BigNumberLayout
      chapter={Chapter.Games}
      kicker={
        <FormattedMessage
          id="StoryView.GamingAgeCard.kicker"
          defaultMessage="Gaming age"
        />
      }
      value={formatNumber(age.age)}
      headline={intl.formatMessage(HEADLINE_MESSAGE, { count: age.age })}
      note={
        age.newReleaseShare > 0 ? (
          <FormattedMessage
            id="StoryView.GamingAgeCard.note"
            defaultMessage="{share} of your plays were this year's or last year's releases."
            values={{ share: formatPercent(age.newReleaseShare) }}
          />
        ) : (
          <FormattedMessage
            id="StoryView.GamingAgeCard.noRecent"
            defaultMessage="You escaped the hype around new releases entirely this year."
          />
        )
      }
    />
  );
}
