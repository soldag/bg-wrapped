import { computePersonalBests } from "@/stats/competition/personalBests";
import { computePhotoFinish } from "@/stats/competition/photoFinish";
import { PointTier, computePoints } from "@/stats/competition/points";
import { computeStreaks } from "@/stats/competition/streaks";
import { computeWinRates } from "@/stats/competition/winRates";
import { addDays } from "@/utils/date";

import {
  ME,
  type PlaySpec,
  createDataset,
  createDuel,
  createRawGame,
} from "@test/helpers/fixtures";

const games = [
  createRawGame(10, "Amberfield"),
  createRawGame(11, "Foundry"),
  createRawGame(12, "Quarantine Crew", { cooperative: true }),
  createRawGame(13, "High Rollers"),
  createRawGame(14, "Word Spies", { noPoints: true }),
];

function repeat(count: number, spec: (index: number) => PlaySpec): PlaySpec[] {
  return Array(count)
    .keys()
    .map((index) => spec(index))
    .toArray();
}

function scored(
  game: number,
  date: string,
  me: number,
  ...others: number[]
): PlaySpec {
  const all = [me, ...others];
  const best = Math.max(...all);
  return {
    game,
    date,
    players: [
      { id: ME, score: me, winner: me === best },
      ...others.map((score, index) => ({
        id: [2, 4, 5][index],
        score,
        winner: score === best && me !== best,
      })),
    ],
  };
}

describe("winRates", () => {
  it("reports competitive and co-op rates separately", () => {
    const ds = createDataset({
      games,
      plays: [
        ...repeat(5, () => createDuel(10, "2026-01-01", ME, 2)),
        ...repeat(5, () => createDuel(10, "2026-01-01", 2, ME)),
        ...repeat(2, () => ({
          game: 12,
          date: "2026-01-01",
          players: [
            { id: ME, winner: true },
            { id: 2, winner: true },
          ],
        })),
        { game: 12, date: "2026-01-01", players: [ME, 2] },
      ],
    });
    const result = computeWinRates(ds, 2026, ME)!;
    expect(result.competitive).toEqual({ wins: 5, losses: 5, rate: 0.5 });
    expect(result.coop).toEqual({ wins: 2, losses: 1, rate: 2 / 3 });
    // The overall rate counts both kinds of decided plays.
    expect(result.overall).toEqual({ wins: 7, losses: 6, rate: 7 / 13 });
  });

  it("singles out the best competitive and the worst co-op game", () => {
    const coop = (won: boolean): PlaySpec => ({
      game: 12,
      date: "2026-01-01",
      players: [
        { id: ME, winner: won },
        { id: 2, winner: won },
      ],
    });
    const ds = createDataset({
      games: [
        ...games,
        createRawGame(15, "Storm Island", { cooperative: true }),
      ],
      plays: [
        // Amberfield 4–1 beats Foundry 5–2; High Rollers 3–0 has too few plays.
        ...repeat(4, () => createDuel(10, "2026-01-01", ME, 2)),
        createDuel(10, "2026-01-01", 2, ME),
        ...repeat(5, () => createDuel(11, "2026-01-01", ME, 2)),
        ...repeat(2, () => createDuel(11, "2026-01-01", 2, ME)),
        ...repeat(3, () => createDuel(13, "2026-01-01", ME, 2)),
        // Quarantine Crew 1–4 is worse than Storm Island 2–3.
        coop(true),
        ...repeat(4, () => coop(false)),
        ...repeat(2, () => ({ ...coop(true), game: 15 })),
        ...repeat(3, () => ({ ...coop(false), game: 15 })),
      ],
    });
    const result = computeWinRates(ds, 2026, ME)!;
    expect(result.competitive?.standout).toEqual({
      gameId: 10,
      wins: 4,
      plays: 5,
    });
    expect(result.coop?.standout).toEqual({ gameId: 12, wins: 1, plays: 5 });
  });

  it("singles out no game without a clear standout", () => {
    const ds = createDataset({
      games,
      plays: [
        // Amberfield is even, Foundry has too few plays.
        ...repeat(3, () => createDuel(10, "2026-01-01", ME, 2)),
        ...repeat(3, () => createDuel(10, "2026-01-01", 2, ME)),
        ...repeat(4, () => createDuel(11, "2026-01-01", ME, 2)),
      ],
    });
    expect(
      computeWinRates(ds, 2026, ME)!.competitive?.standout,
    ).toBeUndefined();
  });

  describe("best month", () => {
    /** Competitive and co-op plays in the middle of the month. */
    const inMonth = (month: number, wins: number, count: number) =>
      repeat(count, (index) => {
        const date = `2026-${String(month).padStart(2, "0")}-15`;
        const isWin = index < wins;
        return index % 2
          ? { game: 12, date, players: [{ id: ME, winner: isWin }, 2] }
          : createDuel(10, date, isWin ? ME : 2, isWin ? 2 : ME);
      });

    const getBestMonth = (plays: PlaySpec[]) =>
      computeWinRates(createDataset({ games, plays }), 2026, ME)!.bestMonth;

    it("has the highest win rate over both kinds of play", () => {
      expect(
        getBestMonth([
          ...inMonth(1, 5, 10),
          ...inMonth(3, 6, 12),
          ...inMonth(5, 24, 30),
          // Too few plays.
          ...inMonth(8, 4, 4),
        ]),
      ).toEqual({ month: 5, wins: 24, plays: 30 });
    });

    it("needs 3 months with 10 plays", () => {
      expect(
        getBestMonth([
          ...inMonth(1, 5, 10),
          ...inMonth(2, 6, 10),
          ...inMonth(3, 9, 9),
        ]),
      ).toBeUndefined();
    });

    it("breaks ties by plays, then by the earlier month", () => {
      const plays = [
        ...inMonth(1, 5, 10),
        ...inMonth(2, 10, 20),
        ...inMonth(3, 10, 20),
      ];
      expect(getBestMonth(plays)?.month).toBe(2);
    });
  });
});

