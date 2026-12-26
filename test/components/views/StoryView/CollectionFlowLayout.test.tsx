import { screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import CollectionFlowLayout from "@/components/views/StoryView/layouts/CollectionFlowLayout";
import { Chapter } from "@/types/chapters";
import { CoverVariant } from "@/types/cover";

import { createDataset, createRawGame } from "@test/helpers/fixtures";
import { renderWithIntl } from "@test/helpers/renderWithIntl";

// The free space the layout measures; the card content is 328px wide.
let freeHeight = 380;

function createGames(count: number) {
  const dataset = createDataset({
    games: [...Array(count).keys()].map((index) =>
      createRawGame(index + 1, `Game ${index + 1}`),
    ),
  });
  return [...dataset.games.values()];
}

/** The tile grid of the "in" side: its column count and its tiles. */
function renderInGrid(gameCount: number, outCount = 1) {
  const { container } = renderWithIntl(
    <CollectionFlowLayout
      chapter={Chapter.Collection}
      kicker="Kicker"
      title="How your shelf changed"
      coverVariant={CoverVariant.Thumb}
      inGames={createGames(gameCount)}
      outGames={createGames(outCount)}
      inLabel="In"
      outLabel="Out"
    />,
  );
  const grid = container.querySelector<HTMLElement>(
    "[style*='grid-template-columns']",
  );
  if (!grid) {
    throw new Error("No tile grid rendered");
  }

  const columns = Number(
    /repeat\((\d+)/.exec(grid.style.gridTemplateColumns)?.[1],
  );
  return { columns, tiles: grid.children.length };
}

describe("CollectionFlowLayout", () => {
  beforeEach(() => {
    freeHeight = 380;
    vi.spyOn(Element.prototype, "clientWidth", "get").mockReturnValue(328);
    vi.spyOn(Element.prototype, "clientHeight", "get").mockImplementation(
      () => freeHeight,
    );
    vi.stubGlobal(
      "ResizeObserver",
      class {
        observe() {}
        disconnect() {}
      },
    );
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("uses the fewest columns whose tiles fit the height", () => {
    // 2 × 139px wide grids; 41 tiles fit 280px in 5 columns, not 4.
    expect(renderInGrid(41)).toEqual({ columns: 5, tiles: 41 });
  });

  it("uses more columns when there is less height", () => {
    freeHeight = 250;
    expect(renderInGrid(41).columns).toBeGreaterThan(5);
  });

  it("shows a few games as large as the height allows", () => {
    freeHeight = 600;
    expect(renderInGrid(2).columns).toBe(1);
    freeHeight = 300;
    expect(renderInGrid(2).columns).toBe(2);
  });

  it("gives a single side the full width and leaves out the other", () => {
    // 308px wide: 2 tiles fit next to each other, 41 in 7 columns.
    expect(renderInGrid(2, 0).columns).toBe(2);
    expect(screen.queryByText("Out")).not.toBeInTheDocument();
    expect(renderInGrid(41, 0).columns).toBe(7);
  });

  it("shows the initials of games without a cover on both sides", () => {
    renderInGrid(1);
    expect(screen.getAllByRole("img", { hidden: true })).toHaveLength(2);
    expect(screen.getAllByText("G1")).toHaveLength(2);
  });

  it("caps the tiles at what fits in 8 columns and adds a +N tile", () => {
    // 15 rows of 8 fit; the 2 × 2 "+N" tile takes 4 of those 120 cells.
    expect(renderInGrid(141)).toEqual({ columns: 8, tiles: 117 });
    expect(screen.getByText("+25")).toBeInTheDocument();
  });
});
