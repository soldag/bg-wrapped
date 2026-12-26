import { FormattedMessage, defineMessage, useIntl } from "react-intl";

import { useStory } from "@/components/views/StoryView/contexts/StoryContext";
import FeaturedPersonLayout from "@/components/views/StoryView/layouts/FeaturedPersonLayout";
import { useFormat } from "@/hooks/useFormat";
import type { DiscoveryPartner } from "@/stats/social/discoveryPartner";
import { BadgeId } from "@/types/badges";
import { Chapter } from "@/types/chapters";

const HEADLINE_MESSAGE = defineMessage({
  id: "StoryView.DiscoveryPartnerCard.headline",
  defaultMessage: "No one discovered more with you",
});

interface DiscoveryPartnerCardProps {
  partner: DiscoveryPartner;
}

export default function DiscoveryPartnerCard({
  partner,
}: DiscoveryPartnerCardProps) {
  const intl = useIntl();
  const { formatNumber } = useFormat();
  const { getPlayer } = useStory();

  return (
    <FeaturedPersonLayout
      chapter={Chapter.Social}
      badge={BadgeId.DiscoveryDuo}
      kicker={
        <FormattedMessage
          id="StoryView.DiscoveryPartnerCard.kicker"
          defaultMessage="Discovery partner"
        />
      }
      headline={intl.formatMessage(HEADLINE_MESSAGE)}
      name={getPlayer(partner.playerId).name}
      fact={formatNumber(partner.games)}
      factLabel={
        <FormattedMessage
          id="StoryView.DiscoveryPartnerCard.fact"
          defaultMessage={
            "of your {newGames}\u00a0new games you discovered together"
          }
          values={{ newGames: partner.newGames }}
        />
      }
    />
  );
}
