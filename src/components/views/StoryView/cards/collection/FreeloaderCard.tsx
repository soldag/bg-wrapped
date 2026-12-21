import { FormattedMessage, defineMessage, useIntl } from "react-intl";

import { useStory } from "@/components/views/StoryView/contexts/StoryContext";
import RankingLayout from "@/components/views/StoryView/layouts/RankingLayout";
import { toGameEntry } from "@/components/views/StoryView/utils/entries";
import { useFormat } from "@/hooks/useFormat";
import type { Freeloader } from "@/stats/social/freeloader";
import { Units } from "@/translations/messages/Units";
import { BadgeId } from "@/types/badges";
import { Chapter } from "@/types/chapters";

const HEADLINE_MESSAGE = defineMessage({
  id: "StoryView.FreeloaderCard.headline",
  defaultMessage: "Played often, never on your shelf",
});

interface FreeloaderCardProps {
  freeloader: Freeloader;
}

export default function FreeloaderCard({ freeloader }: FreeloaderCardProps) {
  const intl = useIntl();
  const { formatNumber } = useFormat();
  const { getGame } = useStory();

  return (
    <RankingLayout
      kicker={
        <FormattedMessage
          id="StoryView.FreeloaderCard.kicker"
          defaultMessage="Games not owned"
        />
      }
      chapter={Chapter.Collection}
      badge={freeloader.isAwarded ? BadgeId.Freeloader : undefined}
      headline={intl.formatMessage(HEADLINE_MESSAGE)}
      rows={freeloader.games.map((entry) =>
        toGameEntry(getGame(entry.gameId), {
          value: formatNumber(entry.plays),
          unit: (
            <FormattedMessage
              {...Units.plays}
              values={{ count: entry.plays }}
            />
          ),
        }),
      )}
      note={
        <FormattedMessage
          id="StoryView.FreeloaderCard.note"
          defaultMessage="In {share, number, percent} of your in-person plays, someone else's game was on the table."
          values={{ share: freeloader.share }}
        />
      }
    />
  );
}
