import { Globe } from "lucide-react";
import type { RefObject } from "react";
import { FormattedMessage, useIntl } from "react-intl";

import SummaryHeader from "@/components/views/StoryView/cards/summary/SummaryHeader";
import SummaryMonths from "@/components/views/StoryView/cards/summary/SummaryMonths";
import SummaryTile from "@/components/views/StoryView/cards/summary/SummaryTile";
import SummaryTiles from "@/components/views/StoryView/cards/summary/SummaryTiles";
import { useStory } from "@/components/views/StoryView/contexts/StoryContext";
import { useFormat } from "@/hooks/useFormat";
import {
  AXIS_POLES,
  getPersonalityTexts,
} from "@/translations/messages/Personalities";

const TOP_GAMES_COUNT = 5;
const APP_URL = "soldag.github.io/bg-wrapped";

interface SummaryCardProps {
  contentRef?: RefObject<HTMLElement | null>;
}

interface SummaryGame {
  gameId: number;
  plays: number;
  minutes?: number;
}

export default function SummaryCard({ contentRef }: SummaryCardProps) {
  const intl = useIntl();
  const { formatNumber, formatHoursShort } = useFormat();
  const { stats, getGame } = useStory();

  const topGames: SummaryGame[] = (
    stats.topGamesByTime ??
    stats.topGames ??
    []
  ).slice(0, TOP_GAMES_COUNT);
  const personality = stats.personality;

  return (
    <section
      ref={contentRef}
      className="flex size-full flex-col gap-2 bg-ink p-6 text-paper"
      data-testid="summary-content"
    >
      <SummaryHeader />
      <SummaryTiles />
      {personality && (
        <SummaryTile
          colorClassName="bg-profile"
          title={
            <FormattedMessage
              id="StoryView.SummaryCard.personality"
              defaultMessage="Personality"
            />
          }
        >
          <div className="-mb-1 font-display text-display-sm font-extrabold uppercase">
            <FormattedMessage {...getPersonalityTexts(personality).title} />
          </div>
          <div className="text-detail/normal font-bold">
            {/* The title's axis first, the others in their usual order. */}
            {[
              ...personality.axes.filter(
                (axis) => axis.axis === personality.dominantAxis,
              ),
              ...personality.axes.filter(
                (axis) => axis.axis !== personality.dominantAxis,
              ),
            ]
              .map((axis) =>
                intl.formatMessage(
                  AXIS_POLES[axis.axis][axis.isFirstPole ? 0 : 1],
                ),
              )
              .join(" · ")}
          </div>
        </SummaryTile>
      )}
      {topGames.length > 0 && (
        <SummaryTile
          colorClassName="bg-games"
          aside={
            stats.topGamesByTime ? (
              <FormattedMessage
                id="StoryView.SummaryCard.topGamesByTime"
                defaultMessage="by play time"
              />
            ) : (
              <FormattedMessage
                id="StoryView.SummaryCard.topGamesByPlays"
                defaultMessage="by plays"
              />
            )
          }
          title={
            <FormattedMessage
              id="StoryView.SummaryCard.topGames"
              defaultMessage="Top games"
            />
          }
        >
          <ol className="flex flex-col gap-2">
            {topGames.map((entry, index) => (
              <li
                key={entry.gameId}
                className="grid grid-cols-[18px_minmax(0,1fr)_auto] items-center gap-2"
              >
                <span className="font-display text-display-2xs/none font-extrabold">
                  {index + 1}
                </span>
                <span className="truncate text-body/snug font-bold">
                  {getGame(entry.gameId).name}
                </span>
                <span className="text-chip/none font-bold whitespace-nowrap tabular-nums">
                  {entry.minutes === undefined
                    ? formatNumber(entry.plays)
                    : formatHoursShort(entry.minutes)}
                </span>
              </li>
            ))}
          </ol>
        </SummaryTile>
      )}
      <SummaryMonths />
      <p className="-mb-2 flex items-center justify-center gap-1 text-caption/none font-semibold opacity-60">
        <Globe className="size-3 flex-none" strokeWidth={2.25} />
        {/* The globe marks it as an address, so the scheme can go. */}
        {APP_URL}
      </p>
    </section>
  );
}
