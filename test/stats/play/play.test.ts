import type { RawGame } from "@/data/rawTypes";
import { computeCooledOff } from "@/stats/play/cooledOff";
import {
  DistributionUnit,
  computeMonths,
  computeWeekdays,
} from "@/stats/play/distribution";
import { computeFavoriteGame } from "@/stats/play/favoriteGame";
import { computeKeepers } from "@/stats/play/keepers";
import { computeLocations } from "@/stats/play/locations";
import { computeLongestDay } from "@/stats/play/longestDay";
import { computeOnline } from "@/stats/play/online";
import { computePlayMilestone } from "@/stats/play/playMilestone";
import { computePlayStreak } from "@/stats/play/playStreak";
import { computePlayerCounts } from "@/stats/play/playerCounts";
import { computeTopGames } from "@/stats/play/topGames";
import { computeTopGamesByTime } from "@/stats/play/topGamesByTime";
import { computeTotals } from "@/stats/play/totals";
import { addDays } from "@/utils/date";

import {
  ME,
  type PlaySpec,
  asFirstPlay,
  createDataset,
  createRawCopy,
  createRawGame,
} from "@test/helpers/fixtures";

function repeat(count: number, spec: (index: number) => PlaySpec): PlaySpec[] {
  return Array(count)
    .keys()
    .map((index) => spec(index))
    .toArray();
}

/** Made-up games with the ids 100, 101, … */
function repeatGames(count: number): RawGame[] {
  return Array(count)
    .keys()
    .map((index) => createRawGame(100 + index, `Game ${100 + index}`))
    .toArray();
}

describe("totals", () => {
  it("reports plays, minutes, distinct games and new-to-me games", () => {
    const ds = createDataset({
      games: [
        createRawGame(10, "Amberfield"),
        createRawGame(11, "Foundry"),
        createRawGame(12, "Pine Valley"),
      ],
      plays: [
        asFirstPlay({ game: 10, date: "2025-06-01", players: [ME] }),
        { game: 10, date: "2026-01-01", players: [ME], duration: 60 },
        asFirstPlay({
          game: 11,
          date: "2026-02-01",
          players: [ME],
          duration: 90,
        }),
        { game: 11, date: "2026-03-01", players: [ME], duration: 30 },
        { game: 12, date: "2026-03-01", players: [2] },
      ],
    });
    expect(computeTotals(ds, 2026, ME)).toEqual({
      plays: 3,
      minutes: 180,
      distinctGames: 2,
      newToMe: 1,
      repeatedNewGames: 0,
      daysPlayed: 3,
      periodDays: 365,
      previousYearPlays: 1,
      isPartial: false,
      householdReached: undefined,
    });
  });

  it("does not count games the owner played before logging as new", () => {
    const ds = createDataset({
      games: [
        createRawGame(10, "Amberfield", { previouslyPlayedAmount: 20 }),
        createRawGame(11, "Foundry"),
      ],
      plays: [
        asFirstPlay({ game: 10, date: "2026-01-01", players: [ME, 2] }),
        asFirstPlay({ game: 11, date: "2026-01-02", players: [ME, 2] }),
      ],
    });
    expect(computeTotals(ds, 2026, ME)!.newToMe).toBe(1);
    // previouslyPlayedAmount only belongs to the owner.
    expect(computeTotals(ds, 2026, 2)!.newToMe).toBe(2);
  });

  it("finds the date the 10th different game was first played", () => {
    const ds = createDataset({
      games: Array(11)
        .keys()
        .map((index) => createRawGame(10 + index, `Game ${index}`))
        .toArray(),
      plays: Array(11)
        .keys()
        .map((index) => ({
          game: 10 + index,
          date: `2026-01-${String(index + 1).padStart(2, "0")}`,
          players: [ME],
        }))
        .toArray(),
    });
    expect(computeTotals(ds, 2026, ME)!.householdReached).toBe("2026-01-10");
  });

  it("compares a partial year with the same period of the previous year", () => {
    const ds = createDataset({
      games: [createRawGame(10, "Amberfield")],
      exportDate: "2026-09-14 21:00:00",
      plays: [
        { game: 10, date: "2025-09-14", players: [ME] },
        { game: 10, date: "2025-09-15", players: [ME] },
        { game: 10, date: "2026-01-01", players: [ME] },
      ],
    });
    expect(computeTotals(ds, 2026, ME)).toMatchObject({
      previousYearPlays: 1,
      isPartial: true,
    });
  });

  it("counts days up to the export date and skips an empty previous year", () => {
    const ds = createDataset({
      games: [createRawGame(10, "Amberfield")],
      exportDate: "2026-09-14 21:00:00",
      plays: [
        { game: 10, date: "2026-01-01", players: [ME] },
        { game: 10, date: "2026-01-01", players: [ME] },
      ],
    });
    expect(computeTotals(ds, 2026, ME)).toMatchObject({
      daysPlayed: 1,
      periodDays: 257,
      previousYearPlays: undefined,
    });
  });

  it("is omitted without plays", () => {
    expect(computeTotals(createDataset(), 2026, ME)).toBeNull();
  });
});

