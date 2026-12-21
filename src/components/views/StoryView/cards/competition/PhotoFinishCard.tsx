import { FormattedMessage, defineMessage, useIntl } from "react-intl";

import GameList from "@/components/views/StoryView/components/card/GameList";
import { useStory } from "@/components/views/StoryView/contexts/StoryContext";
import BigNumberLayout from "@/components/views/StoryView/layouts/BigNumberLayout";
import { toGameEntry } from "@/components/views/StoryView/utils/entries";
import { MoreKind } from "@/components/views/StoryView/utils/enums";
import { useFormat } from "@/hooks/useFormat";
import type { PhotoFinish } from "@/stats/competition/photoFinish";
import { Units } from "@/translations/messages/Units";
import { BadgeId } from "@/types/badges";
import { Chapter } from "@/types/chapters";

const HEADLINE_MESSAGE = defineMessage<{ count: number }>({
  id: "StoryView.PhotoFinishCard.headline",
  defaultMessage:
    "{count, plural, one {win} other {wins}} decided by the tiebreaker",
});

interface TiebreakerListProps {
  photoFinish: PhotoFinish;
}

function TiebreakerList({ photoFinish }: TiebreakerListProps) {
  const intl = useIntl();
  const { formatNumber, formatDate } = useFormat();
  const { getGame, getPlayer } = useStory();

  return (
    <GameList
      rows={photoFinish.latest.map((win) =>
        toGameEntry(getGame(win.gameId), {
          key: `${win.date}-${win.gameId}-${win.score}`,
          detail: (
            <span className="block truncate">
              {win.playerIds.length > 0 ? (
                <FormattedMessage
                  id="StoryView.PhotoFinishCard.detail"
                  defaultMessage="{date} · against {names}"
                  values={{
                    date: formatDate(win.date),
                    names: intl.formatList(
                      win.playerIds.map((id) => getPlayer(id).name),
                    ),
                  }}
                />
              ) : (
                formatDate(win.date)
              )}
            </span>
          ),
          value: formatNumber(win.score),
          unit: (
            <FormattedMessage {...Units.points} values={{ count: win.score }} />
          ),
        }),
      )}
      more={photoFinish.tiebreakerWins - photoFinish.latest.length}
      moreKind={MoreKind.Win}
    />
  );
}

interface LossesNoteProps {
  photoFinish: PhotoFinish;
}

function LossesNote({ photoFinish }: LossesNoteProps) {
  const { getPlayer } = useStory();

  const { tiebreakerLosses: losses, lostMostTo } = photoFinish;
  if (losses === 0) {
    return (
      <FormattedMessage
        id="StoryView.PhotoFinishCard.unbeaten"
        defaultMessage="And the other way round? Not a single tiebreaker went to someone else."
      />
    );
  }

  return lostMostTo ? (
    <FormattedMessage
      id="StoryView.PhotoFinishCard.lostTo"
      defaultMessage="The flip side: {losses, number} tiebreakers went to others, {count, number} of them to {name}."
      values={{
        losses,
        count: lostMostTo.count,
        name: getPlayer(lostMostTo.playerId).name,
      }}
    />
  ) : (
    <FormattedMessage
      id="StoryView.PhotoFinishCard.lost"
      defaultMessage="The flip side: {losses, plural, one {a tiebreaker went to someone else} other {# tiebreakers went to others}}."
      values={{ losses }}
    />
  );
}

interface PhotoFinishCardProps {
  photoFinish: PhotoFinish;
}

export default function PhotoFinishCard({ photoFinish }: PhotoFinishCardProps) {
  const intl = useIntl();
  const { formatNumber } = useFormat();

  return (
    <BigNumberLayout
      chapter={Chapter.Competition}
      badge={photoFinish.isAwarded ? BadgeId.PhotoFinish : undefined}
      kicker={
        <FormattedMessage
          id="StoryView.PhotoFinishCard.kicker"
          defaultMessage="Tiebreaker wins"
        />
      }
      value={formatNumber(photoFinish.tiebreakerWins)}
      headline={intl.formatMessage(HEADLINE_MESSAGE, {
        count: photoFinish.tiebreakerWins,
      })}
      panel={<TiebreakerList photoFinish={photoFinish} />}
      note={<LossesNote photoFinish={photoFinish} />}
    />
  );
}
