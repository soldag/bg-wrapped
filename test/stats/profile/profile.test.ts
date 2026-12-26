import { computeInAndOut } from "@/stats/collection/inAndOut";
import { computeClingy } from "@/stats/profile/clingy";
import { computeDigitalNomad } from "@/stats/profile/digitalNomad";
import { computeDuelist } from "@/stats/profile/duelist";
import { computeGamingAge } from "@/stats/profile/gamingAge";
import { computeLateToTheParty } from "@/stats/profile/lateToTheParty";
import { computeLoyal } from "@/stats/profile/loyal";
import { computeMarathon } from "@/stats/profile/marathon";
import { computeMarieKondo } from "@/stats/profile/marieKondo";
import { computeOneHitWonder } from "@/stats/profile/oneHitWonder";
import { computePennyPincher } from "@/stats/profile/pennyPincher";
import {
  PersonalityAxis,
  computePersonality,
} from "@/stats/profile/personality";
import { computeRevival } from "@/stats/profile/revival";
import { computeShoppingSpree } from "@/stats/profile/shoppingSpree";
import { computeTimeTraveler } from "@/stats/profile/timeTraveler";

import {
  ME,
  type PlaySpec,
  asFirstPlay,
  createDataset,
  createDuel,
  createRawCopy,
  createRawGame,
} from "@test/helpers/fixtures";

function repeat(count: number, spec: (index: number) => PlaySpec): PlaySpec[] {
  return Array(count)
    .keys()
    .map((index) => spec(index))
    .toArray();
}