describe("records", () => {
  /** `count` plays of as many different games, all on the same day. */
  const distinct = (count: number, date: string) =>
    repeat(count, (index) => ({ game: 100 + index, date, players: [ME] }));

  const games = repeatGames(130);

  it("reports the best earlier year that the year beats", () => {
    const ds = createDataset({
      games,
      plays: [
        ...repeat(300, () => ({
          game: 100,
          date: "2024-05-01",
          players: [ME],
        })),
        ...repeat(350, () => ({
          game: 100,
          date: "2025-05-01",
          players: [ME],
        })),
        ...repeat(400, () => ({
          game: 100,
          date: "2026-05-01",
          players: [ME],
        })),
      ],
    });
    const totals = computeTotals(ds, 2026, ME)!;
    expect(totals.beatenPlays).toEqual({ year: 2025, count: 350 });
    // As many distinct games as before are no record.
    expect(totals.beatenGames).toBeUndefined();
  });

  it("needs 2 earlier years", () => {
    const ds = createDataset({
      games,
      plays: [...distinct(10, "2025-05-01"), ...distinct(40, "2026-05-01")],
    });
    const totals = computeTotals(ds, 2026, ME)!;
    expect(totals.beatenPlays).toBeUndefined();
    expect(totals.beatenGames).toBeUndefined();
  });

  it("compares a partial year with full earlier years", () => {
    const ds = createDataset({
      games,
      exportDate: "2026-10-01 12:00:00",
      plays: [
        ...distinct(90, "2024-12-01"),
        ...distinct(120, "2025-12-01"),
        ...distinct(130, "2026-05-01"),
      ],
    });
    expect(computeTotals(ds, 2026, ME)!.beatenGames).toEqual({
      year: 2025,
      count: 120,
    });
  });

  it("counts the new games played at least 3 times", () => {
    const ds = createDataset({
      games,
      plays: [
        asFirstPlay({ game: 100, date: "2026-01-01", players: [ME] }),
        ...repeat(2, () => ({ game: 100, date: "2026-02-01", players: [ME] })),
        asFirstPlay({ game: 101, date: "2026-01-01", players: [ME] }),
        { game: 101, date: "2026-02-01", players: [ME] },
        // Known from before.
        ...repeat(3, () => ({ game: 102, date: "2026-02-01", players: [ME] })),
      ],
    });
    expect(computeTotals(ds, 2026, ME)).toMatchObject({
      newToMe: 2,
      repeatedNewGames: 1,
    });
  });
});

