import { computeBusiestDay } from "@/stats/social/busiestDay";
import { computeCoPlayers } from "@/stats/social/coPlayers";
import { computeComeback } from "@/stats/social/comeback";
import { computeDiscoveryPartner } from "@/stats/social/discoveryPartner";
import { computeFreeloader } from "@/stats/social/freeloader";
import { computeMostSocialGame } from "@/stats/social/mostSocialGame";
import { computeNewAcquaintance } from "@/stats/social/newAcquaintance";
import { computeNewPeople } from "@/stats/social/newPeople";
import { PreviousYearKind, computeRivalry } from "@/stats/social/rivalry";
import { computeStandingDate } from "@/stats/social/standingDate";
import { addDays } from "@/utils/date";

import {
  DEFAULT_PLAYERS,
  ME,
  type PlaySpec,
  createDataset,
  createDuel,
  createRawCopy,
  createRawGame,
  createRawPlayer,
} from "@test/helpers/fixtures";

const games = [createRawGame(10, "Amberfield"), createRawGame(11, "Echo")];

function repeat(count: number, spec: (index: number) => PlaySpec): PlaySpec[] {
  return Array(count)
    .keys()
    .map((index) => spec(index))
    .toArray();
}

describe("coPlayers", () => {
  it("ranks co-players and excludes anonymous players", () => {
    const ds = createDataset({
      games,
      plays: [
        ...repeat(40, () => ({
          game: 10,
          date: "2026-01-01",
          players: [ME, 1],
        })),
        ...repeat(3, () => ({
          game: 10,
          date: "2026-01-01",
          players: [ME, 2],
        })),
        { game: 10, date: "2026-01-01", players: [ME, 2, 4] },
      ],
    });
    expect(computeCoPlayers(ds, 2026, ME)).toEqual({
      ranking: [
        { playerId: 2, plays: 4, minutes: 120 },
        { playerId: 4, plays: 1, minutes: 30 },
      ],
      distinct: 2,
      regulars: 0,
      isByTime: true,
      topGameId: 10,
    });
  });

  it("counts people seen on at least ten days as regulars", () => {
    const onDays = (player: number, days: number) =>
      repeat(days, (index) => ({
        game: 10,
        date: `2026-02-${String(index + 1).padStart(2, "0")}`,
        players: [ME, player],
      }));
    const ds = createDataset({
      games,
      plays: [
        ...onDays(2, 10),
        // Ten plays, but only nine days.
        ...onDays(4, 9),
        { game: 11, date: "2026-02-01", players: [ME, 4] },
      ],
    });
    expect(computeCoPlayers(ds, 2026, ME)?.regulars).toBe(1);
  });

  it("finds how many places the #1 outweighs by time", () => {
    const play = (player: number, duration: number): PlaySpec => ({
      game: 10,
      date: "2026-01-01",
      players: [ME, player],
      duration,
    });
    const ds = createDataset({
      games,
      players: [...DEFAULT_PLAYERS, createRawPlayer(6, "Fay")],
      plays: [
        play(2, 300),
        play(4, 100),
        play(5, 100),
        play(6, 100),
        { ...play(6, 30), game: 11 },
      ],
    });
    // 300 > 100 + 100, but not > 100 + 100 + 130.
    expect(computeCoPlayers(ds, 2026, ME)?.outweighedThroughPlace).toBe(3);
  });

  it("leaves out the comparison when #1 doesn't outweigh places 2 and 3", () => {
    const ds = createDataset({
      games,
      plays: [
        { game: 10, date: "2026-01-01", players: [ME, 2], duration: 90 },
        ...repeat(3, () => ({
          game: 11,
          date: "2026-01-02",
          players: [ME, 2],
          duration: 70,
        })),
        { game: 10, date: "2026-01-04", players: [ME, 4], duration: 160 },
        { game: 10, date: "2026-01-05", players: [ME, 5], duration: 160 },
      ],
    });
    const result = computeCoPlayers(ds, 2026, ME)!;
    expect(result.outweighedThroughPlace).toBeUndefined();
    expect(result.topGameId).toBe(11);
  });

  it("leaves out a top game with fewer than three shared plays", () => {
    const ds = createDataset({
      games,
      plays: repeat(2, () => createDuel(10, "2026-01-01", ME, 2)),
    });
    expect(computeCoPlayers(ds, 2026, ME)?.topGameId).toBeUndefined();
  });

  it("ranks by shared play time when durations are tracked", () => {
    const ds = createDataset({
      games,
      plays: [
        ...repeat(3, () => ({
          game: 10,
          date: "2026-01-01",
          players: [ME, 2],
          duration: 20,
        })),
        { game: 10, date: "2026-01-02", players: [ME, 4], duration: 180 },
      ],
    });
    expect(
      computeCoPlayers(ds, 2026, ME)?.ranking.map((entry) => entry.playerId),
    ).toEqual([4, 2]);
  });

  it("ranks by shared plays when durations aren't tracked", () => {
    const ds = createDataset({
      games,
      plays: [
        ...repeat(3, () => ({
          game: 10,
          date: "2026-01-01",
          players: [ME, 2],
          duration: 0,
        })),
        { game: 10, date: "2026-01-02", players: [ME, 4], duration: 180 },
      ],
    });
    const result = computeCoPlayers(ds, 2026, ME);
    expect(result?.isByTime).toBe(false);
    expect(result?.ranking.map((entry) => entry.playerId)).toEqual([2, 4]);
  });
});

