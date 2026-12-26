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
  defaultMessage: "Good thing others own games too",
});

interface FreeloaderNoteProps {
  freeloader: Freeloader;
}

function FreeloaderNote({ freeloader }: FreeloaderNoteProps) {
  const { dataset } = useStory();

  const { topOwner } = freeloader;
  const percent = Math.round(freeloader.share * 100);

  if (topOwner) {
    return (
      <FormattedMessage
        id="StoryView.FreeloaderCard.noteOwner"
        defaultMessage={
          "Someone else's game was on the table in {percent, plural, =0 {less than 1%} other {#%}} of your in-person plays. {plays, number}\u00a0times, it came from {owner}."
        }
        values={{
          percent,
          plays: topOwner.plays,
          owner: dataset.players.get(topOwner.playerId)!.name,
        }}
      />
    );
  }

  return (
    <FormattedMessage
      id="StoryView.FreeloaderCard.note"
      defaultMessage="Someone else's game was on the table in {percent, plural, =0 {less than 1%} other {#%}} of your in-person plays."
      values={{ percent }}
    />
  );
}

interface FreeloaderCardProps {
  freeloader: Freeloader;
}

export default function FreeloaderCard({ freeloader }: FreeloaderCardProps) {
  const intl = useIntl();
  const { formatNumber } = useFormat();
  const { dataset, getGame } = useStory();

  return (
    <RankingLayout
      kicker={
        <FormattedMessage
          id="StoryView.FreeloaderCard.kicker"
          defaultMessage="Other people's games"
        />
      }
      chapter={Chapter.Collection}
      badge={freeloader.isAwarded ? BadgeId.Freeloader : undefined}
      headline={intl.formatMessage(HEADLINE_MESSAGE)}
      rows={freeloader.games.map((entry) =>
        toGameEntry(getGame(entry.gameId), {
          detail: entry.ownerIds.length > 0 && (
            <FormattedMessage
              id="StoryView.FreeloaderCard.owners"
              defaultMessage="from {owners}"
              values={{
                owners: intl.formatList(
                  entry.ownerIds.map((id) => dataset.players.get(id)!.name),
                ),
              }}
            />
          ),
          value: formatNumber(entry.plays),
          unit: (
            <FormattedMessage
              {...Units.plays}
              values={{ count: entry.plays }}
            />
          ),
        }),
      )}
      more={freeloader.gameCount - freeloader.games.length}
      note={<FreeloaderNote freeloader={freeloader} />}
    />
  );
}
