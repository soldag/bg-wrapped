import { FormattedMessage, defineMessage, useIntl } from "react-intl";

import { useStory } from "@/components/views/StoryView/contexts/StoryContext";
import FeaturedGameLayout from "@/components/views/StoryView/layouts/FeaturedGameLayout";
import { useFormat } from "@/hooks/useFormat";
import type { CooledOff } from "@/stats/play/cooledOff";
import { Chapter } from "@/types/chapters";

const HEADLINE_MESSAGE = defineMessage({
  id: "StoryView.CooledOffCard.headline",
  defaultMessage: "This used to be a regular",
});

interface CooledOffCardProps {
  cooledOff: CooledOff;
}

export default function CooledOffCard({ cooledOff }: CooledOffCardProps) {
  const intl = useIntl();
  const { formatNumber } = useFormat();
  const { stats, getGame } = useStory();

  return (
    <FeaturedGameLayout
      headline={intl.formatMessage(HEADLINE_MESSAGE)}
      chapter={Chapter.Games}
      kicker={
        <FormattedMessage
          id="StoryView.CooledOffCard.kicker"
          defaultMessage="Cooled off"
        />
      }
      game={getGame(cooledOff.gameId)}
      fact={formatNumber(cooledOff.previousPlays)}
      factLabel={
        <FormattedMessage
          id="StoryView.CooledOffCard.label"
          defaultMessage="plays {partial, select, true {by this time the year before} other {the year before}}, {plays, plural, =0 {none} other {only #}} in {year}"
          values={{
            partial: cooledOff.isPartial,
            plays: cooledOff.plays,
            year: stats.year,
          }}
        />
      }
    />
  );
}