describe("personality", () => {
  it("titles the most extreme axis (The Rival)", () => {
    // 100 plays: 20 first plays, median 2 players, 85% competitive, median 36 min.
    const games = Array(19)
      .keys()
      .map((index) => createRawGame(100 + index, `G${index}`))
      .toArray();
    const coop = createRawGame(200, "Coop", { cooperative: true });
    const plays: PlaySpec[] = [
      ...games.map((game) =>
        asFirstPlay(createDuel(game.id, "2026-01-01", ME, 2, { duration: 35 })),
      ),
      ...repeat(66, () =>
        createDuel(100, "2026-02-01", ME, 2, { duration: 36 }),
      ),
      ...repeat(15, (index) => {
        const play = {
          game: 200,
          date: "2026-03-01",
          players: [ME, 2],
          duration: 35,
        };
        return index === 0 ? asFirstPlay(play) : play;
      }),
    ];
    const result = computePersonality(
      createDataset({ games: [...games, coop], plays }),
      2026,
      ME,
    )!;
    // Extremities: Loyalist 20%, Duelist 60%, Rival 70%, Snacker 20%.
    expect(result.dominantAxis).toBe(PersonalityAxis.RivalTeam);
    // Each side of the threshold fills half the slider: 2 players on 1–3.5 sits at 1/5.
    expect(result.axes[1].position).toBeCloseTo(1 / 5);
    expect(result.axes.map((axis) => axis.isFirstPole)).toEqual([
      false,
      true,
      true,
      true,
    ]);
    expect(result.axes.map((axis) => axis.value)).toEqual([
      0.2,
      2,
      85 / 100,
      36,
    ]);
  });

  it("uses the advertised play time without tracked durations", () => {
    const result = computePersonality(
      createDataset({
        games: [
          createRawGame(10, "Long", { minPlayTime: 60, maxPlayTime: 120 }),
        ],
        plays: repeat(10, () => ({
          game: 10,
          date: "2026-01-01",
          players: [ME],
          duration: 0,
        })),
      }),
      2026,
      ME,
    )!;
    expect(
      result.axes.find((axis) => axis.axis === PersonalityAxis.SnackerFeaster),
    ).toMatchObject({ value: 90, isFirstPole: false });
  });

  it("shows a value beyond the scale at the end", () => {
    const result = computePersonality(
      createDataset({
        games: [createRawGame(10, "Long")],
        plays: repeat(10, () => ({
          game: 10,
          date: "2026-01-01",
          players: [ME],
          duration: 120,
        })),
      }),
      2026,
      ME,
    )!;
    const duration = result.axes.find(
      (axis) => axis.axis === PersonalityAxis.SnackerFeaster,
    )!;
    expect(duration).toMatchObject({
      position: 1,
      isBeyondScale: true,
      isFirstPole: false,
    });
  });

  it.each([
    [3, true],
    [4, false],
  ])("counts %d players as a small table: %s", (playerCount, isSmall) => {
    const result = computePersonality(
      createDataset({
        games: [createRawGame(10, "Quizzle")],
        plays: repeat(10, () => ({
          game: 10,
          date: "2026-01-01",
          players: [ME, 1, 2, 4].slice(0, playerCount),
        })),
      }),
      2026,
      ME,
    )!;
    expect(
      result.axes.find((axis) => axis.axis === PersonalityAxis.DuelistParty),
    ).toMatchObject({ value: playerCount, isFirstPole: isSmall });
  });

  it("needs ten plays", () => {
    const withPlays = (count: number) =>
      createDataset({
        games: [createRawGame(10, "Quizzle")],
        plays: repeat(count, () => createDuel(10, "2026-01-01", ME, 2)),
      });
    expect(computePersonality(withPlays(9), 2026, ME)).toBeNull();
    expect(computePersonality(withPlays(10), 2026, ME)).not.toBeNull();
  });

  it("leaves out axes without data", () => {
    // Solo plays of a competitive game: no winner, no first play marked, no time known.
    const result = computePersonality(
      createDataset({
        games: [createRawGame(10, "Quizzle")],
        plays: repeat(10, () => ({
          game: 10,
          date: "2026-01-01",
          players: [ME],
          duration: 0,
        })),
      }),
      2026,
      ME,
    )!;
    expect(result.axes.map((axis) => axis.axis)).toEqual([
      PersonalityAxis.DuelistParty,
    ]);
    expect(result.dominantAxis).toBe(PersonalityAxis.DuelistParty);
  });

  it.each([
    [4, false],
    [5, true],
  ])(
    "needs a result for half of the plays (%d of 10)",
    (decidedCount, isShown) => {
      const result = computePersonality(
        createDataset({
          games: [createRawGame(10, "Quizzle")],
          plays: [
            ...repeat(decidedCount, () => createDuel(10, "2026-01-01", ME, 2)),
            ...repeat(10 - decidedCount, () => ({
              game: 10,
              date: "2026-01-02",
              players: [ME, 2],
            })),
          ],
        }),
        2026,
        ME,
      )!;
      expect(
        result.axes.some((axis) => axis.axis === PersonalityAxis.RivalTeam),
      ).toBe(isShown);
    },
  );

  it("keeps the first-play axis when new games were only marked in earlier years", () => {
    const result = computePersonality(
      createDataset({
        games: [createRawGame(10, "Quizzle")],
        plays: [
          asFirstPlay(createDuel(10, "2025-01-01", ME, 2)),
          ...repeat(10, () => createDuel(10, "2026-01-01", ME, 2)),
        ],
      }),
      2026,
      ME,
    )!;
    expect(result.axes[0]).toMatchObject({
      axis: PersonalityAxis.ExplorerLoyalist,
      value: 0,
    });
  });
});

