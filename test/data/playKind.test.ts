import { PlayKind, getPlayKind } from "@/data/playKind";

const players = (...winnerFlags: boolean[]) => ({
  players: winnerFlags.map((isWinner) => ({ isWinner })),
});

describe("getPlayKind", () => {
  it("treats a party game without winner as undecided", () => {
    expect(getPlayKind(players(false, false, false), false)).toBe(
      PlayKind.Undecided,
    );
  });

  it("treats a full-table tie in a non-cooperative game as undecided", () => {
    expect(getPlayKind(players(true, true), false)).toBe(PlayKind.Undecided);
  });

  it("treats a co-op play without winner as co-op (a loss)", () => {
    expect(getPlayKind(players(false, false), true)).toBe(PlayKind.Coop);
  });

  it("treats a shared win as competitive", () => {
    expect(getPlayKind(players(true, true, false), false)).toBe(
      PlayKind.Competitive,
    );
  });

  it("treats solo plays of non-cooperative games as undecided", () => {
    expect(getPlayKind(players(true), false)).toBe(PlayKind.Undecided);
    expect(getPlayKind(players(true), true)).toBe(PlayKind.Coop);
  });
});
