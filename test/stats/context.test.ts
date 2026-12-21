import { getNewGames, getSubjectPlays, tracksDuration } from "@/stats/context";

import {
  ME,
  asFirstPlay,
  createDataset,
  createRawGame,
} from "@test/helpers/fixtures";

describe("subject perspective", () => {
  it("only counts plays the subject took part in", () => {
    const ds = createDataset({
      games: [createRawGame(10, "Amberfield")],
      plays: [
        { game: 10, date: "2026-01-01", players: [3, 2] },
        { game: 10, date: "2026-01-02", players: [3] },
        { game: 10, date: "2026-01-03", players: [2, 4] },
      ],
    });
    expect(getSubjectPlays(ds, 2)).toHaveLength(2);
    expect(getSubjectPlays(ds, 3)).toHaveLength(2);
  });
});

describe("tracksDuration", () => {
  const playsWith = (durations: number[]) =>
    createDataset({
      games: [createRawGame(10, "Amberfield")],
      plays: durations.map((duration) => ({
        game: 10,
        date: "2026-01-01",
        players: [ME],
        duration,
      })),
    });

  it("needs a duration on at least 75% of the year's plays", () => {
    expect(tracksDuration(playsWith([30, 30, 30, 0]), 2026, ME)).toBe(true);
    expect(tracksDuration(playsWith([30, 30, 0, 0]), 2026, ME)).toBe(false);
  });

  it("is false without plays in the year", () => {
    expect(tracksDuration(playsWith([30]), 2025, ME)).toBe(false);
  });
});

describe("getNewGames", () => {
  const games = [
    createRawGame(10, "Amberfield"),
    createRawGame(11, "Foundry"),
    createRawGame(12, "Pine Valley", { previouslyPlayedAmount: 2 }),
  ];

  it("counts a flagged first play as new, with the play", () => {
    const ds = createDataset({
      games,
      plays: [
        asFirstPlay({ game: 10, date: "2026-01-01", players: [ME] }),
        { game: 10, date: "2026-02-01", players: [ME] },
      ],
    });
    expect([...getNewGames(ds, 2026, ME)]).toEqual([[10, ds.plays[0]]]);
  });

  it("trusts an unflagged first play as not new", () => {
    const ds = createDataset({
      games,
      plays: [{ game: 10, date: "2026-01-01", players: [ME] }],
    });
    expect(getNewGames(ds, 2026, ME).size).toBe(0);
  });

  it("overrides the flag with an earlier play, including as an expansion", () => {
    const ds = createDataset({
      games,
      plays: [
        { game: 10, date: "2025-01-01", players: [ME], expansions: [11] },
        asFirstPlay({ game: 10, date: "2026-01-01", players: [ME] }),
        asFirstPlay({ game: 11, date: "2026-01-01", players: [ME] }),
      ],
    });
    expect(getNewGames(ds, 2026, ME).size).toBe(0);
  });

  it("overrides the flag with the owner's previouslyPlayedAmount", () => {
    const ds = createDataset({
      games,
      plays: [asFirstPlay({ game: 12, date: "2026-01-01", players: [ME, 2] })],
    });
    expect(getNewGames(ds, 2026, ME).size).toBe(0);
    expect([...getNewGames(ds, 2026, 2).keys()]).toEqual([12]);
  });
});
