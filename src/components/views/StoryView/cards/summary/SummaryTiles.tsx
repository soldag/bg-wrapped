import { clsx } from "clsx";
import { FormattedMessage } from "react-intl";

import { useStory } from "@/components/views/StoryView/contexts/StoryContext";
import { useFormat } from "@/hooks/useFormat";
import { CHAPTER_BG, Chapter } from "@/types/chapters";

interface StatProps {
  value: string;
  unit?: React.ReactNode;
  label: React.ReactNode;
  colorClassName: string;
}

interface Tile extends StatProps {
  key: string;
}
type MaybeTile = Tile | null | undefined;

function Stat({ value, unit, label, colorClassName }: StatProps) {
  return (
    <div className={clsx("rounded-tile px-2 py-2 text-ink", colorClassName)}>
      <div className="font-display text-display-sm font-extrabold whitespace-nowrap tabular-nums">
        {value}
        {unit && <span className="ml-1 text-lead">{unit}</span>}
      </div>
      <div className="text-caption/normal font-bold">{label}</div>
    </div>
  );
}

export default function SummaryTiles() {
  const { stats } = useStory();
  const { formatNumber, formatHours, formatHoursUnit, formatPercent } =
    useFormat();

  const totals = stats.totals;

  // Ordered so tiles of the same color sit apart.
  const getPlaysTile = (): MaybeTile =>
    totals && {
      key: "plays",
      colorClassName: CHAPTER_BG[Chapter.Plays],
      value: formatNumber(totals.plays),
      label: (
        <FormattedMessage
          id="StoryView.SummaryCard.plays"
          defaultMessage="plays"
        />
      ),
    };

  const getDaysTile = (): MaybeTile =>
    totals && {
      key: "days",
      colorClassName: CHAPTER_BG[Chapter.Plays],
      value: formatNumber(totals.daysPlayed),
      label: (
        <FormattedMessage
          id="StoryView.SummaryCard.days"
          defaultMessage="game days"
        />
      ),
    };

  const getHoursTile = (): MaybeTile =>
    totals?.minutes === undefined
      ? undefined
      : {
          key: "hours",
          colorClassName: CHAPTER_BG[Chapter.Plays],
          value: formatHours(totals.minutes),
          unit: formatHoursUnit(totals.minutes),
          label: (
            <FormattedMessage
              id="StoryView.SummaryCard.hours"
              defaultMessage="play time"
            />
          ),
        };

  const getTimeTile = (): MaybeTile => getHoursTile() ?? getDaysTile();

  const getGamesTile = (): MaybeTile =>
    totals && {
      key: "games",
      colorClassName: CHAPTER_BG[Chapter.Games],
      value: formatNumber(totals.distinctGames),
      label: (
        <FormattedMessage
          id="StoryView.SummaryCard.games"
          defaultMessage="games"
        />
      ),
    };

  const getCoPlayersTile = (): MaybeTile =>
    stats.coPlayers && {
      key: "coPlayers",
      colorClassName: CHAPTER_BG[Chapter.Social],
      value: formatNumber(stats.coPlayers.distinct),
      label: (
        <FormattedMessage
          id="StoryView.SummaryCard.coPlayers"
          defaultMessage="co-players"
        />
      ),
    };

  const overall = stats.winRates?.overall;

  const getWinRateTile = (): MaybeTile =>
    overall && {
      key: "winRate",
      colorClassName: CHAPTER_BG[Chapter.Competition],
      value: formatPercent(overall.rate),
      label: (
        <FormattedMessage
          id="StoryView.SummaryCard.winRate"
          defaultMessage="win rate"
        />
      ),
    };

  const getAcquiredTile = (): MaybeTile =>
    stats.isOwner && stats.inAndOut
      ? {
          key: "acquired",
          colorClassName: CHAPTER_BG[Chapter.Collection],
          value: formatNumber(stats.inAndOut.acquired.total),
          label: (
            <FormattedMessage
              id="StoryView.SummaryCard.acquired"
              defaultMessage="new arrivals"
            />
          ),
        }
      : undefined;

  const acquiredTile = getAcquiredTile();
  // Co-player reviews: game days fill the gap left by the collection tile.
  const extraDaysTile =
    !acquiredTile && totals?.minutes !== undefined ? getDaysTile() : undefined;
  const tiles = [
    getPlaysTile(),
    getGamesTile(),
    getTimeTile(),
    getCoPlayersTile(),
    extraDaysTile,
    getWinRateTile(),
    acquiredTile,
  ].filter((tile): tile is Tile => tile != null);
  if (tiles.length === 0) {
    return null;
  }

  return (
    <div className="grid grid-cols-3 gap-2">
      {tiles.map(({ key, ...tile }) => (
        <Stat key={key} {...tile} />
      ))}
    </div>
  );
}