describe("newPeople", () => {
  it("counts a player first met in the year, not in the year before", () => {
    const ds = createDataset({
      games,
      plays: [
        { game: 10, date: "2024-03-01", players: [ME] },
        { game: 10, date: "2025-03-01", players: [ME, 2] },
        { game: 10, date: "2026-08-15", players: [ME, 2, 4, 1] },
      ],
    });
    expect(computeNewPeople(ds, 2026, ME)?.count).toBe(1);
    expect(computeNewPeople(ds, 2025, ME)?.count).toBe(1);
  });

  it("counts who returned, with consecutive days as one meeting", () => {
    const ds = createDataset({
      games,
      plays: [
        { game: 10, date: "2025-03-01", players: [ME] },
        // Past midnight and a third day in a row: still the same meeting.
        { game: 10, date: "2026-08-14", players: [ME, 2] },
        { game: 10, date: "2026-08-15", players: [ME, 2, 4, 5] },
        { game: 10, date: "2026-08-16", players: [ME, 2, 5] },
        { game: 10, date: "2026-08-17", players: [ME, 4] },
        // Only later years don't count for this one.
        { game: 10, date: "2027-01-10", players: [ME, 5] },
      ],
    });
    expect(computeNewPeople(ds, 2026, ME)).toEqual({ count: 3, returned: 1 });
  });

  it("has no new people in the first year of logging", () => {
    const ds = createDataset({
      games,
      plays: repeat(11, () => createDuel(10, "2026-02-01", ME, 2)),
    });
    expect(computeNewPeople(ds, 2026, ME)).toBeNull();
    expect(computeNewAcquaintance(ds, 2026, ME)).toBeNull();
  });
});

