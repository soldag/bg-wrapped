import { clsx } from "clsx";
import type { ReactNode } from "react";
import { useIntl } from "react-intl";

import CoverImage from "@/components/common/CoverImage";
import CardFooter from "@/components/views/StoryView/components/card/CardFooter";
import CardShell from "@/components/views/StoryView/components/card/CardShell";
import CenteredFigure from "@/components/views/StoryView/components/card/CenteredFigure";
import CoverFallback from "@/components/views/StoryView/components/card/CoverFallback";
import DisplayNumber from "@/components/views/StoryView/components/card/DisplayNumber";
import Headline from "@/components/views/StoryView/components/card/Headline";
import Kicker from "@/components/views/StoryView/components/card/Kicker";
import PaperPanel from "@/components/views/StoryView/components/card/PaperPanel";
import { StreakCellKind } from "@/components/views/StoryView/utils/enums";
import { getTileDelayStyle } from "@/components/views/StoryView/utils/styles";
import type { Game } from "@/data/model";
import { useFormat } from "@/hooks/useFormat";
import { CHAPTER_TEXT, type Chapter } from "@/types/chapters";
import { CoverFit, CoverVariant } from "@/types/cover";
import {
  type IsoDate,
  getWeekday,
  toUtcDate,
  withUtcTimeZone,
} from "@/utils/date";

const LARGE_CELL_MAX_UNITS = 14;
const LARGE_COLUMNS = 7;
const SMALL_COLUMNS = 10;
const MAX_CELLS = SMALL_COLUMNS * 6;
/** Weeks shown around the dots in streaks over three weeks. */
const EDGE_WEEKS = 1;

interface GameCell {
  kind: StreakCellKind.Game;
  game: Game;
}

interface CountCell {
  kind: StreakCellKind.Count;
  value: string;
}

export type StreakCell = GameCell | CountCell;

interface CellContentProps {
  cell: StreakCell;
  chapter: Chapter;
  size: number;
}

function CellContent({ cell, chapter, size }: CellContentProps) {
  if (cell.kind === StreakCellKind.Count) {
    return cell.value;
  }

  return (
    <CoverImage
      game={cell.game}
      variant={CoverVariant.Thumb}
      maxWidth={size}
      maxHeight={size}
      fit={CoverFit.Cover}
      fallback={<CoverFallback game={cell.game} chapter={chapter} />}
    />
  );
}

interface CalendarRowsProps {
  cells: StreakCell[];
  offset: number;
  renderCell: (index: number) => ReactNode;
}

function CalendarRows({ cells, offset, renderCell }: CalendarRowsProps) {
  // Negative slots are empty (-1, -2, …); others are cell indices.
  const slots = [
    ...Array(offset)
      .keys()
      .map((index) => -1 - index),
    ...cells.keys(),
  ];
  const weeks: number[][] = [];
  for (let index = 0; index < slots.length; index += 7) {
    weeks.push(slots.slice(index, index + 7));
  }

  const renderWeek = (week: number[], key: number) => (
    <div key={key} className="grid grid-cols-7 gap-1">
      {week.map((slot) => (slot < 0 ? <span key={slot} /> : renderCell(slot)))}
    </div>
  );

  if (weeks.length <= EDGE_WEEKS * 2 + 1) {
    return weeks.map(renderWeek);
  }

  return (
    <>
      {weeks.slice(0, EDGE_WEEKS).map(renderWeek)}
      {/* Dots rather than "…", which sits on the baseline. */}
      <span className="flex h-11 items-center justify-center gap-2">
        <span className="size-2 rounded-full bg-ink" />
        <span className="size-2 rounded-full bg-ink" />
        <span className="size-2 rounded-full bg-ink" />
      </span>
      {weeks
        .slice(-EDGE_WEEKS)
        .map((week, index) =>
          renderWeek(week, weeks.length - EDGE_WEEKS + index),
        )}
    </>
  );
}

interface StreakLayoutProps {
  chapter: Chapter;
  kicker: ReactNode;
  length: number;
  value: string;
  headline: string;
  start: IsoDate;
  end: IsoDate;
  cells: StreakCell[];
  /** Lays cells out as a Monday-first calendar instead of a chain. */
  isCalendar?: boolean;
  note?: ReactNode;
}

export default function StreakLayout({
  chapter,
  kicker,
  length,
  value,
  headline,
  start,
  end,
  cells,
  isCalendar = false,
  note,
}: StreakLayoutProps) {
  const intl = useIntl();
  const { formatWeekdayName } = useFormat();

  const offset = isCalendar ? getWeekday(start) - 1 : 0;
  const isLarge = isCalendar || length <= LARGE_CELL_MAX_UNITS;
  const columns = isLarge ? LARGE_COLUMNS : SMALL_COLUMNS;
  const cellSize = isLarge ? 40 : 24;
  const isTruncated = !isCalendar && length > MAX_CELLS;
  const shown = isTruncated ? cells.slice(0, MAX_CELLS - 1) : cells;
  const range = intl.formatDateTimeRange(
    toUtcDate(start),
    toUtcDate(end),
    withUtcTimeZone({ month: "short", day: "numeric" }),
  );
  const tileClass = clsx(
    "flex animate-tile items-center justify-center overflow-hidden rounded-cell font-display font-extrabold",
    isLarge ? "text-lead/none" : "text-chip/none",
    isCalendar ? "h-11" : "aspect-square",
  );
  const cellClass = clsx(tileClass, "bg-ink", CHAPTER_TEXT[chapter]);
  const more = isTruncated && (
    <span
      className={clsx(tileClass, "bg-ink/12 text-ink")}
      style={getTileDelayStyle(shown.length)}
    >
      <span className="mr-[0.12em]">+</span>
      {length - shown.length}
    </span>
  );

  return (
    <CardShell chapter={chapter}>
      <Kicker>{kicker}</Kicker>
      <CenteredFigure chapter={chapter}>
        <DisplayNumber text={value} />
        <Headline text={headline} className="mt-4" />
      </CenteredFigure>
      <CardFooter note={note} noteAnimationOrder={2}>
        {/* First, so it doesn't hide the tiles popping up in it. */}
        <PaperPanel className="flex flex-col gap-3" animationOrder={0}>
          <p className="text-body/none font-extrabold">{range}</p>
          {isCalendar ? (
            <div className="flex flex-col gap-1" aria-hidden="true">
              <div className="grid grid-cols-7 gap-1">
                {Array(7)
                  .keys()
                  .map((index) => (
                    <span
                      key={index}
                      className="text-center text-caption/none font-extrabold tracking-caps uppercase opacity-60"
                    >
                      {formatWeekdayName(index, "short")}
                    </span>
                  ))
                  .toArray()}
              </div>
              <CalendarRows
                cells={cells}
                offset={offset}
                renderCell={(index) => (
                  <span
                    key={index}
                    className={cellClass}
                    style={getTileDelayStyle(index)}
                  >
                    <CellContent
                      cell={cells[index]}
                      chapter={chapter}
                      size={cellSize}
                    />
                  </span>
                )}
              />
            </div>
          ) : (
            <div
              className="grid gap-1"
              style={{
                gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
              }}
              aria-hidden="true"
            >
              {shown
                .keys()
                .map((index) => (
                  <span
                    key={index}
                    className={cellClass}
                    style={getTileDelayStyle(index)}
                  >
                    <CellContent
                      cell={shown[index]}
                      chapter={chapter}
                      size={cellSize}
                    />
                  </span>
                ))
                .toArray()}
              {more}
            </div>
          )}
        </PaperPanel>
      </CardFooter>
    </CardShell>
  );
}
