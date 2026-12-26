import { FormattedMessage, defineMessage, useIntl } from "react-intl";

import { useStory } from "@/components/views/StoryView/contexts/StoryContext";
import BigNumberLayout from "@/components/views/StoryView/layouts/BigNumberLayout";
import { useFormat } from "@/hooks/useFormat";
import { PointTier, type Points } from "@/stats/competition/points";
import { BadgeId } from "@/types/badges";
import { Chapter } from "@/types/chapters";

const TIER_BADGES: Record<PointTier, BadgeId> = {
  [PointTier.Hunter]: BadgeId.PointHunter,
  [PointTier.Millionaire]: BadgeId.PointMillionaire,
};

const DOMINANT_SHARE = 0.5;

const HEADLINE_MESSAGE = defineMessage<{ count: number }>({
  id: "StoryView.PointsCard.headline",
  defaultMessage:
    "points collected in {count, plural, one {#\u00a0play} other {#\u00a0plays}}",
});

interface PointsCardProps {
  points: Points;
}

export default function PointsCard({ points }: PointsCardProps) {
  const intl = useIntl();
  const { formatNumber } = useFormat();
  const { getGame } = useStory();

  const share =
    points.rawTotal > 0 ? points.mainSource.points / points.rawTotal : 0;
  const values = {
    points: formatNumber(points.mainSource.points),
    rest: Math.round(points.rawTotal - points.mainSource.points),
    game: getGame(points.mainSource.gameId).name,
  };

  return (
    <BigNumberLayout
      chapter={Chapter.Competition}
      badge={points.pointTier && TIER_BADGES[points.pointTier]}
      kicker={
        <FormattedMessage
          id="StoryView.PointsCard.kicker"
          defaultMessage="Total points"
        />
      }
      value={formatNumber(points.rawTotal)}
      headline={intl.formatMessage(HEADLINE_MESSAGE, { count: points.plays })}
      note={
        // Negative scores elsewhere can push the share above 100%.
        share >= DOMINANT_SHARE && share <= 1 ? (
          <FormattedMessage
            id="StoryView.PointsCard.noteDominant"
            defaultMessage={
              "Without «{game}», it would have been {rest, plural, =0 {no points at all} one {only #\u00a0point} other {only #\u00a0points}}."
            }
            values={values}
          />
        ) : (
          <FormattedMessage
            id="StoryView.PointsCard.note"
            defaultMessage="The biggest share came from «{game}», {points} in total."
            values={values}
          />
        )
      }
    />
  );
}