describe("rivalry", () => {
  it("puts the nemesis and favorite victim at the head of their lists", () => {
    const ds = createDataset({
      games,
      plays: [
        ...repeat(4, () => createDuel(10, "2026-01-01", ME, 5)),
        ...repeat(12, () => createDuel(10, "2026-01-02", 5, ME)),
        ...repeat(8, () => createDuel(10, "2026-01-03", ME, 2)),
        ...repeat(4, () => createDuel(10, "2026-01-04", 2, ME)),
      ],
    });
    const result = computeRivalry(ds, 2026, ME)!;
    expect(result.losesTo[0]).toMatchObject({
      playerId: 5,
      wins: 4,
      losses: 12,
    });
    expect(result.beats[0]).toMatchObject({ playerId: 2, wins: 8, losses: 4 });
  });

  it("lists up to two players the user usually beats and loses to", () => {
    // Win rates: Nora 70%, Emil 60%, Exact 50%, Oskar 30%, Ada 55%, Ben 65%.
    const record = (opponent: number, wins: number, losses: number) => [
      ...repeat(wins, () => createDuel(10, "2026-01-01", ME, opponent)),
      ...repeat(losses, () => createDuel(10, "2026-01-02", opponent, ME)),
    ];
    const ds = createDataset({
      games,
      players: [
        createRawPlayer(2, "Nora"),
        createRawPlayer(3, "Hugo"),
        createRawPlayer(4, "Emil"),
        createRawPlayer(5, "Oskar"),
        createRawPlayer(6, "Exact"),
        createRawPlayer(7, "Ada"),
        createRawPlayer(8, "Ben"),
      ],
      plays: [
        ...record(2, 7, 3),
        ...record(4, 6, 4),
        ...record(6, 5, 5),
        ...record(5, 3, 7),
        ...record(7, 11, 9),
        ...record(8, 13, 7),
      ],
    });
    const result = computeRivalry(ds, 2026, ME)!;
    expect(result.beats.map((entry) => entry.playerId)).toEqual([2, 8]);
    expect(result.losesTo.map((entry) => entry.playerId)).toEqual([5]);
  });

  it("ignores players below the threshold and non-decisive plays", () => {
    const ds = createDataset({
      games,
      plays: [
        ...repeat(6, () => createDuel(10, "2026-01-01", ME, 5)),
        ...repeat(10, () => ({
          game: 10,
          date: "2026-01-02",
          players: [
            { id: ME, winner: true },
            { id: 5, winner: true },
            { id: 2 },
          ],
        })),
      ],
    });
    // Shared wins with Oskar are not decisive against him, only against Nora.
    const result = computeRivalry(ds, 2026, ME)!;
    expect(
      [...result.beats, ...result.losesTo].map((record) => record.playerId),
    ).toEqual([2]);
  });

  describe("previous year", () => {
    const record = (
      date: string,
      opponent: number,
      wins: number,
      losses: number,
    ) => [
      ...repeat(wins, () => createDuel(10, date, ME, opponent)),
      ...repeat(losses, () => createDuel(10, date, opponent, ME)),
    ];

    it("reports a nemesis the user still beat the year before", () => {
      const ds = createDataset({
        games,
        plays: [
          ...record("2025-05-01", 5, 13, 7),
          ...record("2026-05-01", 5, 4, 12),
          ...record("2026-05-01", 2, 8, 4),
        ],
      });
      expect(computeRivalry(ds, 2026, ME)!.previousYear).toEqual({
        kind: PreviousYearKind.LostGround,
        year: 2025,
        playerId: 5,
        wins: 13,
        losses: 7,
      });
    });

    it("reports a favorite victim who beat the user the year before", () => {
      const ds = createDataset({
        games,
        plays: [
          ...record("2025-05-01", 2, 4, 8),
          ...record("2026-05-01", 2, 8, 4),
          ...record("2026-05-01", 5, 4, 12),
        ],
      });
      expect(computeRivalry(ds, 2026, ME)!.previousYear).toMatchObject({
        kind: PreviousYearKind.GainedGround,
        playerId: 2,
      });
    });

    it("reports an unchanged nemesis", () => {
      const ds = createDataset({
        games,
        plays: [
          ...record("2025-05-01", 5, 2, 9),
          ...record("2026-05-01", 5, 4, 12),
        ],
      });
      expect(computeRivalry(ds, 2026, ME)!.previousYear).toMatchObject({
        kind: PreviousYearKind.SameNemesis,
        playerId: 5,
      });
    });

    it("reports nothing without a telling change", () => {
      const ds = createDataset({
        games,
        plays: [
          // Too few plays the year before to compare.
          ...record("2025-05-01", 5, 5, 1),
          ...record("2026-05-01", 5, 4, 12),
          ...record("2025-05-01", 2, 9, 3),
          ...record("2026-05-01", 2, 8, 4),
        ],
      });
      expect(computeRivalry(ds, 2026, ME)!.previousYear).toBeUndefined();
    });
  });

  it("is omitted when no co-player reaches the threshold", () => {
    const ds = createDataset({
      games,
      plays: repeat(6, () => createDuel(10, "2026-01-01", ME, 5)),
    });
    expect(computeRivalry(ds, 2026, ME)).toBeNull();
  });
});

