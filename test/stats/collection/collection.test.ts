import type { RawGame } from "@/data/rawTypes";
import {
  computePatienceAward,
  computeTryBeforeYouBuy,
} from "@/stats/collection/buyingHabits";
import { computeFinallyPlayed } from "@/stats/collection/finallyPlayed";
import { computeInAndOut } from "@/stats/collection/inAndOut";
import { computeMoneySpent } from "@/stats/collection/moneySpent";
import { computeShelfOfShame } from "@/stats/collection/shelfOfShame";
import { computeShelfUtilization } from "@/stats/collection/shelfUtilization";
import { computeSoreLoser } from "@/stats/collection/soreLoser";

import {
  ME,
  createDataset,
  createDuel,
  createRawCopy,
  createRawGame,
} from "@test/helpers/fixtures";

function compact(date: string): string {
  return date.replaceAll("-", "");
}

/** A game with collection history `[[date, code], …]` and optional copy data. */
function owned(
  id: number,
  name: string,
  history: [string, number][],
  copy: { price?: string; currency?: string; acquired?: string } = {},
  overrides: Partial<RawGame> = {},
): RawGame {
  const last = history[history.length - 1]?.[1] ?? 0;
  return createRawGame(id, name, {
    metaData: {
      CollectionHistory: Object.fromEntries(
        history.map(([date, code]) => [compact(date), code]),
      ),
    },
    copies: [
      createRawCopy({
        statusOwned: (last % 1000) % 2 === 1,
        metaData: {
          PricePaid: copy.price ?? "",
          PricePaidCurrency: copy.currency ?? (copy.price ? "EUR" : ""),
          AcquisitionDate: copy.acquired ?? "",
        },
      }),
    ],
    ...overrides,
  });
}

/** An old wishlist entry: collection tracking started long before the other games. */
const TRACKED_BEFORE = owned(99, "Wish", [["2019-01-01", 2]]);

describe("owner-only", () => {
  it("omits collection stats for a co-player", () => {
    const ds = createDataset({
      games: [
        TRACKED_BEFORE,
        owned(10, "Amberfield", [["2026-01-01", 1]], { price: "30" }),
      ],
      plays: [{ game: 10, date: "2026-02-01", players: [ME, 2] }],
    });
    for (const stat of [
      computeInAndOut,
      computeMoneySpent,
      computeShelfUtilization,
    ]) {
      expect(stat(ds, 2026, 2)).toBeNull();
      expect(stat(ds, 2026, ME)).not.toBeNull();
    }
  });
});