describe("playMilestone", () => {
  const games = [
    createRawGame(10, "Quizzle"),
    createRawGame(11, "Foundry"),
    createRawGame(12, "Silk Caravan"),
    ...repeatGames(50),
  ];

  /** Plays spread over 50 games, so that none reaches a game milestone. */
  const spread = (count: number, date: string) =>
    repeat(count, (index) => ({
      game: 100 + (index % 50),
      date,
      players: [ME],
    }));

  it("reports the play that reached the milestone", () => {
    const ds = createDataset({
      games,
      plays: [
        ...spread(1430, "2025-06-01"),
        ...repeat(69, () => ({ game: 10, date: "2026-02-01", players: [ME] })),
        // Someone else's play doesn't count.
        { game: 12, date: "2026-02-02", players: [2] },
        { game: 11, date: "2026-03-14", players: [ME] },
        { game: 10, date: "2026-03-15", players: [ME] },
      ],
    });
    expect(computePlayMilestone(ds, 2026, ME)).toMatchObject({
      plays: 1500,
      gameId: 11,
      date: "2026-03-14",
    });
  });

  it.each([
    { before: 80, after: 520, plays: 500 },
    { before: 99, after: 100, plays: 100 },
    { before: 100, after: 260, plays: 250 },
    { before: 1510, after: 1900, plays: undefined },
    { before: 0, after: 99, plays: undefined },
    // Reached in the year before.
    { before: 100, after: 101, plays: undefined },
  ])(
    "finds $plays going from $before to $after",
    ({ before, after, plays }) => {
      const ds = createDataset({
        games,
        plays: [
          ...spread(before, "2025-06-01"),
          ...spread(after - before, "2026-02-01"),
        ],
      });
      expect(computePlayMilestone(ds, 2026, ME)?.plays).toBe(plays);
    },
  );
});

describe("cooledOff", () => {
  const games = [
    createRawGame(10, "Gemfield"),
    createRawGame(11, "Bumpville"),
    createRawGame(12, "Echo"),
  ];

  const playsOf = (game: number, count: number, date: string) =>
    repeat(count, () => ({ game, date, players: [ME] }));

  it("finds the largest drop", () => {
    const ds = createDataset({
      games,
      plays: [
        ...playsOf(10, 25, "2025-05-01"),
        ...playsOf(11, 14, "2025-05-01"),
        // The largest drop, but still a third of the plays.
        ...playsOf(12, 60, "2025-05-01"),
        ...playsOf(10, 1, "2026-05-01"),
        ...playsOf(12, 20, "2026-05-01"),
      ],
    });
    expect(computeCooledOff(ds, 2026, ME)).toEqual({
      gameId: 10,
      previousPlays: 25,
      plays: 1,
      isPartial: false,
    });
  });

  it("includes games not played at all, ties by name", () => {
    const ds = createDataset({
      games,
      plays: [
        ...playsOf(10, 14, "2025-05-01"),
        ...playsOf(11, 14, "2025-05-01"),
      ],
    });
    expect(computeCooledOff(ds, 2026, ME)).toMatchObject({
      gameId: 11,
      previousPlays: 14,
      plays: 0,
    });
  });

  it.each([
    { previous: 9, current: 0, isShown: false },
    { previous: 10, current: 2, isShown: true },
    { previous: 10, current: 3, isShown: false },
  ])(
    "from $previous to $current plays: $isShown",
    ({ previous, current, isShown }) => {
      const ds = createDataset({
        games,
        plays: [
          ...playsOf(10, previous, "2025-05-01"),
          ...playsOf(10, current, "2026-05-01"),
        ],
      });
      expect(computeCooledOff(ds, 2026, ME) !== null).toBe(isShown);
    },
  );

  it("compares a partial year with the same period", () => {
    const withEarlyPlays = (count: number) =>
      createDataset({
        games,
        exportDate: "2026-04-01 12:00:00",
        plays: [
          ...playsOf(10, count, "2025-04-01"),
          ...playsOf(10, 9, "2025-04-02"),
        ],
      });
    expect(computeCooledOff(withEarlyPlays(3), 2026, ME)).toBeNull();
    expect(computeCooledOff(withEarlyPlays(10), 2026, ME)).toEqual({
      gameId: 10,
      previousPlays: 10,
      plays: 0,
      isPartial: true,
    });
  });
});

