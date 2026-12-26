import { FormattedMessage, defineMessage, useIntl } from "react-intl";

import { useStory } from "@/components/views/StoryView/contexts/StoryContext";
import FeaturedGameLayout from "@/components/views/StoryView/layouts/FeaturedGameLayout";
import type { SoreLoser } from "@/stats/collection/soreLoser";
import { BadgeId } from "@/types/badges";
import { Chapter } from "@/types/chapters";

const HEADLINE_MESSAGE = defineMessage({
  id: "StoryView.SoreLoserCard.headline",
  defaultMessage: "This game blew its chance",
});

interface SoreLoserCardProps {
  soreLoser: SoreLoser;
}

export default function SoreLoserCard({ soreLoser }: SoreLoserCardProps) {
  const intl = useIntl();
  const { getGame } = useStory();

  const { featured } = soreLoser;

  return (
    <FeaturedGameLayout
      headline={intl.formatMessage(HEADLINE_MESSAGE)}
      chapter={Chapter.Collection}
      badge={BadgeId.SoreLoser}
      kicker={
        <FormattedMessage
          id="StoryView.SoreLoserCard.kicker"
          defaultMessage="Sold after losing"
        />
      }
      game={getGame(featured.gameId)}
      note={
        <FormattedMessage
          id="StoryView.SoreLoserCard.streak"
          defaultMessage={
            "After {count, number}\u00a0straight losses, it had to go."
          }
          values={{ count: featured.finalLosses }}
        />
      }
    />
  );
}
