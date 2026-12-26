import { fireEvent, screen } from "@testing-library/react";

import StoryView from "@/components/views/StoryView";
import { buildCardSequence } from "@/components/views/StoryView/cards/catalog";
import { StoryContext } from "@/components/views/StoryView/contexts/StoryContext";
import { StoryPlaybackContext } from "@/components/views/StoryView/contexts/StoryPlayback";
import {
  INTRO_DURATION_MS,
  LONG_DURATION_MS,
  MEDIUM_DURATION_MS,
  SHORT_DURATION_MS,
} from "@/components/views/StoryView/utils/durations";
import { PointTier } from "@/stats/competition/points";
import {
  type YearStats,
  computeYearStatsAsync,
} from "@/stats/computeYearStats";
import { Locale } from "@/types/i18n";

import {
  ME,
  type PlaySpec,
  asFirstPlay,
  createDataset,
  createDuel,
  createRawCopy,
  createRawGame,
} from "@test/helpers/fixtures";
import { renderWithIntl } from "@test/helpers/renderWithIntl";

function repeat<T>(count: number, spec: (index: number) => T): T[] {
  return Array(count).keys().map(spec).toArray();
}

const ds = createDataset({
  games: [
    createRawGame(10, "Amberfield", {
      copies: [
        createRawCopy({
          metaData: { Rating: "9", PricePaid: "30", PricePaidCurrency: "EUR" },
        }),
      ],
      metaData: { CollectionHistory: { "20260101": 2, "20260102": 1 } },
    }),
    createRawGame(11, "Quarantine Crew", { cooperative: true }),
  ],
  plays: [
    ...repeat(12, (index) =>
      createDuel(10, `2026-02-${String(index + 1).padStart(2, "0")}`, ME, 2),
    ),
    {
      game: 11,
      date: "2026-03-01",
      players: [
        { id: ME, winner: true },
        { id: 2, winner: true },
      ],
    },
    {
      game: 11,
      date: "2026-03-02",
      players: [
        { id: ME, winner: true },
        { id: 2, winner: true },
      ],
    },
    { game: 11, date: "2026-03-03", players: [ME, 2, 4] },
  ],
});

const ownerStats = await computeYearStatsAsync(ds, 2026, ME);
const coPlayerStats = await computeYearStatsAsync(ds, 2026, 2);

function ids(stats: YearStats): string[] {
  return buildCardSequence(stats).map((card) => card.id);
}