describe("inAndOut", () => {
  it("counts base games only and reports the net change", () => {
    const ds = createDataset({
      games: [
        owned(10, "A", [["2026-01-01", 1]]),
        owned(
          11,
          "B",
          [["2026-02-01", 1]],
          {},
          { isBaseGame: false, isExpansion: true },
        ),
        owned(12, "C", [
          ["2020-01-01", 1],
          ["2026-03-01", 128],
        ]),
        owned(13, "D", [
          ["2020-01-01", 1],
          ["2026-03-01", 128],
        ]),
        owned(14, "E", [
          ["2020-01-01", 1],
          ["2026-04-01", 128],
        ]),
      ],
    });
    expect(computeInAndOut(ds, 2026, ME)).toEqual({
      acquired: { total: 1, gameIds: [10] },
      departed: { total: 3, gameIds: [12, 13, 14] },
      net: -2,
      collection: { start: 3, end: 1 },
    });
  });

  it("orders games by date and reports the collection size", () => {
    const ds = createDataset({
      games: [
        owned(10, "A", [
          ["2026-02-01", 1],
          ["2026-06-01", 128],
        ]),
        owned(11, "B", [
          ["2026-03-01", 1],
          ["2026-03-20", 128],
        ]),
        owned(12, "C", [
          ["2020-01-01", 1],
          ["2026-03-01", 128],
        ]),
      ],
    });
    const result = computeInAndOut(ds, 2026, ME)!;
    expect(result.departed.gameIds).toEqual([12, 11, 10]);
    expect(result.collection).toEqual({ start: 1, end: 0 });
  });

  it("lists a game bought back in the year once on each side", () => {
    const ds = createDataset({
      games: [
        TRACKED_BEFORE,
        owned(10, "A", [
          ["2026-02-01", 1],
          ["2026-05-01", 128],
          ["2026-09-01", 1],
        ]),
      ],
    });
    expect(computeInAndOut(ds, 2026, ME)).toEqual({
      acquired: { total: 1, gameIds: [10] },
      departed: { total: 1, gameIds: [10] },
      net: 1,
      collection: { start: 0, end: 1 },
    });
  });

  it("counts games added when tracking started as owned before", () => {
    const ds = createDataset({
      games: [
        owned(10, "A", [["2026-02-01", 1]]),
        owned(11, "B", [["2026-02-01", 1]]),
        owned(12, "Dated", [["2026-02-01", 1]], { acquired: "2026-01-20" }),
        owned(13, "Later", [["2026-03-01", 1]]),
      ],
    });
    expect(computeInAndOut(ds, 2026, ME)).toEqual({
      acquired: { total: 2, gameIds: [12, 13] },
      departed: { total: 0, gameIds: [] },
      net: 2,
      collection: { start: 2, end: 4 },
    });
  });

  it("attributes a game to its AcquisitionDate year", () => {
    const ds = createDataset({
      games: [owned(10, "A", [["2026-01-09", 1]], { acquired: "2025-12-18" })],
    });
    expect(computeInAndOut(ds, 2026, ME)).toBeNull();
    expect(computeInAndOut(ds, 2025, ME)!.acquired.total).toBe(1);
  });
});

describe("moneySpent", () => {
  it("uses the dataset's most used currency as primary", () => {
    const ds = createDataset({
      games: [
        owned(10, "A", [["2026-01-01", 1]], { price: "120" }),
        owned(11, "B", [["2026-01-01", 1]], { price: "45", currency: "USD" }),
        owned(12, "C", [["2020-01-01", 1]], { price: "10" }),
        owned(13, "D", [["2026-01-01", 1]]),
      ],
    });
    expect(computeMoneySpent(ds, 2026, ME)).toEqual({
      primary: { currency: "EUR", amount: 120 },
      primaryCount: 1,
      others: [{ currency: "USD", amount: 45 }],
      pricedAcquisitions: 2,
      acquisitions: 3,
      // USD 45 is cheaper than EUR 120 anyway, but only EUR counts.
      mostExpensive: { gameId: 10, amount: 120 },
    });
  });

  it("is omitted without prices", () => {
    const ds = createDataset({ games: [owned(10, "A", [["2026-01-01", 1]])] });
    expect(computeMoneySpent(ds, 2026, ME)).toBeNull();
  });
});