describe("freeloader", () => {
  // The collection is tracked since 2025; Amberfield joined it on 2026-03-01, Echo never did.
  const collection = [
    createRawGame(10, "Amberfield", {
      metaData: { CollectionHistory: { "20260301": 1 } },
      copies: [createRawCopy({ statusOwned: true })],
    }),
    createRawGame(11, "Echo"),
    createRawGame(12, "Drift", {
      metaData: { CollectionHistory: { "20250101": 1 } },
      copies: [createRawCopy({ statusOwned: true })],
    }),
  ];

  it("counts in-person plays of games not owned on the play date", () => {
    const ds = createDataset({
      games: collection,
      plays: [
        { game: 10, date: "2026-02-01", players: [ME, 2] },
        { game: 10, date: "2026-04-01", players: [ME, 2] },
        ...repeat(2, () => ({
          game: 11,
          date: "2026-05-01",
          players: [ME, 2],
        })),
        // Online plays don't count either way.
        { game: 11, date: "2026-05-02", players: [ME, 2], online: true },
      ],
    });
    expect(computeFreeloader(ds, 2026, ME)).toEqual({
      share: 0.75,
      gameCount: 2,
      games: [
        { gameId: 11, plays: 2, ownerIds: [] },
        { gameId: 10, plays: 1, ownerIds: [] },
      ],
      topOwner: undefined,
      isAwarded: true,
    });
  });

  it.each([
    { name: "their own copy", play: { usedCopy: 1 }, isCounted: false },
    { name: "themself as owner", play: { gameOwner: ME }, isCounted: false },
    { name: "someone else's copy", play: { usedCopy: 2 }, isCounted: true },
    { name: "nothing", play: {}, isCounted: true },
  ])("respects $name being entered", ({ play, isCounted }) => {
    const ds = createDataset({
      games: collection,
      plays: [{ game: 11, date: "2026-05-01", players: [ME, 2], ...play }],
    });
    expect(computeFreeloader(ds, 2026, ME) !== null).toBe(isCounted);
  });

  it("needs a collection unless someone else's copy is entered", () => {
    const createWithoutCollection = (usedCopy?: number) =>
      createDataset({
        games: [createRawGame(11, "Echo")],
        plays: [{ game: 11, date: "2026-05-01", players: [ME, 2], usedCopy }],
      });
    expect(computeFreeloader(createWithoutCollection(), 2026, ME)).toBeNull();
    expect(
      computeFreeloader(createWithoutCollection(2), 2026, ME),
    ).not.toBeNull();
  });

  it("leaves out games that may have been owned before tracking started", () => {
    const ds = createDataset({
      games: [
        createRawGame(10, "Amberfield", {
          metaData: { CollectionHistory: { "20260301": 1 } },
        }),
        createRawGame(11, "Echo"),
      ],
      plays: [
        { game: 10, date: "2026-02-01", players: [ME, 2] },
        { game: 11, date: "2026-02-01", players: [ME, 2] },
      ],
    });
    expect(computeFreeloader(ds, 2026, ME)!.games).toEqual([
      { gameId: 11, plays: 1, ownerIds: [] },
    ]);
  });

  it("lists the owners entered for in-person plays", () => {
    const owners = [4, 2, 2, 1, undefined];
    const ds = createDataset({
      games: collection,
      plays: [
        ...owners.map((gameOwner) => ({
          game: 11,
          date: "2026-05-01",
          players: [ME, 2],
          gameOwner,
        })),
        {
          game: 11,
          date: "2026-05-02",
          players: [ME, 5],
          gameOwner: 5,
          online: true,
        },
      ],
    });
    expect(computeFreeloader(ds, 2026, ME)!.games).toEqual([
      { gameId: 11, plays: 5, ownerIds: [2, 4] },
    ]);
  });

  it.each([
    { owners: [2, 2, 2, undefined, undefined], topOwner: [2, 3] },
    { owners: [2, 2, 2, 4, 4, 4], topOwner: [4, 3] },
    { owners: [2, 2, 2, undefined, undefined, undefined] },
    { owners: [2, 2, 4, 4] },
  ])(
    "names the top owner from 3 plays when most have one ($owners)",
    ({ owners, topOwner }) => {
      const ds = createDataset({
        games: collection,
        plays: owners.map((gameOwner) => ({
          game: 11,
          date: "2026-05-01",
          players: [ME, 2],
          gameOwner,
        })),
      });
      expect(computeFreeloader(ds, 2026, ME)!.topOwner).toEqual(
        topOwner && { playerId: topOwner[0], plays: topOwner[1] },
      );
    },
  );

  it("counts the day a game left the collection as owned", () => {
    const ds = createDataset({
      games: [
        createRawGame(10, "Amberfield", {
          metaData: { CollectionHistory: { "20250101": 1, "20260711": 0 } },
        }),
        createRawGame(11, "Echo"),
      ],
      plays: [
        { game: 10, date: "2026-07-11", players: [ME, 2] },
        { game: 10, date: "2026-07-12", players: [ME, 2] },
        { game: 11, date: "2026-07-12", players: [ME, 2] },
      ],
    });
    expect(computeFreeloader(ds, 2026, ME)).toMatchObject({
      share: 2 / 3,
      games: [
        { gameId: 10, plays: 1 },
        { gameId: 11, plays: 1 },
      ],
    });
  });

  it("is left out for co-players, whose collection is unknown", () => {
    const ds = createDataset({
      games: collection,
      plays: [{ game: 11, date: "2026-05-01", players: [ME, 2] }],
    });
    expect(computeFreeloader(ds, 2026, 2)).toBeNull();
  });
});