describe("gamingAge", () => {
  it("reports the median release year as age", () => {
    const ds = createDataset({
      games: [
        createRawGame(10, "Old", { bggYear: 1995 }),
        createRawGame(11, "Mid", { bggYear: 2022 }),
        createRawGame(12, "New", { bggYear: 2025 }),
      ],
      plays: repeat(12, (index) => ({
        game: 10 + (index % 3),
        date: "2026-01-01",
        players: [ME],
      })),
    });
    expect(computeGamingAge(ds, 2026, ME)).toEqual({
      age: 4,
      newReleaseShare: 1 / 3,
    });
  });

  it("needs ten plays and is never negative", () => {
    const withPlays = (count: number) =>
      createDataset({
        games: [createRawGame(10, "Prototype", { bggYear: 2027 })],
        plays: repeat(count, () => ({
          game: 10,
          date: "2026-01-01",
          players: [ME],
        })),
      });
    expect(computeGamingAge(withPlays(9), 2026, ME)).toBeNull();
    expect(computeGamingAge(withPlays(10), 2026, ME)?.age).toBe(0);
  });

  it("does not count games played before logging as first plays", () => {
    const games = [
      createRawGame(100, "Known", { previouslyPlayedAmount: 5 }),
      createRawGame(101, "New"),
    ];
    const plays: PlaySpec[] = [
      asFirstPlay(createDuel(100, "2026-01-01", ME, 2, { duration: 30 })),
      asFirstPlay(createDuel(101, "2026-01-02", ME, 2, { duration: 30 })),
      ...repeat(8, () =>
        createDuel(101, "2026-01-03", ME, 2, { duration: 30 }),
      ),
    ];
    const ds = createDataset({ games, plays });
    expect(computePersonality(ds, 2026, ME)!.axes[0].value).toBe(0.1);
    expect(computePersonality(ds, 2026, 2)!.axes[0].value).toBe(0.2);
  });
});

describe("lateToTheParty", () => {
  const games = [
    createRawGame(10, "Gemfield", { bggYear: 2018 }),
    createRawGame(11, "Quizzle", { bggYear: 2017 }),
    createRawGame(12, "Bazaar Duel", { bggYear: 2008 }),
    createRawGame(13, "Too recent", { bggYear: 2022 }),
    createRawGame(14, "Previously played", {
      bggYear: 2000,
      previouslyPlayedAmount: 2,
    }),
  ];

  it("features the oldest release, even if played only once", () => {
    const ds = createDataset({
      games,
      plays: [
        asFirstPlay({ game: 10, date: "2026-02-01", players: [ME] }),
        ...repeat(7, () => ({ game: 10, date: "2026-02-01", players: [ME] })),
        asFirstPlay({ game: 11, date: "2026-02-01", players: [ME] }),
      ],
    });
    expect(computeLateToTheParty(ds, 2026, ME)!.featured).toEqual({
      gameId: 11,
      plays: 1,
      releaseYear: 2017,
    });
  });

  it("features the game with more plays on the same release year", () => {
    const sameYear = [
      createRawGame(10, "Gemfield", { bggYear: 2017 }),
      createRawGame(11, "Quizzle", { bggYear: 2017 }),
    ];
    const ds = createDataset({
      games: sameYear,
      plays: [
        asFirstPlay({ game: 11, date: "2026-02-01", players: [ME] }),
        asFirstPlay({ game: 10, date: "2026-02-01", players: [ME] }),
        ...repeat(7, () => ({ game: 10, date: "2026-02-01", players: [ME] })),
      ],
    });
    expect(computeLateToTheParty(ds, 2026, ME)!.featured.gameId).toBe(10);
  });

  it("skips the game Time Traveler features", () => {
    const ds = createDataset({
      games: [
        createRawGame(10, "Stage 12", { bggYear: 1990 }),
        createRawGame(11, "The Curator", { bggYear: 2012 }),
      ],
      plays: [
        asFirstPlay({ game: 10, date: "2026-02-01", players: [ME] }),
        asFirstPlay({ game: 11, date: "2026-02-01", players: [ME] }),
      ],
    });
    expect(computeTimeTraveler(ds, 2026, ME)!.oldest.gameId).toBe(10);
    expect(computeLateToTheParty(ds, 2026, ME)!.featured.gameId).toBe(11);
  });

  it("does not award a game whose first play is not flagged", () => {
    // The owner's first play of Gemfield is flagged, Nora's is not.
    const ds = createDataset({
      games,
      plays: repeat(8, (index) => ({
        game: 10,
        date: "2026-02-01",
        players: [
          { id: ME, newPlayer: index === 0 },
          { id: 2, newPlayer: false },
        ],
      })),
    });
    expect(computeLateToTheParty(ds, 2026, ME)!.featured.gameId).toBe(10);
    expect(computeLateToTheParty(ds, 2026, 2)).toBeNull();
  });

  it("does not award a game played before or too recent", () => {
    // Chess is the Time Traveler, so it doesn't hide game 14 for Nora.
    const ds = createDataset({
      games: [...games, createRawGame(15, "Chess", { bggYear: 1475 })],
      plays: [
        asFirstPlay({ game: 15, date: "2025-01-01", players: [ME, 2] }),
        { game: 15, date: "2026-01-01", players: [ME, 2] },
        asFirstPlay({ game: 12, date: "2022-01-01", players: [ME, 2] }),
        // Flagged again by mistake: the play in 2022 overrides the flag.
        asFirstPlay({ game: 12, date: "2026-02-01", players: [ME, 2] }),
        asFirstPlay({ game: 13, date: "2026-02-01", players: [ME, 2] }),
        asFirstPlay({ game: 14, date: "2026-02-01", players: [ME, 2] }),
      ],
    });
    expect(computeLateToTheParty(ds, 2026, ME)).toBeNull();
    // previouslyPlayedAmount only belongs to the owner.
    expect(computeLateToTheParty(ds, 2026, 2)!.featured.gameId).toBe(14);
  });
});