describe("streaks", () => {
  it("finds the overall win streak with dates", () => {
    const ds = createDataset({
      games,
      plays: [
        createDuel(10, "2026-04-10", 2, ME),
        ...repeat(11, (index) =>
          createDuel(
            index % 2 ? 10 : 11,
            addDays("2026-04-11", Math.floor(index / 3)),
            ME,
            2,
          ),
        ),
        createDuel(10, "2026-04-15", 2, ME),
      ],
    });
    expect(computeStreaks(ds, 2026, ME)!.win).toEqual({
      length: 11,
      start: "2026-04-11",
      end: "2026-04-14",
      gameIds: [11, 10, 11, 10, 11, 10, 11, 10, 11, 10, 11],
      endedBy: { gameId: 10, isCoop: false, playerIds: [2] },
    });
  });

  it("tells what ended the win streak, if anything", () => {
    const getEndedBy = (coopPlayerIds: number[]) => {
      const coopLoss: PlaySpec = {
        game: 12,
        date: "2026-01-03",
        players: coopPlayerIds.map((id) => ({ id, winner: false })),
      };
      const ended = createDataset({
        games,
        plays: [
          ...repeat(2, () => createDuel(10, "2026-01-01", ME, 2)),
          coopLoss,
          createDuel(10, "2026-01-04", ME, 2),
        ],
      });
      return computeStreaks(ended, 2026, ME)!.win?.endedBy;
    };

    expect(getEndedBy([ME, 2])).toEqual({
      gameId: 12,
      isCoop: true,
      playerIds: [],
    });
    // Nobody to lose together with.
    expect(getEndedBy([ME])?.isCoop).toBe(false);
    const unbroken = createDataset({
      games,
      plays: repeat(2, () => createDuel(10, "2026-01-01", ME, 2)),
    });
    expect(computeStreaks(unbroken, 2026, ME)!.win?.endedBy).toBeUndefined();
  });

  it("lets undecided plays neither break nor extend a streak", () => {
    const ds = createDataset({
      games,
      plays: [
        createDuel(10, "2026-01-01", ME, 2),
        { game: 10, date: "2026-01-02", players: [ME, 2] },
        {
          game: 10,
          date: "2026-01-03",
          players: [
            { id: ME, winner: true },
            { id: 2, winner: true },
          ],
        },
        createDuel(10, "2026-01-04", ME, 2),
        createDuel(10, "2026-01-05", 2, ME),
        createDuel(10, "2026-01-06", 2, ME),
      ],
    });
    const result = computeStreaks(ds, 2026, ME)!;
    // The play without a winner is skipped; the one all players won counts.
    expect(result.win?.length).toBe(3);
  });

  it("counts co-op plays in the overall streaks", () => {
    const coop = (date: string, won: boolean): PlaySpec => ({
      game: 12,
      date,
      players: [{ id: ME, winner: won }],
    });
    const ds = createDataset({
      games,
      plays: [
        createDuel(10, "2026-01-01", ME, 2),
        coop("2026-01-02", true),
        createDuel(10, "2026-01-03", ME, 2),
        coop("2026-01-04", false),
        createDuel(10, "2026-01-05", 2, ME),
      ],
    });
    const result = computeStreaks(ds, 2026, ME)!;
    expect(result.win).toMatchObject({ length: 3, gameIds: [10, 12, 10] });
  });

  it("counts plays all players won as wins in the overall streak", () => {
    const ds = createDataset({
      games,
      plays: [
        createDuel(10, "2026-01-01", ME, 2),
        {
          game: 10,
          date: "2026-01-02",
          players: [
            { id: ME, winner: true },
            { id: 2, winner: true },
          ],
        },
        createDuel(10, "2026-01-03", ME, 2),
      ],
    });
    const result = computeStreaks(ds, 2026, ME)!;
    expect(result.win?.length).toBe(3);
  });

  it("counts only plays within the year", () => {
    const ds = createDataset({
      games,
      plays: [
        ...repeat(5, () => createDuel(11, "2025-12-31", ME, 2)),
        ...repeat(3, () => ({
          game: 12,
          date: "2026-01-01",
          players: [{ id: ME, winner: true }],
        })),
        ...repeat(4, () => createDuel(11, "2026-02-01", ME, 2)),
        createDuel(10, "2026-02-02", ME, 4),
        ...repeat(3, () => createDuel(11, "2026-02-03", ME, 2)),
      ],
    });
    const result = computeStreaks(ds, 2026, ME)!;
    // The wins of 2025 don't count; the co-op wins on 2026-01-01 start it.
    expect(result.win?.length).toBe(11);
  });

  it("reports the longest losing streak that ended with a win", () => {
    const losses = (count: number, date: string) =>
      repeat(count, () => createDuel(10, date, 2, ME));
    const getEndedLosses = (plays: PlaySpec[]) =>
      computeStreaks(createDataset({ games, plays }), 2026, ME)!.endedLosses;

    const firstLosses = [
      ...losses(5, "2026-01-01"),
      createDuel(10, "2026-01-02", ME, 2),
    ];
    expect(
      getEndedLosses([
        ...firstLosses,
        ...losses(13, "2026-02-01"),
        createDuel(10, "2026-02-02", ME, 2),
      ]),
    ).toBe(13);
    // Still running at the end of the year.
    expect(getEndedLosses([...firstLosses, ...losses(8, "2026-12-01")])).toBe(
      5,
    );
    expect(getEndedLosses(losses(8, "2026-12-01"))).toBeUndefined();
  });
});