describe("comeback", () => {
  const players = [
    createRawPlayer(3, "Hugo"),
    createRawPlayer(6, "Konstantin"),
    createRawPlayer(7, "Gustav"),
    createRawPlayer(8, "Exact"),
    createRawPlayer(9, "Newbie"),
  ];

  it("features the longest reunion", () => {
    const ds = createDataset({
      players,
      games,
      plays: [
        { game: 10, date: "2021-04-10", players: [ME, 6] },
        { game: 11, date: "2026-06-19", players: [ME, 6] },
        { game: 10, date: "2026-06-19", players: [ME, 6] },
        { game: 10, date: "2021-09-05", players: [ME, 7] },
        { game: 10, date: "2026-03-14", players: [ME, 7] },
      ],
    });
    expect(computeComeback(ds, 2026, ME)).toEqual({
      playerId: 6,
      gapDays: 1896,
      previousDate: "2021-04-10",
      reunionDate: "2026-06-19",
      reunionGameId: 11,
    });
  });

  it("does not count a gap of exactly 365 days or a new person", () => {
    const ds = createDataset({
      players,
      games,
      plays: [
        { game: 10, date: "2025-02-01", players: [ME, 8] },
        { game: 10, date: "2026-02-01", players: [ME, 8, 9] },
      ],
    });
    expect(computeComeback(ds, 2026, ME)).toBeNull();
    // Only the player met in the year is new.
    expect(computeNewPeople(ds, 2026, ME)!.count).toBe(1);
  });
});

describe("discoveryPartner", () => {
  const newGames = [...Array(21).keys()].map((index) =>
    createRawGame(20 + index, `G${index}`),
  );

  /** A play in which the game is new to all given players. */
  const discover = (
    game: number,
    ids: number[],
    date = "2026-02-01",
  ): PlaySpec => ({
    game,
    date,
    players: ids.map((id) => ({ id, newPlayer: true })),
  });

  it("finds the co-player who played the most games for the first time with the subject", () => {
    const ds = createDataset({
      games: newGames,
      plays: [
        ...repeat(5, (index) => discover(20 + index, [ME, 2])),
        // Only the co-player was new: no shared discovery.
        ...repeat(6, (index) => ({
          game: 30 + index,
          date: "2026-02-01",
          players: [ME, { id: 4, newPlayer: true }],
        })),
        // Anonymous players don't count.
        ...repeat(6, (index) => discover(25 + index, [ME, 1], "2026-01-01")),
      ],
    });
    expect(computeDiscoveryPartner(ds, 2026, ME)).toEqual({
      playerId: 2,
      games: 5,
      newGames: 11,
    });
  });

  it("does not count a co-player who played the game before", () => {
    const ds = createDataset({
      games: newGames,
      plays: [
        // Nora already played this one in 2025, so her flag in 2026 is a mistake.
        discover(20, [2], "2025-06-01"),
        ...repeat(6, (index) => discover(20 + index, [ME, 2])),
      ],
    });
    expect(computeDiscoveryPartner(ds, 2026, ME)).toEqual({
      playerId: 2,
      games: 5,
      newGames: 6,
    });
  });

  it("needs a quarter of the subject's new games", () => {
    const withSolo = (solo: number) =>
      createDataset({
        games: newGames,
        plays: [
          ...repeat(5, (index) => discover(20 + index, [ME, 2])),
          ...repeat(solo, (index) => discover(25 + index, [ME])),
        ],
      });
    expect(computeDiscoveryPartner(withSolo(15), 2026, ME)?.games).toBe(5);
    expect(computeDiscoveryPartner(withSolo(16), 2026, ME)).toBeNull();
  });

  it("needs at least five shared discoveries", () => {
    const ds = createDataset({
      games: newGames,
      plays: repeat(4, (index) => discover(20 + index, [ME, 2])),
    });
    expect(computeDiscoveryPartner(ds, 2026, ME)).toBeNull();
  });
});

