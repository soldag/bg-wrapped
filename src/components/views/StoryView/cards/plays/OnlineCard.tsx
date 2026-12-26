import { clsx } from "clsx";
import type { ReactNode } from "react";
import { FormattedMessage, defineMessage, useIntl } from "react-intl";

import { useStory } from "@/components/views/StoryView/contexts/StoryContext";
import BigNumberLayout from "@/components/views/StoryView/layouts/BigNumberLayout";
import { useFormat } from "@/hooks/useFormat";
import type { OnlinePlay } from "@/stats/play/online";
import { BadgeId } from "@/types/badges";
import { CHAPTER_TEXT, Chapter } from "@/types/chapters";
import { toHours } from "@/utils/hours";

const HEADLINE_MESSAGE = defineMessage({
  id: "StoryView.OnlineCard.headline",
  defaultMessage: "of your plays were online",
});

interface OnlineCardProps {
  online: OnlinePlay;
  hasDigitalNomadBadge: boolean;
}

/** A rich text tag that highlights its text in the chapter's color. */
function highlight(chunks: ReactNode[]) {
  return (
    <span
      className={clsx(
        "rounded-chip bg-ink px-1 box-decoration-clone",
        CHAPTER_TEXT[Chapter.Plays],
      )}
    >
      {chunks}
    </span>
  );
}

export default function OnlineCard({
  online,
  hasDigitalNomadBadge,
}: OnlineCardProps) {
  const intl = useIntl();
  const { formatPercent, formatHours } = useFormat();
  const { getGame } = useStory();

  const { topGame } = online;

  return (
    <BigNumberLayout
      chapter={Chapter.Plays}
      badge={hasDigitalNomadBadge ? BadgeId.DigitalNomad : undefined}
      kicker={
        <FormattedMessage
          id="StoryView.OnlineCard.kicker"
          defaultMessage="Online plays"
        />
      }
      value={formatPercent(online.share)}
      headline={intl.formatMessage(HEADLINE_MESSAGE)}
      subtitle={
        online.minutes === undefined || online.minutesShare === undefined ? (
          <FormattedMessage
            id="StoryView.OnlineCard.subtitleWithoutTime"
            defaultMessage={
              "{count, plural, one {That was #\u00a0play} other {Those were #\u00a0plays}} in total."
            }
            values={{ count: online.plays }}
          />
        ) : (
          <FormattedMessage
            id="StoryView.OnlineCard.subtitle"
            defaultMessage={
              "{count, plural, one {That play took} other {Together, those #\u00a0plays took}} {hours, plural, one {{time}\u00a0hour} other {{time}\u00a0hours}}. That's <hl>{share}</hl> of your play time."
            }
            values={{
              count: online.plays,
              hours: toHours(online.minutes),
              time: formatHours(online.minutes),
              share: formatPercent(online.minutesShare),
              hl: highlight,
            }}
          />
        )
      }
      note={
        <FormattedMessage
          id="StoryView.OnlineCard.note"
          defaultMessage={
            "Online, you played «{game}» the most, {count, plural, one {once} other {#\u00a0times}} in total."
          }
          values={{ game: getGame(topGame.gameId).name, count: topGame.plays }}
        />
      }
    />
  );
}