describe("buying habits", () => {
  const games = [
    owned(10, "Starhollow", [
      ["2024-12-15", 2002],
      ["2026-04-28", 1],
    ]),
    owned(11, "Impulse", [["2026-03-01", 1]]),
    owned(12, "Preordered", [
      ["2026-01-01", 16],
      ["2026-04-01", 1],
    ]),
    owned(13, "Bumpville", [["2026-09-12", 1]]),
  ];

  it("finds the longest wishlist wait", () => {
    // Starhollow: wishlisted 2021, removed 2022, wishlisted again 2024-12-14.
    const ds = createDataset({
      games: [
        ...games.slice(1),
        owned(10, "Starhollow", [
          ["2021-08-14", 4002],
          ["2022-06-05", 0],
          ["2024-12-14", 3002],
          ["2026-04-22", 16],
          ["2026-04-28", 1],
        ]),
      ],
    });
    expect(computePatienceAward(ds, 2026, ME)!.longest).toEqual({
      gameId: 10,
      days: 500,
      from: "2024-12-14",
      to: "2026-04-28",
    });
  });

  it("ignores waits shorter than 180 days", () => {
    const ds = createDataset({
      games: [
        owned(20, "Short wish", [
          ["2026-01-01", 2002],
          ["2026-06-29", 1],
        ]),
      ],
    });
    expect(computePatienceAward(ds, 2026, ME)).toBeNull();
  });

  it("counts the plays since the purchase, in later years too", () => {
    const wished = owned(20, "Long wish", [
      ["2025-01-01", 2002],
      ["2026-06-30", 1],
    ]);
    const getAward = (...dates: string[]) =>
      computePatienceAward(
        createDataset({
          games: [wished],
          plays: dates.map((date) => createDuel(20, date, ME, 2)),
        }),
        2026,
        ME,
      );
    expect(getAward()).toMatchObject({ playsSince: 0, wasPlayedBefore: false });
    expect(getAward("2026-02-01")).toMatchObject({
      playsSince: 0,
      wasPlayedBefore: true,
    });
    expect(getAward("2026-02-01", "2026-06-30", "2027-01-01")).toMatchObject({
      playsSince: 2,
      wasPlayedBefore: true,
    });
  });

  it("counts a wait of exactly 180 days", () => {
    const ds = createDataset({
      games: [
        owned(20, "Half-year wish", [
          ["2026-01-01", 2002],
          ["2026-06-30", 1],
        ]),
      ],
    });
    expect(computePatienceAward(ds, 2026, ME)!.longest.days).toBe(180);
  });

  it("counts the wait from the end of the release year", () => {
    const ds = createDataset({
      games: [
        owned(
          20,
          "Announced",
          [
            ["2024-01-15", 2002],
            ["2026-04-28", 1],
          ],
          {},
          { bggYear: 2025 },
        ),
        owned(
          21,
          "Kickstarter",
          [
            ["2023-03-01", 2002],
            ["2026-03-01", 1],
          ],
          {},
          { bggYear: 2024 },
        ),
      ],
    });
    expect(computePatienceAward(ds, 2026, ME)!.longest).toEqual({
      gameId: 21,
      days: 425,
      from: "2024-12-31",
      to: "2026-03-01",
    });
  });

  it("ignores a wait spent mostly before the release", () => {
    const ds = createDataset({
      games: [
        owned(
          20,
          "Announced",
          [
            ["2024-01-15", 2002],
            ["2026-04-28", 1],
          ],
          {},
          { bggYear: 2025 },
        ),
      ],
    });
    expect(computePatienceAward(ds, 2026, ME)).toBeNull();
  });

  it("ignores wishlisted expansions", () => {
    const ds = createDataset({
      games: [
        ...games,
        owned(20, "Short wish", [
          ["2026-02-01", 2002],
          ["2026-02-11", 1],
        ]),
        owned(21, "Long wish", [
          ["2025-12-01", 2002],
          ["2026-03-01", 1],
        ]),
        owned(
          22,
          "Wished expansion",
          [
            ["2020-01-01", 2002],
            ["2026-03-01", 1],
          ],
          {},
          { isBaseGame: false, isExpansion: true },
        ),
      ],
    });
    const result = computePatienceAward(ds, 2026, ME)!;
    expect(result.longest.gameId).toBe(10);
  });

  it("counts only base games as tried before buying", () => {
    const ds = createDataset({
      games: [
        ...games,
        owned(
          22,
          "Tried expansion",
          [["2026-03-01", 1]],
          {},
          { isBaseGame: false, isExpansion: true },
        ),
      ],
      plays: [
        { game: 10, date: "2024-08-08", players: [ME, 2] },
        { game: 22, date: "2026-01-03", players: [ME, 2] },
      ],
    });
    const result = computeTryBeforeYouBuy(ds, 2026, ME)!;
    expect(result.count).toBe(1);
    expect(result.acquisitions).toBe(4);
  });

  it("sorts tried games by days", () => {
    const ds = createDataset({
      games: [...games, owned(14, "Same day", [["2026-06-01", 1]])],
      plays: [
        { game: 10, date: "2024-08-08", players: [ME, 2] },
        { game: 13, date: "2026-09-11", players: [ME, 2] },
        { game: 11, date: "2025-03-01", players: [ME, 2] },
        { game: 14, date: "2026-06-01", players: [ME, 2] },
      ],
    });
    const result = computeTryBeforeYouBuy(ds, 2026, ME)!;
    expect(result.count).toBe(3);
    expect(result.games[0]).toMatchObject({ gameId: 13, days: 1 });
    expect(result.games[2]).toMatchObject({ gameId: 10, days: 628 });
  });

  it("counts test plays and wins before buying", () => {
    const ds = createDataset({
      games,
      plays: [
        createDuel(10, "2024-08-08", ME, 2),
        createDuel(10, "2025-01-10", 2, ME),
        { game: 13, date: "2026-09-11", players: [ME, 2] },
        // After buying: not a test play.
        createDuel(10, "2026-06-01", ME, 2),
      ],
    });
    expect(computeTryBeforeYouBuy(ds, 2026, ME)).toMatchObject({
      testPlays: 3,
      competitiveTestPlays: 2,
      testWins: 1,
    });
  });

  it("does not count a first play on the acquisition day", () => {
    const ds = createDataset({
      games: [owned(14, "Same day", [["2026-06-01", 1]])],
      plays: [{ game: 14, date: "2026-06-01", players: [ME, 2] }],
    });
    expect(computeTryBeforeYouBuy(ds, 2026, ME)).toBeNull();
  });
});