describe("busiestDay", () => {
  it("finds the day with the most different people, earlier day on ties", () => {
    // No one counts as new in the first year.
    const ds = createDataset({
      games,
      plays: [
        { game: 10, date: "2026-03-01", players: [ME, 2, 4] },
        { game: 11, date: "2026-03-01", players: [ME, 5, 1] },
        { game: 10, date: "2026-05-01", players: [ME, 2, 4, 5] },
        { game: 10, date: "2026-06-01", players: [ME, 2] },
      ],
    });
    expect(computeBusiestDay(ds, 2026, ME)).toEqual({
      date: "2026-03-01",
      people: 3,
      plays: 2,
      games: 2,
      newPeople: 0,
    });
  });
});

describe("busiestDay details", () => {
  it("counts first meetings and reports a shared location", () => {
    const ds = createDataset({
      games,
      locations: [{ id: 1, name: "Spieletreff" }],
      plays: [
        { game: 10, date: "2025-01-01", players: [ME, 2] },
        { game: 10, date: "2026-04-01", players: [ME, 2, 4], location: 1 },
        { game: 10, date: "2026-04-01", players: [ME, 5], location: 1 },
      ],
    });
    expect(computeBusiestDay(ds, 2026, ME)).toEqual({
      date: "2026-04-01",
      people: 3,
      plays: 2,
      games: 1,
      gameId: 10,
      newPeople: 2,
      locationId: 1,
    });
  });
});

describe("mostSocialGame", () => {
  it("finds the game played with the most different people", () => {
    const ds = createDataset({
      games,
      plays: [
        ...repeat(6, () => ({
          game: 10,
          date: "2026-01-01",
          players: [ME, 2],
        })),
        ...repeat(4, () => ({
          game: 11,
          date: "2026-01-03",
          players: [ME, 2, 4],
        })),
        { game: 11, date: "2026-01-04", players: [ME, 5, 1] },
      ],
    });
    expect(computeMostSocialGame(ds, 2026, ME)).toEqual({
      gameId: 11,
      people: 3,
      plays: 5,
    });
  });

  it("skips games with fewer than five plays", () => {
    const ds = createDataset({
      games,
      plays: repeat(4, () => ({
        game: 11,
        date: "2026-01-03",
        players: [ME, 2, 4, 5],
      })),
    });
    expect(computeMostSocialGame(ds, 2026, ME)).toBeNull();
  });
});