describe("keepers", () => {
  const games = repeatGames(41);

  /** First plays of the games 100, 101, … in the previous year. */
  const discoveries = (count: number) =>
    repeat(count, (index) =>
      asFirstPlay({ game: 100 + index, date: "2025-06-01", players: [ME] }),
    );

  const playsOnDays = (game: number, days: number, playsPerDay = 1) =>
    repeat(days * playsPerDay, (index) => ({
      game,
      date: addDays("2026-02-01", index % days),
      players: [ME],
    }));

  it("counts the previous year's new games played on 3 days", () => {
    const ds = createDataset({
      games,
      plays: [
        ...discoveries(40),
        ...Array(9)
          .keys()
          .flatMap((index) => playsOnDays(100 + index, 3))
          .toArray(),
        ...playsOnDays(104, 5, 3),
        // Only 2 days.
        ...playsOnDays(110, 2, 10),
        // Not new in the previous year.
        ...playsOnDays(140, 30),
      ],
    });
    expect(computeKeepers(ds, 2026, ME)).toEqual({
      count: 9,
      newGames: 40,
      topGame: { gameId: 104, plays: 18 },
    });
  });

  it("does not count many plays on a single day", () => {
    const ds = createDataset({
      games,
      plays: [...discoveries(5), ...playsOnDays(100, 1, 6)],
    });
    expect(computeKeepers(ds, 2026, ME)).toBeNull();
  });

  it("needs 5 new games in the previous year", () => {
    const withDiscoveries = (count: number) =>
      createDataset({
        games,
        plays: [...discoveries(count), ...playsOnDays(100, 3)],
      });
    expect(computeKeepers(withDiscoveries(4), 2026, ME)).toBeNull();
    expect(computeKeepers(withDiscoveries(5), 2026, ME)).not.toBeNull();
  });
});

describe("topGames", () => {
  it("ranks games by plays, ties alphabetically", () => {
    const ds = createDataset({
      games: [
        createRawGame(10, "Der Bund"),
        createRawGame(11, "Foundry"),
        createRawGame(12, "Amberfield"),
      ],
      plays: [
        ...repeat(3, () => ({ game: 10, date: "2026-01-01", players: [ME] })),
        { game: 11, date: "2026-01-01", players: [ME] },
        { game: 12, date: "2026-01-01", players: [ME] },
      ],
    });
    expect(computeTopGames(ds, 2026, ME)).toEqual([
      {
        gameId: 10,
        plays: 3,
        busiestDay: { date: "2026-01-01", plays: 3 },
      },
      {
        gameId: 12,
        plays: 1,
        busiestDay: { date: "2026-01-01", plays: 1 },
      },
      {
        gameId: 11,
        plays: 1,
        busiestDay: { date: "2026-01-01", plays: 1 },
      },
    ]);
  });

  it("finds each game's day with the most plays, the earlier on a tie", () => {
    const playsOn = (game: number, count: number, date: string) =>
      repeat(count, () => ({ game, date, players: [ME] }));
    const ds = createDataset({
      games: [createRawGame(10, "Quizzle"), createRawGame(11, "Foundry")],
      plays: [
        ...playsOn(10, 4, "2026-01-10"),
        ...playsOn(10, 9, "2026-02-07"),
        ...playsOn(11, 1, "2026-02-07"),
        ...playsOn(11, 2, "2026-03-01"),
        ...playsOn(11, 2, "2026-03-02"),
      ],
    });
    expect(
      computeTopGames(ds, 2026, ME)!.map((game) => game.busiestDay),
    ).toEqual([
      { date: "2026-02-07", plays: 9 },
      { date: "2026-03-01", plays: 2 },
    ]);
  });
});

describe("topGamesByTime", () => {
  it("ranks games by play time and ignores plays without a duration", () => {
    const ds = createDataset({
      games: [
        createRawGame(10, "Der Bund"),
        createRawGame(11, "Foundry"),
        createRawGame(12, "Amberfield"),
      ],
      plays: [
        ...repeat(3, () => ({
          game: 10,
          date: "2026-01-01",
          players: [ME],
          duration: 20,
        })),
        { game: 11, date: "2026-01-01", players: [ME], duration: 150 },
        { game: 12, date: "2026-01-01", players: [ME], duration: 60 },
        { game: 12, date: "2026-01-02", players: [ME], duration: 0 },
      ],
    });
    expect(computeTopGamesByTime(ds, 2026, ME)).toEqual([
      { gameId: 11, minutes: 150, plays: 1 },
      { gameId: 12, minutes: 60, plays: 1 },
      { gameId: 10, minutes: 60, plays: 3 },
    ]);
  });
});

