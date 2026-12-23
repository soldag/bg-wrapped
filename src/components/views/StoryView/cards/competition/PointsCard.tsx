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
    "points scored in {count, plural, one {# play} other {# plays}}",
});

interface PointsCardProps {
  points: Points;
}

export default function PointsCard({ points }: PointsCardProps) {
  const intl = useIntl();
  const { formatNumber, formatPercent } = useFormat();
  const { getGame } = useStory();

  const share =
    points.rawTotal > 0 ? points.mainSource.points / points.rawTotal : 0;
  const values = {
    points: formatNumber(points.mainSource.points),
    percent: formatPercent(share),
    game: getGame(points.mainSource.gameId).name,
  };

  return (
    <BigNumberLayout
      chapter={Chapter.Competition}
      badge={points.pointTier && TIER_BADGES[points.pointTier]}
      kicker={
        <FormattedMessage
          id="StoryView.PointsCard.kicker"
          defaultMessage="Points"
        />
      }
      value={formatNumber(points.rawTotal)}
      headline={intl.formatMessage(HEADLINE_MESSAGE, { count: points.plays })}
      note={
        // Negative scores elsewhere can push the share above 100%.
        share >= DOMINANT_SHARE && share <= 1 ? (
          <FormattedMessage
            id="StoryView.PointsCard.noteDominant"
            defaultMessage="{percent} of your points came from a single game: «{game}»."
            values={values}
          />
        ) : (
          <FormattedMessage
            id="StoryView.PointsCard.note"
            defaultMessage="You scored the most points in «{game}»: {points}."
            values={values}
          />
        )
      }
    />
  );
}
