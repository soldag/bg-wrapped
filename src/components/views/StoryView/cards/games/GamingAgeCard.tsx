import { FormattedMessage, defineMessage, useIntl } from "react-intl";

import { useStory } from "@/components/views/StoryView/contexts/StoryContext";
import BigNumberLayout from "@/components/views/StoryView/layouts/BigNumberLayout";
import { useFormat } from "@/hooks/useFormat";
import type { GamingAge } from "@/stats/profile/gamingAge";
import { Chapter } from "@/types/chapters";

/** Shares below this round to 0%. */
const MIN_SHARE = 0.005;

const HEADLINE_MESSAGE = defineMessage<{ count: number; year: number }>({
  id: "StoryView.GamingAgeCard.headline",
  defaultMessage:
    "{count, plural, =0 {years was the average age of your games in {year}, so they were brand new} one {year was the average age of your games in {year}} other {years was the average age of your games in {year}}}",
});

interface NewReleasesNoteProps {
  share: number;
}

function NewReleasesNote({ share }: NewReleasesNoteProps) {
  const { formatPercent } = useFormat();
  const { stats } = useStory();

  const years = { previousYear: stats.year - 1, year: stats.year };

  if (share === 0) {
    return (
      <FormattedMessage
        id="StoryView.GamingAgeCard.noRecent"
        defaultMessage="You simply sat out the hype around new releases in {year}."
        values={years}
      />
    );
  }
  if (share < MIN_SHARE) {
    return (
      <FormattedMessage
        id="StoryView.GamingAgeCard.fewRecent"
        defaultMessage="Less than 1% of your plays were new releases from {previousYear} and {year}."
        values={years}
      />
    );
  }
  return (
    <FormattedMessage
      id="StoryView.GamingAgeCard.note"
      defaultMessage="{share} of your plays were new releases from {previousYear} and {year}."
      values={{ ...years, share: formatPercent(share) }}
    />
  );
}

interface GamingAgeCardProps {
  age: GamingAge;
}

export default function GamingAgeCard({ age }: GamingAgeCardProps) {
  const intl = useIntl();
  const { formatNumber } = useFormat();
  const { stats } = useStory();

  return (
    <BigNumberLayout
      chapter={Chapter.Games}
      kicker={
        <FormattedMessage
          id="StoryView.GamingAgeCard.kicker"
          defaultMessage="Typical game age"
        />
      }
      value={formatNumber(age.age)}
      headline={intl.formatMessage(HEADLINE_MESSAGE, {
        count: age.age,
        year: stats.year,
      })}
      note={<NewReleasesNote share={age.newReleaseShare} />}
    />
  );
}
