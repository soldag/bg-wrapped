import { computeYearStatsAsync, runStats } from "@/stats/computeYearStats";

import {
  ME,
  createDataset,
  createDuel,
  createRawCopy,
  createRawGame,
} from "@test/helpers/fixtures";

const COLLECTION_STATS = [
  "inAndOut",
  "moneySpent",
  "patienceAward",
  "tryBeforeYouBuy",
  "soreLoser",
  "shelfUtilization",
  "shelfOfShame",
  "finallyPlayed",
  "marieKondo",
  "shoppingSpree",
  "favoriteGame",
] as const;

describe("computeYearStats", () => {
  it("returns null for a throwing stat and logs the error", () => {
    const ds = createDataset({
      games: [createRawGame(10, "Amberfield")],
      plays: [createDuel(10, "2026-01-01", ME, 2)],
    });
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const results = runStats(
      {
        points: () => {
          throw new Error("unexpected score format");
        },
        ok: () => 42,
      },
      ds,
      2026,
      ME,
    );
    expect(results).toEqual({ points: null, ok: 42 });
    expect(error).toHaveBeenCalledOnce();
    error.mockRestore();
  });

  it("memoizes per year and subject", async () => {
    const ds = createDataset({
      games: [createRawGame(10, "Amberfield")],
      plays: [createDuel(10, "2026-01-01", ME, 2)],
    });
    const stats = await computeYearStatsAsync(ds, 2026, ME);
    expect(await computeYearStatsAsync(ds, 2026, ME)).toBe(stats);
    expect(await computeYearStatsAsync(ds, 2026, 2)).not.toBe(stats);
  });
});

describe("smoke test", () => {
  const ds = createDataset({
    games: [
      createRawGame(10, "Amberfield", {
        metaData: { CollectionHistory: { "20260101": 2, "20260102": 1 } },
        copies: [createRawCopy({ statusOwned: true })],
      }),
      createRawGame(11, "Quarantine Crew", { cooperative: true }),
    ],
    plays: [
      createDuel(10, "2025-05-01", 2, ME),
      createDuel(10, "2026-02-01", ME, 2),
      { game: 11, date: "2026-03-01", players: [ME, 2, 4] },
    ],
  });

  it("computes the owner's review without errors", async () => {
    const error = vi.spyOn(console, "error");
    const stats = await computeYearStatsAsync(ds, 2026, ME);
    expect(error).not.toHaveBeenCalled();
    expect(stats.totals?.plays).toBe(2);
    expect(stats.inAndOut).not.toBeNull();
    error.mockRestore();
  });

  it("computes a co-player's review without collection stats", async () => {
    const error = vi.spyOn(console, "error");
    const stats = await computeYearStatsAsync(ds, 2026, 2);
    expect(error).not.toHaveBeenCalled();
    for (const stat of COLLECTION_STATS) {
      expect(stats[stat]).toBeNull();
    }

    expect(stats.coPlayers?.ranking.map((entry) => entry.playerId)).toContain(
      ME,
    );
    error.mockRestore();
  });
});