describe("without tracked durations", () => {
  // Only 1 of 3 plays has a duration, below the threshold.
  const ds = createDataset({
    games: [
      createRawGame(10, "Amberfield", { minPlayTime: 30, maxPlayTime: 30 }),
    ],
    plays: [
      {
        game: 10,
        date: "2026-01-01",
        players: [ME],
        duration: 60,
        online: true,
      },
      { game: 10, date: "2026-01-02", players: [ME], duration: 0 },
      { game: 10, date: "2026-01-02", players: [ME], duration: 0 },
    ],
  });

  it("omits all duration-based stats and details", () => {
    expect(computeTopGamesByTime(ds, 2026, ME)).toBeNull();
    expect(computeTotals(ds, 2026, ME)!.minutes).toBeUndefined();
    expect(computeLongestDay(ds, 2026, ME)).toBeNull();
    expect(computeOnline(ds, 2026, ME)).toMatchObject({
      plays: 1,
      minutes: undefined,
      minutesShare: undefined,
    });
  });
});

describe("favoriteGame", () => {
  const ratedGames = [
    createRawGame(10, "Evolvia", {
      copies: [createRawCopy({ metaData: { Rating: "10" } })],
    }),
    createRawGame(11, "The Towers of Avalora", {
      copies: [createRawCopy({ metaData: { Rating: "10" } })],
    }),
    createRawGame(12, "Amberfield", {
      copies: [createRawCopy({ metaData: { Rating: "8" } })],
    }),
    createRawGame(13, "Unrated"),
  ];

  it("breaks rating ties by plays", () => {
    const ds = createDataset({
      games: ratedGames,
      plays: [
        ...repeat(9, () => ({ game: 10, date: "2026-01-01", players: [ME] })),
        ...repeat(5, () => ({ game: 11, date: "2026-01-01", players: [ME] })),
        ...repeat(20, () => ({ game: 12, date: "2026-01-01", players: [ME] })),
        { game: 13, date: "2026-01-01", players: [ME] },
      ],
    });
    const result = computeFavoriteGame(ds, 2026, ME)!;
    expect(result.favorite).toMatchObject({
      gameId: 10,
      rating: 10,
      plays: 9,
    });
  });

  it("is omitted without ratings", () => {
    const ds = createDataset({
      games: [createRawGame(13, "Unrated")],
      plays: [{ game: 13, date: "2026-01-01", players: [ME] }],
    });
    expect(computeFavoriteGame(ds, 2026, ME)).toBeNull();
  });

  it("needs rated games for at least 75% of the plays", () => {
    const createRatingDataset = (ratedPlays: number) =>
      createDataset({
        games: ratedGames,
        plays: [
          ...repeat(ratedPlays, () => ({
            game: 10,
            date: "2026-01-01",
            players: [ME],
          })),
          { game: 13, date: "2026-01-01", players: [ME] },
        ],
      });
    const enough = createRatingDataset(3);
    expect(computeFavoriteGame(enough, 2026, ME)?.favorite.gameId).toBe(10);
    const tooFew = createRatingDataset(2);
    expect(computeFavoriteGame(tooFew, 2026, ME)).toBeNull();
  });

  it("is omitted for a co-player", () => {
    const ds = createDataset({
      games: ratedGames,
      plays: [{ game: 10, date: "2026-01-01", players: [ME, 2] }],
    });
    expect(computeFavoriteGame(ds, 2026, 2)).toBeNull();
  });
});

describe("longestDay", () => {
  it("reports the day with the most play time", () => {
    const ds = createDataset({
      games: [createRawGame(10, "Amberfield"), createRawGame(11, "Foundry")],
      plays: [
        ...repeat(12, () => ({
          game: 10,
          date: "2026-06-13",
          players: [ME],
          duration: 10,
        })),
        { game: 10, date: "2026-05-16", players: [ME], duration: 60 },
        { game: 11, date: "2026-05-16", players: [ME], duration: 300 },
      ],
    });
    expect(computeLongestDay(ds, 2026, ME)).toEqual({
      date: "2026-05-16",
      minutes: 360,
      games: [
        { gameId: 11, minutes: 300 },
        { gameId: 10, minutes: 60 },
      ],
      averageMinutes: 240,
    });
  });
});