describe("newAcquaintance", () => {
  it("features the person met this year with more than ten shared plays", () => {
    const ds = createDataset({
      games,
      plays: [
        { game: 10, date: "2025-01-01", players: [ME, 2] },
        ...repeat(12, (index) => ({
          game: 10,
          date: `2026-02-${String(index + 1).padStart(2, "0")}`,
          players: [ME, 2],
        })),
        ...repeat(11, (index) => ({
          game: 10,
          date: `2026-03-${String(index * 2 + 1).padStart(2, "0")}`,
          players: [ME, 4],
        })),
      ],
    });
    expect(computeNewAcquaintance(ds, 2026, ME)).toEqual({
      playerId: 4,
      plays: 11,
      firstDate: "2026-03-01",
    });
  });

  it("skips people met on a single weekend", () => {
    const ds = createDataset({
      games,
      plays: [
        { game: 10, date: "2025-01-01", players: [ME, 2] },
        ...repeat(12, (index) => ({
          game: 10,
          date: index < 6 ? "2026-02-07" : "2026-02-08",
          players: [ME, 4],
        })),
        ...repeat(11, (index) => ({
          game: 10,
          date: index < 6 ? "2026-03-07" : "2026-04-07",
          players: [ME, 5],
        })),
      ],
    });
    expect(computeNewAcquaintance(ds, 2026, ME)?.playerId).toBe(5);
  });

  it("skips people with ten shared plays or fewer", () => {
    const ds = createDataset({
      games,
      plays: [
        { game: 10, date: "2025-01-01", players: [ME, 2] },
        ...repeat(10, (index) => ({
          game: 10,
          date: index < 5 ? "2026-02-01" : "2026-03-01",
          players: [ME, 4],
        })),
      ],
    });
    expect(computeNewAcquaintance(ds, 2026, ME)).toBeNull();
  });
});

describe("standingDate", () => {
  /** One play a week with the player, from the start date on. */
  const weekly = (weeks: number, player: number, start: string) =>
    repeat(weeks, (index) => ({
      game: 10,
      date: addDays(start, index * 7),
      players: [ME, player],
    }));

  it("reports the longest weekly run with its plays and dates", () => {
    const ds = createDataset({
      games,
      plays: [
        ...weekly(18, 2, "2026-01-05"),
        // More plays in the same weeks, the last one on a Sunday.
        ...repeat(22, () => ({
          game: 11,
          date: "2026-02-04",
          players: [ME, 2],
        })),
        { game: 11, date: "2026-05-10", players: [ME, 2] },
        ...weekly(17, 4, "2026-01-05"),
      ],
    });
    expect(computeStandingDate(ds, 2026, ME)).toEqual({
      playerId: 2,
      weeks: 18,
      plays: 41,
      start: "2026-01-05",
      end: "2026-05-10",
    });
  });

  it("counts calendar weeks, not days between plays", () => {
    const ds = createDataset({
      games,
      plays: [
        // Monday, then the Sunday of the next week.
        { game: 10, date: "2026-03-02", players: [ME, 4] },
        { game: 10, date: "2026-03-15", players: [ME, 4] },
        ...weekly(2, 4, "2026-03-16"),
      ],
    });
    expect(computeStandingDate(ds, 2026, ME)?.weeks).toBe(4);
  });

  it("ends a run with a missed week", () => {
    const ds = createDataset({
      games,
      plays: [...weekly(5, 4, "2026-01-05"), ...weekly(6, 4, "2026-02-16")],
    });
    expect(computeStandingDate(ds, 2026, ME)).toMatchObject({
      weeks: 6,
      start: "2026-02-16",
      end: "2026-03-23",
    });
  });

  it("needs 4 weeks", () => {
    const ds = createDataset({ games, plays: weekly(3, 2, "2026-01-05") });
    expect(computeStandingDate(ds, 2026, ME)).toBeNull();
  });

  it("ignores anonymous players", () => {
    const ds = createDataset({ games, plays: weekly(10, 1, "2026-01-05") });
    expect(computeStandingDate(ds, 2026, ME)).toBeNull();
  });

  it("breaks ties by shared plays, then by name", () => {
    const plays = [
      ...weekly(4, 2, "2026-01-05"),
      ...weekly(4, 4, "2026-03-02"),
    ];
    const extraPlay = { game: 11, date: "2026-01-06", players: [ME, 2] };
    expect(
      computeStandingDate(createDataset({ games, plays }), 2026, ME)?.playerId,
    ).toBe(4);
    expect(
      computeStandingDate(
        createDataset({ games, plays: [...plays, extraPlay] }),
        2026,
        ME,
      )?.playerId,
    ).toBe(2);
  });

  it("counts only the weeks with a play in the year", () => {
    const ds = createDataset({ games, plays: weekly(8, 2, "2025-12-08") });
    expect(computeStandingDate(ds, 2026, ME)).toMatchObject({
      weeks: 4,
      plays: 4,
      start: "2026-01-05",
    });
  });
});
