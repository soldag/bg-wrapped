import { FormattedMessage, defineMessage, useIntl } from "react-intl";

import { useStory } from "@/components/views/StoryView/contexts/StoryContext";
import BigNumberLayout from "@/components/views/StoryView/layouts/BigNumberLayout";
import { useFormat } from "@/hooks/useFormat";
import type { NewPeople } from "@/stats/social/newPeople";
import { Chapter } from "@/types/chapters";

const HEADLINE_MESSAGE = defineMessage<{ count: number; year: number }>({
  id: "StoryView.NewPeopleCard.headline",
  defaultMessage:
    "{count, plural, one {person} other {people}} played with you for the first time in {year}",
});

interface ReturnedNoteProps {
  newPeople: NewPeople;
}

function ReturnedNote({ newPeople }: ReturnedNoteProps) {
  const { count, returned } = newPeople;

  if (returned === count) {
    return (
      <FormattedMessage
        id="StoryView.NewPeopleCard.allReturned"
        defaultMessage="{count, plural, one {And you sat at the table together again later.} other {And all of them sat at your table again later.}}"
        values={{ count }}
      />
    );
  }
  return (
    <FormattedMessage
      id="StoryView.NewPeopleCard.returned"
      defaultMessage={"{count}\u00a0of them sat at your table again later."}
      values={{ count: returned }}
    />
  );
}

interface NewPeopleCardProps {
  newPeople: NewPeople;
}

export default function NewPeopleCard({ newPeople }: NewPeopleCardProps) {
  const intl = useIntl();
  const { formatNumber } = useFormat();
  const { stats } = useStory();

  return (
    <BigNumberLayout
      chapter={Chapter.Social}
      kicker={
        <FormattedMessage
          id="StoryView.NewPeopleCard.kicker"
          defaultMessage="Table debuts"
        />
      }
      value={formatNumber(newPeople.count)}
      headline={intl.formatMessage(HEADLINE_MESSAGE, {
        count: newPeople.count,
        year: stats.year,
      })}
      note={newPeople.returned > 0 && <ReturnedNote newPeople={newPeople} />}
    />
  );
}
