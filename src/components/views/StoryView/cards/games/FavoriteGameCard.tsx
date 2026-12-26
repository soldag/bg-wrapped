import { FormattedMessage, defineMessage, useIntl } from "react-intl";

import { useStory } from "@/components/views/StoryView/contexts/StoryContext";
import FeaturedGameLayout from "@/components/views/StoryView/layouts/FeaturedGameLayout";
import { useFormat } from "@/hooks/useFormat";
import type { FavoriteGame } from "@/stats/play/favoriteGame";
import { Chapter } from "@/types/chapters";

/** BG Stats rates like BoardGameGeek, from 1 to 10. */
const MAX_RATING = 10;

const HEADLINE_MESSAGE = defineMessage({
  id: "StoryView.FavoriteGameCard.headline",
  defaultMessage: "Your personal game of the year",
});

interface FavoriteGameCardProps {
  favorite: FavoriteGame;
}

export default function FavoriteGameCard({ favorite }: FavoriteGameCardProps) {
  const intl = useIntl();
  const { formatNumber } = useFormat();
  const { getGame, stats } = useStory();

  return (
    <FeaturedGameLayout
      headline={intl.formatMessage(HEADLINE_MESSAGE)}
      chapter={Chapter.Games}
      kicker={
        <FormattedMessage
          id="StoryView.FavoriteGameCard.kicker"
          defaultMessage="Favorite game"
        />
      }
      game={getGame(favorite.favorite.gameId)}
      note={
        <FormattedMessage
          id="StoryView.FavoriteGameCard.note"
          defaultMessage={
            "Of all the games you played in {year}, you rated it highest, with {rating} out of {max}\u00a0stars."
          }
          values={{
            rating: formatNumber(favorite.favorite.rating, 1),
            max: MAX_RATING,
            year: stats.year,
          }}
        />
      }
    />
  );
}