describe("weekday and month distribution", () => {
  it("counts plays per weekday when durations aren't tracked", () => {
    const ds = createDataset({
      games: [createRawGame(10, "Amberfield")],
      plays: [
        { game: 10, date: "2026-02-07", players: [ME], duration: 0 }, // Sat
        { game: 10, date: "2026-02-14", players: [ME], duration: 0 }, // Sat
        { game: 10, date: "2026-02-09", players: [ME], duration: 0 }, // Mon
      ],
    });
    const result = computeWeekdays(ds, 2026, ME)!;
    expect(result.counts).toEqual([1, 0, 0, 0, 0, 2, 0]);
    expect(result.peakIndex).toBe(5);
    expect(result.unit).toBe(DistributionUnit.Plays);
  });

  it("weighs weekdays by play time when durations are tracked", () => {
    const ds = createDataset({
      games: [createRawGame(10, "Amberfield")],
      plays: [
        { game: 10, date: "2026-02-07", players: [ME], duration: 30 }, // Sat
        { game: 10, date: "2026-02-14", players: [ME], duration: 30 }, // Sat
        { game: 10, date: "2026-02-09", players: [ME], duration: 240 }, // Mon
      ],
    });
    const result = computeWeekdays(ds, 2026, ME)!;
    expect(result.counts).toEqual([240, 0, 0, 0, 0, 60, 0]);
    expect(result.peakIndex).toBe(0);
    expect(result.unit).toBe(DistributionUnit.Minutes);
  });

  it("includes months without plays", () => {
    const ds = createDataset({
      games: [createRawGame(10, "Amberfield")],
      plays: [
        { game: 10, date: "2026-01-07", players: [ME], duration: 0 },
        { game: 10, date: "2026-12-14", players: [ME], duration: 0 },
        { game: 10, date: "2026-12-15", players: [ME], duration: 0 },
      ],
    });
    const result = computeMonths(ds, 2026, ME)!;
    expect(result.counts).toEqual([1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2]);
    expect(result.peakIndex).toBe(11);
    expect(result.unit).toBe(DistributionUnit.Plays);
  });

  it("weighs months by play time when durations are tracked", () => {
    const ds = createDataset({
      games: [createRawGame(10, "Amberfield")],
      plays: [
        { game: 10, date: "2026-01-07", players: [ME], duration: 240 },
        { game: 10, date: "2026-12-14", players: [ME], duration: 30 },
        { game: 10, date: "2026-12-15", players: [ME], duration: 30 },
      ],
    });
    const result = computeMonths(ds, 2026, ME)!;
    expect(result.counts).toEqual([240, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 60]);
    expect(result.peakIndex).toBe(0);
    expect(result.unit).toBe(DistributionUnit.Minutes);
  });
});

describe("playStreak", () => {
  it("finds a 10-day streak", () => {
    const ds = createDataset({
      games: [createRawGame(10, "Amberfield")],
      plays: [
        ...repeat(10, (index) => ({
          game: 10,
          date: addDays("2026-02-03", index),
          players: [ME],
        })),
        { game: 10, date: "2026-02-04", players: [ME] },
        { game: 10, date: "2026-02-20", players: [ME] },
      ],
    });
    expect(computePlayStreak(ds, 2026, ME)!.streak).toEqual({
      days: 10,
      start: "2026-02-03",
      end: "2026-02-12",
      playsPerDay: [1, 2, ...Array(8).fill(1)],
    });
  });

  it("finds a gap spanning a month boundary", () => {
    const ds = createDataset({
      games: [createRawGame(10, "Amberfield")],
      plays: [
        { game: 10, date: "2026-01-01", players: [ME] },
        { game: 10, date: "2026-01-25", players: [ME] },
        { game: 10, date: "2026-03-02", players: [ME] },
        { game: 10, date: "2026-03-03", players: [ME] },
      ],
    });
    expect(computePlayStreak(ds, 2026, ME)!.gap).toEqual({
      days: 35,
      start: "2026-01-25",
      end: "2026-03-02",
    });
  });

  it("ignores plays outside the year", () => {
    const ds = createDataset({
      games: [createRawGame(10, "Amberfield")],
      plays: [
        { game: 10, date: "2025-12-31", players: [ME] },
        { game: 10, date: "2026-01-01", players: [ME] },
      ],
    });
    const result = computePlayStreak(ds, 2026, ME)!;
    expect(result.streak.days).toBe(1);
    expect(result.gap).toBeUndefined();
  });
});