describe("card catalog", () => {
  it.each([
    { newGames: 1, timeRanking: [10, 11, 12, 13, 20], isShown: false },
    { newGames: 2, timeRanking: [10, 11, 12, 20, 21], isShown: true },
  ])(
    "needs 2 new games for the time ranking (has $newGames)",
    ({ timeRanking, isShown }) => {
      const sequence = ids({
        ...ownerStats,
        topGames: [10, 11, 12, 13, 14].map((gameId) => ({
          gameId,
          plays: 5,
          busiestDay: { date: "2026-02-01", plays: 1 },
        })),
        topGamesByTime: timeRanking.map((gameId) => ({
          gameId,
          minutes: 60,
          plays: 1,
        })),
      });
      expect(sequence.includes("G5")).toBe(isShown);
    },
  );

  it("needs 2 people for the co-player count and ranking", () => {
    expect(ids(ownerStats)).toEqual(expect.arrayContaining(["S6", "S1"]));
    const coPlayers = ownerStats.coPlayers!;
    const single = {
      ...ownerStats,
      coPlayers: {
        ...coPlayers,
        ranking: coPlayers.ranking.slice(0, 1),
        distinct: 1,
      },
    };
    expect(ids(single)).not.toContain("S6");
    expect(ids(single)).not.toContain("S1");
  });

  it("skips owner-only cards and the collection intro for a co-player", () => {
    const sequence = ids(coPlayerStats);
    expect(sequence).not.toContain("G6");
    expect(sequence.filter((id) => id.startsWith("K"))).toEqual([]);
    const ownerSequence = ids(ownerStats);
    expect(ownerSequence).toContain("G6");
    expect(ownerSequence).toContain("K0");
  });

  it("numbers the chapter intros by the review's chapters", () => {
    const sequence = buildCardSequence(coPlayerStats);
    const intros = sequence.filter((card) => card.isIntro);
    expect(intros.length).toBeLessThan(6);
    const last = intros[intros.length - 1];
    renderWithIntl(<>{last.content}</>);
    expect(screen.getByText(`/ 0${intros.length}`)).toBeInTheDocument();
    expect(screen.getAllByRole("listitem")).toHaveLength(intros.length);
    expect(
      screen.queryByRole("listitem", { name: "Collection" }),
    ).not.toBeInTheDocument();
  });

  it("skips an L1 card with a zero headline (no new people)", () => {
    expect(
      ids({ ...ownerStats, newPeople: { count: 0, returned: 0 } }),
    ).not.toContain("S2");
  });

  it("skips the Keepers card without new player flags", async () => {
    const discoveries = repeat(5, (index) => ({
      game: 20 + index,
      date: "2025-06-01",
      players: [ME],
    }));
    const getStats = (plays: PlaySpec[]) =>
      computeYearStatsAsync(
        createDataset({
          games: repeat(5, (index) =>
            createRawGame(20 + index, `Game ${index}`),
          ),
          plays: [
            ...plays,
            ...repeat(3, (index) => ({
              game: 20,
              date: `2026-02-0${index + 1}`,
              players: [ME],
            })),
          ],
        }),
        2026,
        ME,
      );
    expect(ids(await getStats(discoveries))).not.toContain("G13");
    expect(ids(await getStats(discoveries.map(asFirstPlay)))).toContain("G13");
  });

  it("needs 2 tiebreaker wins", () => {
    const withWins = (tiebreakerWins: number) =>
      ids({
        ...ownerStats,
        photoFinish: {
          tiebreakerWins,
          isAwarded: false,
          latest: [],
          tiebreakerLosses: 0,
        },
      });
    expect(withWins(1)).not.toContain("C8");
    expect(withWins(2)).toContain("C8");
  });

  it("needs 2 games played before buying, and one that wasn't", () => {
    const withTried = (count: number, acquisitions: number): YearStats => ({
      ...ownerStats,
      tryBeforeYouBuy: {
        count,
        acquisitions,
        games: [],
        testPlays: count,
        competitiveTestPlays: 0,
        testWins: 0,
      },
    });

    expect(ids(withTried(1, 5))).not.toContain("K3");
    expect(ids(withTried(2, 2))).not.toContain("K3");
    expect(ids(withTried(2, 3))).toContain("K3");
  });

  it("needs 3 games priced in the primary currency", () => {
    const withPriced = (primaryCount: number) =>
      ids({
        ...ownerStats,
        moneySpent: { ...ownerStats.moneySpent!, primaryCount },
      });
    expect(withPriced(2)).not.toContain("K4");
    expect(withPriced(3)).toContain("K4");
  });

  it("needs 10 owned games for the shelf utilization", () => {
    const withOwned = (owned: number) =>
      ids({
        ...ownerStats,
        shelfUtilization: { owned, played: 5, share: 0.5 },
      });
    expect(withOwned(9)).not.toContain("K5");
    expect(withOwned(10)).toContain("K5");
  });

  it("needs 3 games not owned", () => {
    const withGames = (gameCount: number) =>
      ids({
        ...ownerStats,
        freeloader: { share: 0.2, gameCount, games: [], isAwarded: false },
      });
    expect(withGames(2)).not.toContain("K5a");
    expect(withGames(3)).toContain("K5a");
  });

  it("needs 3 unplayed games for the shelf of shame", () => {
    const withUnplayed = (count: number) =>
      ids({
        ...ownerStats,
        shelfOfShame: {
          games: repeat(count, () => ({ gameId: 10, days: 40 })),
          acquiredCount: 5,
          playedCount: 1,
          isPartial: true,
        },
      });
    expect(withUnplayed(2)).not.toContain("K6");
    expect(withUnplayed(3)).toContain("K6");
  });

  it("needs 5 wins in a row for the win streak", () => {
    const withLength = (length: number) =>
      ids({
        ...ownerStats,
        streaks: { win: { ...ownerStats.streaks!.win!, length } },
      });
    expect(withLength(4)).not.toContain("C4");
    expect(withLength(5)).toContain("C4");
  });

  it("skips the card of an omitted (e.g. failing) stat without a gap", () => {
    const sequence = ids({ ...ownerStats, rivalry: null });
    expect(sequence).not.toContain("C3");
    expect(sequence[sequence.indexOf("C1") + 1]).toBe("C4");
  });

  it("needs 2 listed players for the rivalries", () => {
    const rival = { playerId: 2, wins: 8, losses: 4, winRate: 2 / 3 };
    const nemesis = { playerId: 4, wins: 4, losses: 8, winRate: 1 / 3 };
    expect(
      ids({ ...ownerStats, rivalry: { beats: [rival], losesTo: [] } }),
    ).not.toContain("C3");
    expect(
      ids({ ...ownerStats, rivalry: { beats: [rival], losesTo: [nemesis] } }),
    ).toContain("C3");
  });

  it("needs 10 decided plays for the win rate", () => {
    const withLosses = (losses: number) => {
      const tally = { wins: 5, losses, rate: 0.5 };
      return ids({
        ...ownerStats,
        winRates: { competitive: tally, overall: tally },
      });
    };
    expect(withLosses(4)).not.toContain("C1");
    expect(withLosses(5)).toContain("C1");
  });

  it("shows competitive and co-op records on one win-rate card", () => {
    const sequence = ids(ownerStats);
    expect(sequence.filter((id) => id === "C1")).toHaveLength(1);
    expect(sequence).not.toContain("C2");
  });

  it("gives each card its own display duration", () => {
    const sequence = buildCardSequence(ownerStats);
    const duration = (id: string) =>
      sequence.find((card) => card.id === id)!.durationMs;
    expect(duration("P0")).toBe(INTRO_DURATION_MS);
    expect(duration("P1")).toBe(SHORT_DURATION_MS);
    expect(duration("S1")).toBe(MEDIUM_DURATION_MS);
    expect(duration("R1a")).toBe(LONG_DURATION_MS);
  });

  it("adds a chapter intro before each chapter and ends with the summary", () => {
    const sequence = ids(ownerStats);
    expect(sequence[0]).toBe("P0");
    expect(sequence.indexOf("S0")).toBe(sequence.indexOf("S6") - 1);
    expect(sequence.at(-1)).toBe("R2");
  });

  it("skips the wrap-up chapter without a personality, but keeps the summary", () => {
    expect(ids(ownerStats)).toEqual(
      expect.arrayContaining(["R0", "R1", "R1a", "R2"]),
    );
    const sequence = ids({ ...ownerStats, personality: null });
    expect(sequence.filter((id) => id.startsWith("R"))).toEqual(["R2"]);
  });

  it("shows the Duelist badge on the player-count card", () => {
    const card = buildCardSequence(ownerStats).find(
      (entry) => entry.id === "P8",
    )!;
    renderWithIntl(
      <StoryContext
        value={{
          dataset: ds,
          stats: ownerStats,
          subject: ds.players.get(ME)!,
          subjectPossessive: "Hugo's",
        }}
      >
        {card.content}
      </StoryContext>,
    );
    expect(screen.getByText("Duelist")).toBeInTheDocument();
  });
});