describe("outlier badges", () => {
  const games = [
    createRawGame(10, "Amberfield", { bggYear: 2017 }),
    createRawGame(11, "Chess", { bggYear: 1475 }),
    createRawGame(12, "New", { bggYear: 2026 }),
  ];
  const ds = createDataset({
    games,
    plays: [
      asFirstPlay({ game: 11, date: "2021-05-01", players: [ME, 2] }),
      asFirstPlay({ game: 10, date: "2025-12-01", players: [ME, 2] }),
      { game: 11, date: "2026-03-10", players: [ME, 2], duration: 240 },
      { game: 10, date: "2026-01-10", players: [ME, 2] },
      { game: 10, date: "2026-02-10", players: [ME, 2] },
      { game: 10, date: "2026-03-10", players: [ME, 2, 4], online: true },
      asFirstPlay({
        game: 12,
        date: "2026-03-10",
        players: [ME],
        online: true,
      }),
    ],
  });

  it("counts one-hit wonders", () => {
    // Chess was played before 2026, New was not.
    expect(computeOneHitWonder(ds, 2026, ME)).toEqual({
      count: 2,
      newToMe: 1,
    });
  });

  it("does not count one-hit wonders played before logging as new", () => {
    const known = createDataset({
      games: [createRawGame(12, "New", { previouslyPlayedAmount: 1 })],
      plays: [{ game: 12, date: "2026-03-10", players: [ME] }],
    });
    expect(computeOneHitWonder(known, 2026, ME)).toEqual({
      count: 1,
      newToMe: 0,
    });
  });

  it("finds the revival with the gap in days", () => {
    expect(computeRevival(ds, 2026, ME)).toMatchObject({
      gameId: 11,
      lastBefore: "2021-05-01",
      // Only Amberfield was played in between; same-day plays do not count.
      otherGames: 1,
    });
  });

  it("is not awarded without plays before the year", () => {
    expect(computeRevival(ds, 2021, ME)).toBeNull();
  });

  it("needs a break of at least two years for the revival", () => {
    const playedOn = (previous: string) =>
      createDataset({
        games: [createRawGame(10, "Amberfield")],
        plays: [
          { game: 10, date: previous, players: [ME] },
          { game: 10, date: "2026-03-10", players: [ME] },
        ],
      });
    expect(computeRevival(playedOn("2024-03-11"), 2026, ME)).toBeNull();
    expect(computeRevival(playedOn("2024-03-10"), 2026, ME)?.gapDays).toBe(730);
  });

  it("finds the oldest release", () => {
    expect(computeTimeTraveler(ds, 2026, ME)).toEqual({
      oldest: { gameId: 11, releaseYear: 1475, years: 551 },
    });
  });

  it("needs an oldest game of at least ten years", () => {
    const plays = [createDuel(1, "2026-01-01", ME, 2)];
    const at = (bggYear: number) =>
      computeTimeTraveler(
        createDataset({
          games: [createRawGame(1, "Game", { bggYear })],
          plays,
        }),
        2026,
        ME,
      );
    expect(at(2017)).toBeNull();
    expect(at(2016)?.oldest.years).toBe(10);
  });

  it("finds the marathon", () => {
    expect(computeMarathon(ds, 2026, ME)).toMatchObject({
      gameId: 11,
      minutes: 240,
    });
  });

  it("needs plays in at least six months for the loyal game", () => {
    const createMonthlyDataset = (months: number) =>
      createDataset({
        games: [createRawGame(10, "Amberfield"), createRawGame(11, "Quizzle")],
        plays: [
          ...Array(months)
            .keys()
            .map((index) => createDuel(10, `2026-0${index + 1}-01`, ME, 2)),
          // More plays, but all in one month.
          ...Array(9)
            .keys()
            .map((index) => createDuel(11, `2026-01-0${index + 1}`, ME, 2)),
        ],
      });
    expect(computeLoyal(createMonthlyDataset(5), 2026, ME)).toBeNull();
    expect(computeLoyal(createMonthlyDataset(6), 2026, ME)).toEqual({
      gameId: 10,
      months: 6,
      plays: 6,
    });
  });

  it("has no marathon without tracked durations", () => {
    const untimed = createDataset({
      games: [createRawGame(10, "Amberfield")],
      plays: [
        { game: 10, date: "2026-01-01", players: [ME], duration: 240 },
        { game: 10, date: "2026-01-02", players: [ME], duration: 0 },
      ],
    });
    expect(computeMarathon(untimed, 2026, ME)).toBeNull();
  });

  it("awards Duelist above 50% two-player plays", () => {
    expect(computeDuelist(ds, 2026, ME)).toBe(true);
    const even = createDataset({
      games,
      plays: [
        { game: 10, date: "2026-01-01", players: [ME, 2] },
        { game: 10, date: "2026-01-01", players: [ME] },
      ],
    });
    expect(computeDuelist(even, 2026, ME)).toBeNull();
  });

  it("awards Digital Nomad at 20% online plays", () => {
    expect(computeDigitalNomad(ds, 2026, ME)).toBe(true);
    expect(computeDigitalNomad(ds, 2025, ME)).toBeNull();
  });

  it("awards Marie Kondo when more games left than came in", () => {
    const history = (entries: Record<string, number>) => ({
      metaData: { CollectionHistory: entries },
      copies: [createRawCopy({ statusOwned: false })],
    });
    const collection = createDataset({
      games: [
        createRawGame(
          10,
          "Gone A",
          history({ "20200101": 1, "20260301": 128 }),
        ),
        createRawGame(
          11,
          "Gone B",
          history({ "20200101": 1, "20260301": 128 }),
        ),
        createRawGame(12, "New", history({ "20260301": 1 })),
      ],
    });
    expect(computeMarieKondo(collection, 2026, ME)).toBe(true);
    expect(computeMarieKondo(collection, 2026, 2)).toBeNull();
  });

  it("awards Shopping spree when the collection grew by at least 15%", () => {
    const history = (entries: Record<string, number>) => ({
      metaData: { CollectionHistory: entries },
      copies: [createRawCopy({ statusOwned: true })],
    });

    const owned = (count: number) =>
      Array(count)
        .keys()
        .map((index) =>
          createRawGame(20 + index, `Old ${index}`, history({ "20200101": 1 })),
        )
        .toArray();

    const bought = (count: number) =>
      Array(count)
        .keys()
        .map((index) =>
          createRawGame(50 + index, `New ${index}`, history({ "20260301": 1 })),
        )
        .toArray();

    const grown = (count: number) =>
      computeShoppingSpree(
        createDataset({ games: [...owned(20), ...bought(count)] }),
        2026,
        ME,
      );
    expect(grown(3)).toBe(true);
    expect(grown(2)).toBeNull();
  });

  it("does not award Shopping spree for a collection that starts empty", () => {
    const ds = createDataset({
      games: [
        // Tracked since it was wishlisted.
        createRawGame(50, "New", {
          metaData: { CollectionHistory: { "20260101": 2, "20260301": 1 } },
          copies: [createRawCopy({ statusOwned: true })],
        }),
      ],
    });
    expect(computeInAndOut(ds, 2026, ME)).not.toBeNull();
    expect(computeShoppingSpree(ds, 2026, ME)).toBeNull();
  });

  describe("few changes", () => {
    const createShelf = (
      ownedCount: number,
      newCount: number,
      {
        hasDeparture = false,
        exportDate = "2026-12-20 20:00:00",
        ownedSince = "20200101",
      } = {},
    ) => {
      const createOwned = (id: number, history: Record<string, number>) =>
        createRawGame(id, `Game ${id}`, {
          metaData: { CollectionHistory: history },
          copies: [createRawCopy({ statusOwned: true })],
        });
      return createDataset({
        exportDate,
        games: [
          ...Array(ownedCount)
            .keys()
            .map((index) => createOwned(100 + index, { [ownedSince]: 1 })),
          ...Array(newCount)
            .keys()
            .map((index) => createOwned(300 + index, { "20260301": 1 })),
          ...(hasDeparture
            ? [
                createRawGame(500, "Gone", {
                  metaData: {
                    CollectionHistory: { "20200101": 1, "20260301": 128 },
                  },
                  copies: [createRawCopy({ statusOwned: false })],
                }),
              ]
            : []),
        ],
      });
    };

    it.each([
      [50, 3, true],
      [50, 4, null],
      [49, 3, null],
      // No change at all: the collection may just not be maintained.
      [50, 0, null],
    ])(
      "awards Penny pincher for few new games on a large shelf (%d + %d)",
      (ownedCount, newCount, expected) => {
        const shelf = createShelf(ownedCount, newCount);
        expect(computePennyPincher(shelf, 2026, ME)).toBe(expected);
      },
    );

    it("awards Clingy for a large shelf when none left", () => {
      const award = (...args: Parameters<typeof createShelf>) =>
        computeClingy(createShelf(...args), 2026, ME);
      expect(award(50, 1)).toBe(true);
      expect(award(49, 1)).toBeNull();
      // No change at all: the collection may just not be maintained.
      expect(award(50, 0)).toBeNull();
      expect(award(50, 1, { hasDeparture: true })).toBeNull();
    });

    it("waits until December", () => {
      const options = { exportDate: "2026-11-30 20:00:00" };
      expect(
        computePennyPincher(createShelf(50, 1, options), 2026, ME),
      ).toBeNull();
      expect(computeClingy(createShelf(50, 1, options), 2026, ME)).toBeNull();
    });

    it("needs a collection tracked since before the year", () => {
      const shelf = createShelf(50, 1, { ownedSince: "20260101" });
      expect(computeInAndOut(shelf, 2026, ME)?.collection.start).toBe(50);
      expect(computeClingy(shelf, 2026, ME)).toBeNull();
      expect(computePennyPincher(shelf, 2026, ME)).toBeNull();
    });
  });
});