describe("photoFinish", () => {
  const tie = (
    date: string,
    score: number,
    won: boolean,
    opponent = 2,
  ): PlaySpec => ({
    game: 10,
    date,
    players: [
      { id: ME, score, winner: won },
      { id: opponent, score, winner: !won },
      { id: 5, score: score - 10 },
    ],
  });

  it("counts tiebreaker wins and lists the latest five", () => {
    const ds = createDataset({
      games,
      plays: [
        ...repeat(6, (index) => tie(`2026-01-0${index + 1}`, 80 + index, true)),
        scored(10, "2026-01-09", 74, 71),
      ],
    });
    const result = computePhotoFinish(ds, 2026, ME)!;
    expect(result.tiebreakerWins).toBe(6);
    expect(result.isAwarded).toBe(true);
    expect(result.latest.map((win) => win.score)).toEqual([85, 84, 83, 82, 81]);
    expect(result.latest[0]).toEqual({
      gameId: 10,
      date: "2026-01-06",
      score: 85,
      playerIds: [2],
    });
  });

  it("counts tiebreaker losses and who won most of them", () => {
    const ds = createDataset({
      games,
      plays: [
        tie("2026-01-01", 80, true),
        tie("2026-01-02", 80, false, 2),
        tie("2026-01-03", 80, false, 4),
        tie("2026-01-04", 80, false, 4),
        scored(10, "2026-01-05", 70, 85),
      ],
    });
    const result = computePhotoFinish(ds, 2026, ME)!;
    expect(result.tiebreakerLosses).toBe(3);
    expect(result.lostMostTo).toEqual({ playerId: 4, count: 2 });
  });

  it("names nobody who won only one tiebreaker against the user", () => {
    const ds = createDataset({
      games,
      plays: [
        tie("2026-01-01", 80, true),
        tie("2026-01-02", 80, false, 2),
        tie("2026-01-03", 80, false, 4),
      ],
    });
    const result = computePhotoFinish(ds, 2026, ME)!;
    expect(result.lostMostTo).toBeUndefined();
    // A single tiebreaker win doesn't award the badge.
    expect(result.isAwarded).toBe(false);
  });

  it("is omitted without tiebreaker wins", () => {
    const ds = createDataset({
      games,
      plays: [scored(10, "2026-01-02", 74, 71), tie("2026-01-03", 80, false)],
    });
    expect(computePhotoFinish(ds, 2026, ME)).toBeNull();
  });
});