describe("badges card", () => {
  function renderBadges(stats: YearStats, pause = () => {}) {
    const card = buildCardSequence(stats).find((entry) => entry.id === "R1a")!;
    renderWithIntl(
      <StoryContext
        value={{
          dataset: ds,
          stats,
          subject: ds.players.get(stats.subjectId)!,
          subjectPossessive: "Hugo's",
        }}
      >
        <StoryPlaybackContext value={{ pause }}>
          {card.content}
        </StoryPlaybackContext>
      </StoryContext>,
    );
  }

  it("counts earned badges", () => {
    renderBadges(ownerStats);
    expect(
      screen.getByText(/^You earned \d+ of 16 badges$/),
    ).toBeInTheDocument();
  });

  it("has its own headline when no badge was earned", () => {
    renderBadges({
      ...coPlayerStats,
      ...Object.fromEntries(
        Object.keys(coPlayerStats)
          .filter(
            (key) =>
              !["year", "subjectId", "isOwner", "personality"].includes(key),
          )
          .map((key) => [key, null]),
      ),
    });
    expect(
      screen.getByText("Not quite enough for a badge"),
    ).toBeInTheDocument();
  });

  it("shows a badge's condition on tap and pauses the story", () => {
    const pause = vi.fn();
    renderBadges(ownerStats, pause);
    expect(screen.getByText("Tap a badge to learn more")).toBeInTheDocument();
    fireEvent.click(
      screen.getByRole("button", {
        name: /^Point millionaire, (not )?earned$/i,
      }),
    );
    expect(screen.getByTestId("badge-detail")).toHaveTextContent(
      "Score at least a million points.",
    );
    expect(screen.getByTestId("badge-status")).toHaveTextContent(/earned/i);
    expect(pause).toHaveBeenCalledOnce();
  });

  it.each([
    [undefined, "not earned", "not earned"],
    [PointTier.Hunter, "earned", "not earned"],
    [PointTier.Millionaire, "earned", "earned"],
  ])(
    "awards every reached point badge (%s)",
    (pointTier, hunter, millionaire) => {
      renderBadges({
        ...ownerStats,
        points: {
          rawTotal: 0,
          mainSource: { gameId: 10, points: 0 },
          plays: 1,
          pointTier,
        },
      });
      expect(
        screen.getByRole("button", {
          name: new RegExp(`^Point hunter, ${hunter}$`, "i"),
        }),
      ).toBeInTheDocument();
      expect(
        screen.getByRole("button", {
          name: new RegExp(`^Point millionaire, ${millionaire}$`, "i"),
        }),
      ).toBeInTheDocument();
    },
  );

  it("leaves out the collection badges in a co-player review", () => {
    renderBadges(coPlayerStats);
    expect(
      screen.getByText(/^You earned \d+ of 8 badges$/),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /^Marie Kondo,/ }),
    ).not.toBeInTheDocument();
  });
});

describe("subject title", () => {
  it.each([
    [Locale.De, "Noras 2026"],
    [Locale.En, "Nora's 2026"],
  ])("names the subject player (%s)", (locale, title) => {
    renderWithIntl(
      <StoryView dataset={ds} stats={coPlayerStats} onClose={() => {}} />,
      locale,
    );
    expect(screen.getByRole("region", { name: title })).toBeInTheDocument();
  });
});
