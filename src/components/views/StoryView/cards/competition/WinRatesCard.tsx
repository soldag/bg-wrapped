import { FormattedMessage, defineMessage, useIntl } from "react-intl";

import { useStory } from "@/components/views/StoryView/contexts/StoryContext";
import HeadToHeadLayout, {
  type RecordRow,
} from "@/components/views/StoryView/layouts/HeadToHeadLayout";
import { useFormat } from "@/hooks/useFormat";
import type { GameTally, WinRates } from "@/stats/competition/winRates";
import { Chapter } from "@/types/chapters";

/** From this win rate on, the player is hard to beat at a game. */
const HARD_TO_BEAT_RATE = 0.7;

const HEADLINE_MESSAGE = defineMessage({
  id: "StoryView.WinRatesCard.headline",
  defaultMessage: "of your plays were wins",
});

function getDistanceFromEven(tally: GameTally): number {
  return Math.abs(tally.wins / tally.plays - 0.5);
}

interface WinRatesCardProps {
  winRates: WinRates;
}

export default function WinRatesCard({ winRates }: WinRatesCardProps) {
  const intl = useIntl();
  const { formatPercent, formatMonthName } = useFormat();
  const { getGame } = useStory();

  const { competitive, coop, bestMonth } = winRates;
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
            winRate: competitive.rate,
          },
          {
            key: "coop",
            name: (
              <FormattedMessage
                id="StoryView.WinRatesCard.coop"
                defaultMessage="Co-op"
              />
            ),
            winRate: coop.rate,
          },
        ]
      : [];

  // Without a table to compare, the single tally becomes a sentence.
  const onlyCompetitiveSubtitle = competitive && !coop && (
    <FormattedMessage
      id="StoryView.WinRatesCard.onlyCompetitive"
      defaultMessage={
        "You won {wins, number}\u00a0competitive {wins, plural, one {play} other {plays}} and lost {losses, number}."
      }
      values={{ wins: competitive.wins, losses: competitive.losses }}
    />
  );

  const onlyCoopSubtitle = coop && !competitive && (
    <FormattedMessage
      id="StoryView.WinRatesCard.onlyCoop"
      defaultMessage={
        "Together you won {wins, number}\u00a0co-op {wins, plural, one {play} other {plays}} and lost {losses, number}."
      }
      values={{ wins: coop.wins, losses: coop.losses }}
    />
  );

  const bestMonthSubtitle = bestMonth && (
    <FormattedMessage
      id="StoryView.WinRatesCard.bestMonth"
      defaultMessage={
        "{month} was your month, with {wins}\u00a0wins in {plays}\u00a0plays."
      }
      values={{
        month: formatMonthName(bestMonth.month - 1, "long"),
        wins: bestMonth.wins,
        plays: bestMonth.plays,
      }}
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

  const competitiveValues = competitiveStandout && {
    game: getGame(competitiveStandout.gameId).name,
    wins: competitiveStandout.wins,
    plays: competitiveStandout.plays,
  };

  const competitiveNote =
    competitiveValues &&
    (competitiveValues.wins / competitiveValues.plays >= HARD_TO_BEAT_RATE ? (
      <FormattedMessage
        id="StoryView.WinRatesCard.hardToBeatNote"
        defaultMessage={
          "You're hard to beat at «{game}» and won {wins}\u00a0of {plays}\u00a0plays."
        }
        values={competitiveValues}
      />
    ) : (
      <FormattedMessage
        id="StoryView.WinRatesCard.competitiveNote"
        defaultMessage={
          "Your best game was «{game}», with {wins}\u00a0wins in {plays}\u00a0plays."
        }
        values={competitiveValues}
      />
    ));

  const coopNote = coopStandout && (
    <FormattedMessage
      id="StoryView.WinRatesCard.coopNote"
      defaultMessage={
        "«{game}» remains your final boss. You won {wins, plural, =0 {none} other {only #}} of {plays}\u00a0plays."
      }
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
          defaultMessage="Win rate"
        />
      }
      figure={formatPercent(winRates.overall.rate)}
      headline={intl.formatMessage(HEADLINE_MESSAGE)}
      subtitle={
        onlyCompetitiveSubtitle || onlyCoopSubtitle || bestMonthSubtitle
      }
      rows={rows}
      note={isCompetitiveNoteShown ? competitiveNote : coopNote}
    />
  );
}