describe("points", () => {
  it("reports raw total and main source", () => {
    const ds = createDataset({
      games,
      plays: [
        scored(13, "2026-01-01", 1_500_000, 900_000),
        scored(10, "2026-01-01", 40, 60),
        {
          game: 14,
          date: "2026-01-01",
          players: [
            { id: ME, score: 5000, winner: true },
            { id: 2, score: 1 },
          ],
        },
      ],
    });
    const result = computePoints(ds, 2026, ME)!;
    expect(result.rawTotal).toBe(1_500_040);
    expect(result.mainSource).toEqual({ gameId: 13, points: 1_500_000 });
    expect(result.pointTier).toBe(PointTier.Millionaire);
  });

  it("subtracts negative scores from the raw total", () => {
    const ds = createDataset({
      games,
      plays: [scored(10, "2026-01-01", -10, -5)],
    });
    const result = computePoints(ds, 2026, ME)!;
    expect(result.rawTotal).toBe(-10);
    expect(result.pointTier).toBeUndefined();
  });

  it("reaches the highest point badge tier only", () => {
    const tier = (score: number) =>
      computePoints(
        createDataset({ games, plays: [scored(13, "2026-01-01", score, 1)] }),
        2026,
        ME,
      )!.pointTier;
    expect(tier(99_999)).toBeUndefined();
    expect(tier(100_000)).toBe(PointTier.Hunter);
    expect(tier(1_000_000)).toBe(PointTier.Millionaire);
  });

  it("is omitted without numeric scores", () => {
    const ds = createDataset({
      games,
      plays: [createDuel(10, "2026-01-01", ME, 2)],
    });
    expect(computePoints(ds, 2026, ME)).toBeNull();
  });
});

