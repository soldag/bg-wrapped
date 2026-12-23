import { clsx } from "clsx";
import { type ReactNode, useLayoutEffect, useRef, useState } from "react";

import CoverImage from "@/components/common/CoverImage";
import CardFooter from "@/components/views/StoryView/components/card/CardFooter";
import CardHeader from "@/components/views/StoryView/components/card/CardHeader";
import CardShell from "@/components/views/StoryView/components/card/CardShell";
import Kicker from "@/components/views/StoryView/components/card/Kicker";
import { getStaggerStyle } from "@/components/views/StoryView/utils/styles";
import type { Game } from "@/data/model";
import type { BadgeId } from "@/types/badges";
import type { Chapter } from "@/types/chapters";
import { CoverFit, CoverVariant } from "@/types/cover";

// Mirror the classes below: gap-1 between tiles, p-2 around a grid, gap-2
// between the sides, and about 80px for the count and label above each grid.
const MIN_COLUMNS = 3;
const MAX_COLUMNS = 8;
const TILE_GAP = 3;
const PANEL_PADDING = 20;
const SIDE_HEADER = 80;
const SIDE_GAP = 10;

interface TileFit {
  columns: number;
  /** How many tiles fit; fewer than requested when even the most columns overflow. */
  capacity: number;
}

/** The fewest columns that fit the height, so covers come out as large as possible. */
function fitTiles(tiles: number, width: number, height: number): TileFit {
  const gridWidth = (width - SIDE_GAP) / 2 - PANEL_PADDING;
  const gridHeight = height - SIDE_HEADER - PANEL_PADDING;
  const getTileSize = (columns: number) =>
    (gridWidth - (columns - 1) * TILE_GAP) / columns;
  for (let columns = MIN_COLUMNS; columns <= MAX_COLUMNS; columns += 1) {
    const rows = Math.ceil(tiles / columns);
    if (rows * getTileSize(columns) + (rows - 1) * TILE_GAP <= gridHeight) {
      return { columns, capacity: tiles };
    }
  }

  const rows = Math.max(
    1,
    Math.floor((gridHeight + TILE_GAP) / (getTileSize(MAX_COLUMNS) + TILE_GAP)),
  );
  return { columns: MAX_COLUMNS, capacity: rows * MAX_COLUMNS };
}

const DEFAULT_TILES = { columns: 8, capacity: 48 };

function useFitTiles(tiles: number) {
  const ref = useRef<HTMLDivElement>(null);
  const [fit, setFit] = useState(DEFAULT_TILES);

  useLayoutEffect(() => {
    const element = ref.current;
    if (!element || typeof ResizeObserver === "undefined") {
      return;
    }

    const update = () =>
      setFit(fitTiles(tiles, element.clientWidth, element.clientHeight));
    update();
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => observer.disconnect();
  }, [tiles]);

  return { ref, ...fit };
}

interface CollectionFlowLayoutProps {
  chapter: Chapter;
  kicker: ReactNode;
  inGames: Game[];
  outGames: Game[];
  inLabel: ReactNode;
  outLabel: ReactNode;
  quote?: string;
  note?: ReactNode;
  badge?: BadgeId;
}

interface SideProps {
  games: Game[];
  columns: number;
  capacity: number;
  label: ReactNode;
  sign: string;
  isFilled: boolean;
}

function Side({ games, columns, capacity, label, sign, isFilled }: SideProps) {
  const count = games.length;
  // The "+N" tile spans 2 × 2 cells when it can, so its number stays readable.
  const rows = Math.ceil(capacity / columns);
  const moreSpan = rows >= 2 && columns >= 2 ? 2 : 1;
  const shown =
    count > capacity
      ? games.slice(0, Math.max(0, capacity - moreSpan * moreSpan))
      : games;
  const more = `+${count - shown.length}`;

  return (
    // First, so it doesn't hide the tiles appearing in it.
    <div
      className="flex animate-lift-in flex-col gap-2"
      style={getStaggerStyle(0)}
    >
      <span className="font-display text-display-xl font-extrabold">
        {sign}
        {count}
      </span>
      <span className="text-detail/none font-extrabold tracking-caps uppercase">
        {label}
      </span>
      <div className="rounded-tile bg-paper p-2">
        <div
          className="grid animate-sweep-down grid-flow-dense gap-1"
          style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
          aria-hidden="true"
        >
          {shown.map((game) => (
            <span
              key={game.id}
              className={clsx(
                "relative block aspect-square overflow-hidden rounded-segment",
                !isFilled && "opacity-60 grayscale",
              )}
            >
              {/* Out of the flow, so a tall cover can't stretch its row. */}
              <CoverImage
                game={game}
                variant={CoverVariant.Thumb}
                maxWidth="100%"
                maxHeight="100%"
                fit={CoverFit.Cover}
                className="absolute inset-0"
                fallback={
                  <span
                    className={clsx(
                      "absolute inset-0 rounded-segment",
                      isFilled
                        ? "bg-ink"
                        : "shadow-[inset_0_0_0_1.5px_var(--color-ink)]",
                    )}
                  />
                }
              />
            </span>
          ))}
          {shown.length < count && (
            <span
              className="@container flex aspect-square items-center justify-center rounded-segment bg-ink/12"
              style={{
                gridColumn: `${columns - moreSpan + 1} / span ${moreSpan}`,
                gridRow: `${rows - moreSpan + 1} / span ${moreSpan}`,
              }}
            >
              {/* Sized to the tile: condensed digits are about 0.5em wide. */}
              <span
                className="font-display leading-none font-extrabold tracking-number"
                style={{
                  fontSize: `${Math.min(60, 92 / (more.length * 0.5))}cqw`,
                }}
              >
                {more}
              </span>
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

export default function CollectionFlowLayout({
  chapter,
  kicker,
  inGames,
  outGames,
  inLabel,
  outLabel,
  quote,
  note,
  badge,
}: CollectionFlowLayoutProps) {
  const { ref, columns, capacity } = useFitTiles(
    Math.max(inGames.length, outGames.length),
  );

  return (
    <CardShell chapter={chapter}>
      <Kicker>{kicker}</Kicker>
      <CardHeader chapter={chapter} badge={badge} title={quote} />
      <div ref={ref} className="flex min-h-0 flex-1 flex-col justify-end">
        <div className="grid grid-cols-2 items-end gap-2">
          <Side
            games={inGames}
            columns={columns}
            capacity={capacity}
            label={inLabel}
            sign="+"
            isFilled
          />
          <Side
            games={outGames}
            columns={columns}
            capacity={capacity}
            label={outLabel}
            sign="−"
            isFilled={false}
          />
        </div>
      </div>
      <CardFooter note={note} noteAnimationOrder={2} />
    </CardShell>
  );
}
