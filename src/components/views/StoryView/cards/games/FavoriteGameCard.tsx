import { FormattedMessage, defineMessage, useIntl } from "react-intl";

import { useStory } from "@/components/views/StoryView/contexts/StoryContext";
import FeaturedGameLayout from "@/components/views/StoryView/layouts/FeaturedGameLayout";
import { useFormat } from "@/hooks/useFormat";
import type { FavoriteGame } from "@/stats/play/favoriteGame";
import { Chapter } from "@/types/chapters";

const HEADLINE_MESSAGE = defineMessage({
  id: "StoryView.FavoriteGameCard.headline",
  defaultMessage: "This game is your number one",
});

interface FavoriteGameCardProps {
  favorite: FavoriteGame;
}

export default function FavoriteGameCard({ favorite }: FavoriteGameCardProps) {
  const intl = useIntl();
  const { formatNumber } = useFormat();
  const { getGame } = useStory();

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
          defaultMessage="With {rating} {count, plural, one {point} other {points}}, it is your highest rated game this year."
          values={{
            rating: formatNumber(favorite.favorite.rating, 1),
            count: favorite.favorite.rating,
          }}
        />
      }
    />
  );
}
