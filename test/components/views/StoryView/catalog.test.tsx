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
  createDataset,
  createDuel,
  createRawCopy,
  createRawGame,
} from "@test/helpers/fixtures";
import { renderWithIntl } from "@test/helpers/renderWithIntl";

function repeat(count: number, spec: (index: number) => PlaySpec): PlaySpec[] {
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
      metaData: { CollectionHistory: { "20260101": 1 } },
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
    { game: 11, date: "2026-03-03", players: [ME, 2] },
  ],
});

const ownerStats = await computeYearStatsAsync(ds, 2026, ME);
const coPlayerStats = await computeYearStatsAsync(ds, 2026, 2);

function ids(stats: YearStats): string[] {
  return buildCardSequence(stats).map((card) => card.id);
}

describe("card catalog", () => {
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
    expect(ids({ ...ownerStats, newPeople: { count: 0 } })).not.toContain("S2");
  });

  it("skips a streak card shorter than 3", () => {
    expect(ids(ownerStats)).toContain("C4");
    const short = {
      ...ownerStats,
      streaks: {
        ...ownerStats.streaks,
        win: { ...ownerStats.streaks!.win!, length: 2 },
      },
    };
    expect(ids(short)).not.toContain("C4");
  });

  it("skips the card of an omitted (e.g. failing) stat without a gap", () => {
    const sequence = ids({ ...ownerStats, rivalry: null });
    expect(sequence).not.toContain("C3");
    expect(sequence[sequence.indexOf("C1") + 1]).toBe("C4");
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
    expect(duration("C3")).toBe(MEDIUM_DURATION_MS);
    expect(duration("R1a")).toBe(LONG_DURATION_MS);
  });

  it("adds a chapter intro before each chapter and ends with the summary", () => {
    const sequence = ids(ownerStats);
    expect(sequence[0]).toBe("P0");
    expect(sequence.indexOf("S0")).toBe(sequence.indexOf("S1") - 1);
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
