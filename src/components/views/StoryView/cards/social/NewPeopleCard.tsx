import { FormattedMessage, defineMessage, useIntl } from "react-intl";

import BigNumberLayout from "@/components/views/StoryView/layouts/BigNumberLayout";
import { useFormat } from "@/hooks/useFormat";
import type { NewPeople } from "@/stats/social/newPeople";
import { Chapter } from "@/types/chapters";

/** Values match the `select` cases of the note message. */
enum NoteTier {
  Single = "single",
  Handful = "handful",
  Several = "several",
  Crowd = "crowd",
}

const HEADLINE_MESSAGE = defineMessage<{ count: number }>({
  id: "StoryView.NewPeopleCard.headline",
  defaultMessage:
    "{count, plural, one {person} other {people}} you met at the game table this year",
});

function getNoteTier(count: number): NoteTier {
  if (count <= 1) {
    return NoteTier.Single;
  }

  if (count <= 5) {
    return NoteTier.Handful;
  }

  return count <= 20 ? NoteTier.Several : NoteTier.Crowd;
}

interface NewPeopleCardProps {
  newPeople: NewPeople;
}

export default function NewPeopleCard({ newPeople }: NewPeopleCardProps) {
  const intl = useIntl();
  const { formatNumber } = useFormat();

  return (
    <BigNumberLayout
      chapter={Chapter.Social}
      kicker={
        <FormattedMessage
          id="StoryView.NewPeopleCard.kicker"
          defaultMessage="New people"
        />
      }
      value={formatNumber(newPeople.count)}
      headline={intl.formatMessage(HEADLINE_MESSAGE, {
        count: newPeople.count,
      })}
      note={
        <FormattedMessage
          id="StoryView.NewPeopleCard.note"
          defaultMessage="{tier, select, single {One new face at the game table. Every gaming group starts somewhere.} handful {Enough new people for a whole game.} several {Hopefully you remembered all the names.} other {You get people playing as if it were your job.}}"
          values={{ tier: getNoteTier(newPeople.count) }}
        />
      }
    />
  );
}
