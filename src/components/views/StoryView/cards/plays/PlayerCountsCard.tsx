import { FormattedMessage, defineMessages, useIntl } from "react-intl";

import { useStory } from "@/components/views/StoryView/contexts/StoryContext";
import DistributionLayout from "@/components/views/StoryView/layouts/DistributionLayout";
import { useFormat } from "@/hooks/useFormat";
import type { PlayerCounts } from "@/stats/play/playerCounts";
import { BadgeId } from "@/types/badges";
import { Chapter } from "@/types/chapters";

const MAX_SEPARATE_COUNT = 8;

const MESSAGES = defineMessages<{
  head: { count: number };
  subtitle: { share: string; count: number };
}>({
  head: {
    id: "StoryView.PlayerCountsCard.head",
    defaultMessage: "{count, plural, one {Solo} other {# players}}",
  },
  subtitle: {
    id: "StoryView.PlayerCountsCard.subtitle",
    defaultMessage:
      "{share} of your plays were {count, plural, =1 {solo} other {with # players}}, more than with any other player count.",
  },
});

interface PlayerCountsCardProps {
  counts: PlayerCounts;
  hasDuelistBadge: boolean;
}

export default function PlayerCountsCard({
  counts,
  hasDuelistBadge,
}: PlayerCountsCardProps) {
  const intl = useIntl();
  const { formatPercent } = useFormat();
  const { getGame } = useStory();

  const largestPlayed =
    counts.distribution[counts.distribution.length - 1].playerCount;
  const largestShown = Math.min(MAX_SEPARATE_COUNT, largestPlayed);
  // Most games need two or more, so an empty solo bar is left out.
  const smallestShown = counts.distribution.some(
    (entry) => entry.playerCount === 1 && entry.plays > 0,
  )
    ? 1
    : 2;
  const bars = Array(largestShown - smallestShown + 1)
    .keys()
    .map((index) => {
      const playerCount = smallestShown + index;
      const isLast = playerCount === MAX_SEPARATE_COUNT;
      const value = counts.distribution
        .filter((entry) =>
          isLast
            ? entry.playerCount >= playerCount
            : entry.playerCount === playerCount,
        )
        .reduce((sum, entry) => sum + entry.plays, 0);
      return {
        key: playerCount,
        label:
          isLast && largestPlayed > MAX_SEPARATE_COUNT
            ? `${playerCount}+`
            : String(playerCount),
        value,
      };
    })
    .toArray();
  // A most common count above 8 falls into the "8+" bar.
  const found = bars.findIndex((bar) => bar.key === counts.mostCommon);
  const peakIndex = found === -1 ? bars.length - 1 : found;
  const total = bars.reduce((sum, bar) => sum + bar.value, 0);
  const mostCommonPlays = counts.distribution.find(
    (entry) => entry.playerCount === counts.mostCommon,
  )!.plays;

  return (
    <DistributionLayout
      chapter={Chapter.Plays}
      badge={hasDuelistBadge ? BadgeId.Duelist : undefined}
      kicker={
        <FormattedMessage
          id="StoryView.PlayerCountsCard.kicker"
          defaultMessage="Player counts"
        />
      }
      head={intl.formatMessage(MESSAGES.head, { count: counts.mostCommon })}
      subtitle={intl.formatMessage(MESSAGES.subtitle, {
        share: formatPercent(mostCommonPlays / total),
        count: counts.mostCommon,
      })}
      bars={bars}
      peakIndex={peakIndex}
      title={
        <FormattedMessage
          id="StoryView.PlayerCountsCard.title"
          defaultMessage="Plays by player count"
        />
      }
      note={
        counts.largest.playerCount > 2 && (
          <FormattedMessage
            id="StoryView.PlayerCountsCard.note"
            defaultMessage="Largest table: «{game}» with {count} players."
            values={{
              count: counts.largest.playerCount,
              game: getGame(counts.largest.gameId).name,
            }}
          />
        )
      }
    />
  );
}
