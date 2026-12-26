import { FormattedMessage, defineMessage, useIntl } from "react-intl";

import { useStory } from "@/components/views/StoryView/contexts/StoryContext";
import BigNumberLayout from "@/components/views/StoryView/layouts/BigNumberLayout";
import { toGameEntry } from "@/components/views/StoryView/utils/entries";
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

interface LossesNoteProps {
  photoFinish: PhotoFinish;
}

function LossesNote({ photoFinish }: LossesNoteProps) {
  const { stats, getPlayer } = useStory();

  const {
    tiebreakerWins: wins,
    tiebreakerLosses: losses,
    lostMostTo,
  } = photoFinish;
  if (losses === 0) {
    return (
      <FormattedMessage
        id="StoryView.PhotoFinishCard.unbeaten"
        defaultMessage="You didn't lose a single tiebreaker in {year}."
        values={{ year: stats.year }}
      />
    );
  }

  return lostMostTo ? (
    <FormattedMessage
      id="StoryView.PhotoFinishCard.lostTo"
      defaultMessage={
        "You lost {losses, number}\u00a0tiebreakers, {others, plural, =0 {{losses, plural, =2 {both} other {all}}} other {{count, number}\u00a0of them}} to {name}."
      }
      values={{
        losses,
        count: lostMostTo.count,
        others: losses - lostMostTo.count,
        name: getPlayer(lostMostTo.playerId).name,
      }}
    />
  ) : (
    <FormattedMessage
      id="StoryView.PhotoFinishCard.lost"
      defaultMessage={
        "You won {wins, number}\u00a0of {total, number}\u00a0tiebreakers."
      }
      values={{ wins, total: wins + losses }}
    />
  );
}

interface PhotoFinishCardProps {
  photoFinish: PhotoFinish;
}

export default function PhotoFinishCard({ photoFinish }: PhotoFinishCardProps) {
  const intl = useIntl();
  const { formatNumber, formatDate } = useFormat();
  const { getGame, getPlayer } = useStory();

  return (
    <BigNumberLayout
      chapter={Chapter.Competition}
      badge={photoFinish.isAwarded ? BadgeId.PhotoFinish : undefined}
      kicker={
        <FormattedMessage
          id="StoryView.PhotoFinishCard.kicker"
          defaultMessage="Closest wins"
        />
      }
      value={formatNumber(photoFinish.tiebreakerWins)}
      headline={intl.formatMessage(HEADLINE_MESSAGE, {
        count: photoFinish.tiebreakerWins,
      })}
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
      note={<LossesNote photoFinish={photoFinish} />}
    />
  );
}