describe("shelf", () => {
  it("reports shelf utilization of owned base games", () => {
    const ds = createDataset({
      games: [
        owned(10, "Played", [["2020-01-01", 1]]),
        owned(11, "Unplayed", [["2020-01-01", 1]]),
        owned(
          12,
          "Expansion",
          [["2020-01-01", 1]],
          {},
          { isBaseGame: false, isExpansion: true },
        ),
        owned(13, "Gone", [
          ["2020-01-01", 1],
          ["2026-02-01", 128],
        ]),
      ],
      plays: [{ game: 10, date: "2026-03-01", players: [ME] }],
    });
    expect(computeShelfUtilization(ds, 2026, ME)).toEqual({
      owned: 2,
      played: 1,
      share: 0.5,
    });
  });

  it("uses the export date for a partial year", () => {
    const ds = createDataset({
      games: [
        owned(10, "Bought later", [["2026-11-20", 1]]),
        owned(11, "Owned", [["2020-01-01", 1]]),
      ],
      exportDate: "2026-09-14 21:00:00",
    });
    expect(computeShelfUtilization(ds, 2026, ME)!.owned).toBe(1);
  });

  it("lists the shelf of shame, longest wait first", () => {
    const ds = createDataset({
      games: [
        owned(10, "Recent", [["2026-08-01", 1]]),
        owned(11, "Quick", [["2026-03-01", 1]]),
        owned(12, "Longest", [["2026-02-01", 1]]),
        owned(13, "Old", [["2020-01-01", 1]]),
        // Unplayed as well, but gone again.
        owned(14, "Sold", [
          ["2026-03-01", 1],
          ["2026-05-01", 128],
        ]),
      ],
      plays: [{ game: 11, date: "2026-03-03", players: [ME] }],
      exportDate: "2026-09-01 21:00:00",
    });
    expect(computeShelfOfShame(ds, 2026, ME)).toEqual({
      games: [
        { gameId: 12, days: 212 },
        { gameId: 10, days: 31 },
      ],
      acquiredCount: 4,
      playedCount: 1,
      isPartial: true,
    });
  });

  it("ignores plays after a past year", () => {
    const ds = createDataset({
      games: [TRACKED_BEFORE, owned(10, "Late", [["2025-12-01", 1]])],
      plays: [{ game: 10, date: "2026-01-10", players: [ME] }],
    });
    expect(computeShelfOfShame(ds, 2025, ME)).toMatchObject({
      games: [{ gameId: 10, days: 30 }],
      playedCount: 0,
      isPartial: false,
    });
  });
});