describe("personalBests", () => {
  const earlier = (game: number, ...scores: number[]) =>
    scores.map((score, index) =>
      scored(game, `2025-01-0${index + 1}`, score, 1),
    );

  it("lists new personal bests, most earlier plays first", () => {
    const ds = createDataset({
      games,
      plays: [
        ...earlier(10, 50, 40, 30),
        ...earlier(11, 90, 80, 70, 60),
        ...earlier(13, 20, 10, 5),
        scored(10, "2026-03-01", 60, 1),
        scored(11, "2026-03-01", 95, 1),
        // Not above the earlier best.
        scored(13, "2026-03-01", 20, 1),
      ],
    });
    expect(computePersonalBests(ds, 2026, ME)).toEqual({
      recordCount: 2,
      gameCount: 2,
      games: [
        {
          gameId: 11,
          score: 95,
          date: "2026-03-01",
          previous: 90,
          previousYear: 2025,
          earlierPlays: 4,
          playsToBreak: 4,
        },
        {
          gameId: 10,
          score: 60,
          date: "2026-03-01",
          previous: 50,
          previousYear: 2025,
          earlierPlays: 3,
          playsToBreak: 3,
        },
      ],
    });
  });

  it("counts the plays from the last time the old best was reached", () => {
    const ds = createDataset({
      games,
      plays: [
        // The old best of 50 was last reached in the 4th play.
        ...earlier(10, 30, 50, 40, 50, 20),
        scored(10, "2026-03-01", 45, 1),
        scored(10, "2026-03-02", 55, 1),
        scored(10, "2026-03-03", 70, 1),
      ],
    });
    const result = computePersonalBests(ds, 2026, ME)!;
    // The 55 and the 70.
    expect(result.recordCount).toBe(2);
    expect(result.gameCount).toBe(1);
    expect(result.games[0]).toMatchObject({
      score: 70,
      date: "2026-03-03",
      previous: 50,
      earlierPlays: 5,
      // The 5th earlier play and the year's first two, up to the 55.
      playsToBreak: 3,
    });
  });

  it("dates the previous best to the first time it was reached", () => {
    const ds = createDataset({
      games,
      plays: [
        scored(10, "2023-05-01", 50, 1),
        scored(10, "2024-05-01", 40, 1),
        scored(10, "2025-05-01", 50, 1),
        scored(10, "2026-05-01", 60, 1),
      ],
    });
    expect(computePersonalBests(ds, 2026, ME)!.games[0].previousYear).toBe(
      2023,
    );
  });

  it("lists at most 5 of them", () => {
    const gameIds = [20, 21, 22, 23, 24, 25];
    const ds = createDataset({
      games: gameIds.map((id) => createRawGame(id, `Game ${id}`)),
      plays: gameIds.flatMap((game) => [
        ...earlier(game, 50, 40, 30),
        scored(game, "2026-03-01", 60, 1),
      ]),
    });
    const result = computePersonalBests(ds, 2026, ME)!;
    expect(result.gameCount).toBe(6);
    expect(result.games).toHaveLength(5);
  });

  it("counts the lowest score as the best where the lowest wins", () => {
    const golf = createRawGame(15, "Golf", { highestWins: false });
    const ds = createDataset({
      games: [...games, golf],
      plays: [
        ...earlier(15, 30, 40, 35),
        scored(15, "2026-03-01", 45, 1),
        scored(15, "2026-03-02", 25, 1),
      ],
    });
    expect(computePersonalBests(ds, 2026, ME)!.games[0]).toMatchObject({
      gameId: 15,
      score: 25,
      date: "2026-03-02",
      previous: 30,
      playsToBreak: 4,
    });
  });

  it("needs at least 3 earlier plays and ignores games new in the year", () => {
    const ds = createDataset({
      games,
      plays: [
        ...earlier(10, 50, 40),
        scored(10, "2026-03-01", 60, 1),
        scored(11, "2026-03-01", 95, 1),
      ],
    });
    expect(computePersonalBests(ds, 2026, ME)).toBeNull();
  });
});
