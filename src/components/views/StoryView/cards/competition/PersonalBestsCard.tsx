import { FormattedMessage, defineMessage, useIntl } from "react-intl";

import GameList from "@/components/views/StoryView/components/card/GameList";
import { useStory } from "@/components/views/StoryView/contexts/StoryContext";
import BigNumberLayout from "@/components/views/StoryView/layouts/BigNumberLayout";
import { toGameEntry } from "@/components/views/StoryView/utils/entries";
import { useFormat } from "@/hooks/useFormat";
import type { PersonalBests } from "@/stats/competition/personalBests";
import { Units } from "@/translations/messages/Units";
import { Chapter } from "@/types/chapters";

const HEADLINE_MESSAGE = defineMessage<{ count: number }>({
  id: "StoryView.PersonalBestsCard.headline",
  defaultMessage:
    "{count, plural, one {new personal best} other {new personal bests}}",
});

interface PersonalBestsCardProps {
  personalBests: PersonalBests;
}

export default function PersonalBestsCard({
  personalBests,
}: PersonalBestsCardProps) {
  const intl = useIntl();
  const { formatNumber, formatDate } = useFormat();
  const { getGame } = useStory();

  const [top] = personalBests.games;

  return (
    <BigNumberLayout
      chapter={Chapter.Competition}
      kicker={
        <FormattedMessage
          id="StoryView.PersonalBestsCard.kicker"
          defaultMessage="Personal bests"
        />
      }
      value={formatNumber(personalBests.count)}
      headline={intl.formatMessage(HEADLINE_MESSAGE, {
        count: personalBests.count,
      })}
      panel={
        <GameList
          rows={personalBests.games.map((best) =>
            toGameEntry(getGame(best.gameId), {
              detail: (
                <FormattedMessage
                  id="StoryView.PersonalBestsCard.previous"
                  defaultMessage="{date} · previously {score}"
                  values={{
                    date: formatDate(best.date),
                    score: formatNumber(best.previous),
                  }}
                />
              ),
              value: formatNumber(best.score),
              unit: (
                <FormattedMessage
                  {...Units.points}
                  values={{ count: best.score }}
                />
              ),
            }),
          )}
          more={personalBests.count - personalBests.games.length}
        />
      }
      note={
        <FormattedMessage
          id="StoryView.PersonalBestsCard.note"
          defaultMessage="{plays, plural, one {In «{game}», you broke your record on the very next play.} other {In «{game}», it took # plays to break your record.}}"
          values={{ game: getGame(top.gameId).name, plays: top.playsToBreak }}
        />
      }
    />
  );
}