describe("soreLoser", () => {
  it("awards a game sold after losing", () => {
    const ds = createDataset({
      games: [
        owned(10, "Lost", [
          ["2020-01-01", 1],
          ["2026-05-01", 128],
        ]),
        owned(11, "Won", [
          ["2020-01-01", 1],
          ["2026-05-01", 128],
        ]),
      ],
      plays: [
        createDuel(10, "2025-01-01", 2, ME),
        createDuel(10, "2026-01-01", 2, ME),
        createDuel(10, "2026-06-01", ME, 2),
        createDuel(11, "2025-01-01", ME, 2),
        createDuel(11, "2025-01-02", 2, ME),
      ],
    });
    expect(computeSoreLoser(ds, 2026, ME)!.featured).toEqual({
      gameId: 10,
      wins: 0,
      losses: 2,
      winRate: 0,
      finalLosses: 2,
      departed: "2026-05-01",
    });
  });

  it("requires the last two plays before the departure to be losses", () => {
    const sold = (id: number, name: string) =>
      owned(id, name, [
        ["2020-01-01", 1],
        ["2026-05-01", 128],
      ]);
    const ds = createDataset({
      games: [sold(10, "Won last"), sold(11, "Lost last two")],
      plays: [
        // 1 of 5 won (20%), but the last play was a win.
        ...["2025-01-01", "2025-01-02", "2025-01-03", "2025-01-04"].map(
          (date) => createDuel(10, date, 2, ME),
        ),
        createDuel(10, "2026-01-01", ME, 2),
        // 1 of 5 won (20%), ending with two losses.
        createDuel(11, "2025-01-01", 2, ME),
        createDuel(11, "2025-01-02", 2, ME),
        createDuel(11, "2025-01-03", ME, 2),
        createDuel(11, "2026-01-01", 2, ME),
        createDuel(11, "2026-01-02", 2, ME),
      ],
    });
    expect(computeSoreLoser(ds, 2026, ME)!.featured).toMatchObject({
      gameId: 11,
      wins: 1,
      finalLosses: 2,
    });
  });
});

describe("finallyPlayed", () => {
  it("features the longest wait after acquisition", () => {
    const ds = createDataset({
      games: [
        owned(10, "The Lantern in the Fog", [["2023-06-04", 1]]),
        owned(11, "Short wait", [["2025-12-08", 1]]),
      ],
      plays: [
        { game: 10, date: "2026-04-12", players: [ME] },
        { game: 11, date: "2026-02-06", players: [ME] },
      ],
    });
    expect(computeFinallyPlayed(ds, 2026, ME)!.featured).toMatchObject({
      gameId: 10,
      acquired: "2023-06-04",
      days: 1043,
    });
  });

  it("needs a wait of at least a year", () => {
    const createWithAcquisition = (date: string) =>
      createDataset({
        games: [owned(10, "Waiting", [[date, 1]])],
        plays: [{ game: 10, date: "2026-04-12", players: [ME] }],
      });
    expect(
      computeFinallyPlayed(createWithAcquisition("2025-04-13"), 2026, ME),
    ).toBeNull();
    expect(
      computeFinallyPlayed(createWithAcquisition("2025-04-12"), 2026, ME),
    ).not.toBeNull();
  });

  it("does not award a game played before it was acquired", () => {
    const ds = createDataset({
      games: [owned(10, "Played elsewhere", [["2025-01-01", 1]])],
      plays: [
        { game: 10, date: "2024-06-01", players: [ME] },
        { game: 10, date: "2026-04-12", players: [ME] },
      ],
    });
    expect(computeFinallyPlayed(ds, 2026, ME)).toBeNull();
  });
});
