import { FormattedMessage, defineMessage, useIntl } from "react-intl";

import { useStory } from "@/components/views/StoryView/contexts/StoryContext";
import HeadToHeadLayout, {
  type RecordRow,
} from "@/components/views/StoryView/layouts/HeadToHeadLayout";
import { useFormat } from "@/hooks/useFormat";
import type { GameTally, WinRates } from "@/stats/competition/winRates";
import { Chapter } from "@/types/chapters";

const HEADLINE_MESSAGE = defineMessage({
  id: "StoryView.WinRatesCard.headline",
  defaultMessage: "of your plays ended in a win for you",
});

function getDistanceFromEven(tally: GameTally): number {
  return Math.abs(tally.wins / tally.plays - 0.5);
}

interface WinRatesCardProps {
  winRates: WinRates;
}

export default function WinRatesCard({ winRates }: WinRatesCardProps) {
  const intl = useIntl();
  const { formatPercent } = useFormat();
  const { getGame } = useStory();

  const { competitive, coop } = winRates;
  const rows: RecordRow[] =
    competitive && coop
      ? [
          {
            key: "competitive",
            name: (
              <FormattedMessage
                id="StoryView.WinRatesCard.competitive"
                defaultMessage="Competitive"
              />
            ),
            wins: competitive.wins,
            losses: competitive.losses,
          },
          {
            key: "coop",
            name: (
              <FormattedMessage
                id="StoryView.WinRatesCard.coop"
                defaultMessage="Co-op"
              />
            ),
            wins: coop.wins,
            losses: coop.losses,
          },
        ]
      : [];

  // Without a table to compare, the single tally becomes a sentence.
  const onlyCompetitiveSubtitle = competitive && !coop && (
    <FormattedMessage
      id="StoryView.WinRatesCard.onlyCompetitive"
      defaultMessage="You won {wins, number} competitive {wins, plural, one {play} other {plays}} and lost {losses, number}."
      values={{ wins: competitive.wins, losses: competitive.losses }}
    />
  );

  const onlyCoopSubtitle = coop && !competitive && (
    <FormattedMessage
      id="StoryView.WinRatesCard.onlyCoop"
      defaultMessage="Together you won {wins, number} co-op {wins, plural, one {play} other {plays}} and lost {losses, number}."
      values={{ wins: coop.wins, losses: coop.losses }}
    />
  );

  const competitiveStandout = competitive?.standout;
  const coopStandout = coop?.standout;

  // One fact per chip: the standout further from 50%.
  const isCompetitiveNoteShown =
    competitiveStandout !== undefined &&
    (coopStandout === undefined ||
      getDistanceFromEven(competitiveStandout) >=
        getDistanceFromEven(coopStandout));

  const competitiveNote = competitiveStandout && (
    <FormattedMessage
      id="StoryView.WinRatesCard.competitiveNote"
      defaultMessage="Anyone who wants to challenge you shouldn't suggest «{game}»: {wins} of {plays} plays went to you."
      values={{
        game: getGame(competitiveStandout.gameId).name,
        wins: competitiveStandout.wins,
        plays: competitiveStandout.plays,
      }}
    />
  );

  const coopNote = coopStandout && (
    <FormattedMessage
      id="StoryView.WinRatesCard.coopNote"
      defaultMessage="«{game}» remains your final boss: {wins} of {plays} plays won."
      values={{
        game: getGame(coopStandout.gameId).name,
        wins: coopStandout.wins,
        plays: coopStandout.plays,
      }}
    />
  );

  return (
    <HeadToHeadLayout
      chapter={Chapter.Competition}
      kicker={
        <FormattedMessage
          id="StoryView.WinRatesCard.kicker"
          defaultMessage="Win rates"
        />
      }
      figure={formatPercent(winRates.overall.rate)}
      headline={intl.formatMessage(HEADLINE_MESSAGE)}
      subtitle={onlyCompetitiveSubtitle || onlyCoopSubtitle}
      rows={rows}
      note={isCompetitiveNoteShown ? competitiveNote : coopNote}
    />
  );
}
