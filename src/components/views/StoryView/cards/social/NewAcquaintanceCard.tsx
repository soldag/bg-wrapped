import { FormattedMessage, defineMessage, useIntl } from "react-intl";

import { useStory } from "@/components/views/StoryView/contexts/StoryContext";
import FeaturedPersonLayout from "@/components/views/StoryView/layouts/FeaturedPersonLayout";
import { useFormat } from "@/hooks/useFormat";
import type { NewAcquaintance } from "@/stats/social/newAcquaintance";
import { Chapter } from "@/types/chapters";

const HEADLINE_MESSAGE = defineMessage({
  id: "StoryView.NewAcquaintanceCard.headline",
  defaultMessage: "Here to stay",
});

interface NewAcquaintanceCardProps {
  acquaintance: NewAcquaintance;
}

export default function NewAcquaintanceCard({
  acquaintance,
}: NewAcquaintanceCardProps) {
  const intl = useIntl();
  const { formatNumber, formatDate } = useFormat();
  const { getPlayer } = useStory();

  return (
    <FeaturedPersonLayout
      chapter={Chapter.Social}
      kicker={
        <FormattedMessage
          id="StoryView.NewAcquaintanceCard.kicker"
          defaultMessage="New acquaintance"
        />
      }
      headline={intl.formatMessage(HEADLINE_MESSAGE)}
      name={getPlayer(acquaintance.playerId).name}
      fact={formatNumber(acquaintance.plays)}
      factLabel={
        <FormattedMessage
          id="StoryView.NewAcquaintanceCard.fact"
          defaultMessage="plays you've had together since {date}"
          values={{
            date: formatDate(acquaintance.firstDate, {
              month: "long",
              day: "numeric",
            }),
          }}
        />
      }
    />
  );
}