describe("locations", () => {
  const locations = [
    { id: 1, name: "Spielkeller" },
    { id: 2, name: "Café" },
  ];

  it("ranks locations by play time when durations are tracked", () => {
    const ds = createDataset({
      games: [createRawGame(10, "Amberfield")],
      locations,
      plays: [
        ...repeat(3, () => ({
          game: 10,
          date: "2026-01-01",
          players: [ME],
          location: 1,
          duration: 20,
        })),
        {
          game: 10,
          date: "2026-01-02",
          players: [ME],
          location: 2,
          duration: 240,
        },
      ],
    });
    expect(computeLocations(ds, 2026, ME)).toEqual({
      ranking: [
        { locationId: 2, plays: 1, minutes: 240, days: 1 },
        { locationId: 1, plays: 3, minutes: 60, days: 1 },
      ],
      isByTime: true,
    });
  });

  it("ranks locations by plays without durations", () => {
    const ds = createDataset({
      games: [createRawGame(10, "Amberfield")],
      locations,
      plays: [
        ...repeat(3, () => ({
          game: 10,
          date: "2026-01-01",
          players: [ME],
          location: 1,
          duration: 0,
        })),
        {
          game: 10,
          date: "2026-01-02",
          players: [ME],
          location: 1,
          duration: 0,
        },
        {
          game: 10,
          date: "2026-01-01",
          players: [ME],
          location: 2,
          duration: 240,
        },
        { game: 10, date: "2026-01-01", players: [ME], duration: 0 },
      ],
    });
    expect(computeLocations(ds, 2026, ME)).toEqual({
      ranking: [
        { locationId: 1, plays: 4, minutes: 0, days: 2 },
        { locationId: 2, plays: 1, minutes: 240, days: 1 },
      ],
      isByTime: false,
    });
  });
});

describe("playerCounts", () => {
  it("reports the distribution and the largest table", () => {
    const ds = createDataset({
      games: [createRawGame(10, "Amberfield"), createRawGame(11, "Dreamcards")],
      plays: [
        ...repeat(3, () => ({
          game: 10,
          date: "2026-01-01",
          players: [ME, 2],
        })),
        { game: 11, date: "2026-05-01", players: [ME, 1, 2, 4, 5] },
        { game: 10, date: "2026-01-01", players: [ME] },
      ],
    });
    expect(computePlayerCounts(ds, 2026, ME)).toEqual({
      distribution: [
        { playerCount: 1, plays: 1 },
        { playerCount: 2, plays: 3 },
        { playerCount: 5, plays: 1 },
      ],
      mostCommon: 2,
      largest: { playerCount: 5, gameId: 11 },
    });
  });
});

describe("online", () => {
  it("reports online shares and the top game", () => {
    const ds = createDataset({
      games: [createRawGame(10, "Der Bund"), createRawGame(11, "Amberfield")],
      locations: [{ id: 7, name: "Tabletop Online" }],
      plays: [
        ...repeat(3, () => ({
          game: 10,
          date: "2026-01-01",
          players: [ME, 2],
          online: true,
          duration: 20,
          location: 7,
        })),
        {
          game: 11,
          date: "2026-01-01",
          players: [ME, 4],
          online: true,
          duration: 20,
        },
        { game: 11, date: "2026-01-01", players: [ME, 2], duration: 120 },
      ],
    });
    expect(computeOnline(ds, 2026, ME)).toEqual({
      plays: 4,
      share: 0.8,
      minutes: 80,
      minutesShare: 0.4,
      topGame: { gameId: 10, plays: 3 },
    });
  });

  it("does not infer online play from the location", () => {
    const ds = createDataset({
      games: [createRawGame(10, "Amberfield")],
      locations: [{ id: 7, name: "Tabletop Online" }],
      plays: [{ game: 10, date: "2026-01-01", players: [ME], location: 7 }],
    });
    expect(computeOnline(ds, 2026, ME)).toBeNull();
  });
});
