import { getPlayerSelection } from "@/components/views/SelectionView/utils/players";

import {
  type PlaySpec,
  createDataset,
  createRawGame,
  createRawPlayer,
} from "@test/helpers/fixtures";

function playsFor(playerId: number, count: number, year = 2026): PlaySpec[] {
  return Array(count)
    .keys()
    .map((index) => ({
      game: 10,
      date: `${year}-01-${String((index % 28) + 1).padStart(2, "0")}`,
      players: [playerId],
    }))
    .toArray();
}

describe("getPlayerSelection", () => {
  const players = [
    createRawPlayer(1, "Anonymous", { isAnonymous: true }),
    createRawPlayer(2, "Nora"),
    createRawPlayer(3, "Hugo"),
    createRawPlayer(4, "Emil"),
    createRawPlayer(5, "Oskar"),
    createRawPlayer(6, "Ida"),
    createRawPlayer(7, "Vera"),
    createRawPlayer(8, "Tilda"),
  ];

  it("preselects the owner with the most plays", () => {
    const ds = createDataset({
      players,
      games: [createRawGame(10, "Amberfield")],
      plays: [
        ...playsFor(3, 10),
        ...playsFor(2, 8),
        ...playsFor(4, 6),
        ...playsFor(6, 4),
        ...playsFor(5, 3),
        ...playsFor(1, 20),
      ],
    });
    const selection = getPlayerSelection(ds, 2026);
    expect(
      selection.candidates.map((c) => [c.player.name, c.playCount]),
    ).toEqual([
      ["Hugo", 10],
      ["Nora", 8],
      ["Emil", 6],
      ["Ida", 4],
      ["Oskar", 3],
    ]);
    expect(selection.preselectedId).toBe(3);
    expect(selection.candidates[0].isOwner).toBe(true);
  });

  it("lists the owner in addition when outside the top 5", () => {
    const ds = createDataset({
      players,
      games: [createRawGame(10, "Amberfield")],
      plays: [
        ...playsFor(2, 9),
        ...playsFor(4, 8),
        ...playsFor(5, 7),
        ...playsFor(6, 6),
        ...playsFor(7, 5),
        ...playsFor(3, 1),
      ],
    });
    const selection = getPlayerSelection(ds, 2026);
    expect(selection.candidates).toHaveLength(6);
    expect(selection.candidates[5].player.name).toBe("Hugo");
    expect(selection.preselectedId).toBe(3);
  });

  it("preselects the most active player without owner", () => {
    const ds = createDataset({
      players,
      games: [createRawGame(10, "Amberfield")],
      plays: [...playsFor(2, 5), ...playsFor(4, 9)],
      meRefId: null,
    });
    expect(getPlayerSelection(ds, 2026).preselectedId).toBe(4);
  });

  it("preselects the most active player when the owner has no play", () => {
    const ds = createDataset({
      players,
      games: [createRawGame(10, "Amberfield")],
      plays: [...playsFor(2, 5), ...playsFor(3, 4, 2025)],
    });
    const selection = getPlayerSelection(ds, 2026);
    expect(selection.preselectedId).toBe(2);
    expect(selection.candidates.map((c) => c.player.id)).toEqual([2]);
  });

  it("breaks ties alphabetically (Tilda before Vera)", () => {
    const ds = createDataset({
      players,
      games: [createRawGame(10, "Amberfield")],
      plays: [
        ...playsFor(3, 30),
        ...playsFor(2, 29),
        ...playsFor(4, 28),
        ...playsFor(5, 27),
        ...playsFor(7, 24),
        ...playsFor(8, 24),
      ],
    });
    const names = getPlayerSelection(ds, 2026).candidates.map(
      (c) => c.player.name,
    );
    expect(names).toContain("Tilda");
    expect(names).not.toContain("Vera");
  });

  it("recomputes the list for another year", () => {
    const ds = createDataset({
      players,
      games: [createRawGame(10, "Amberfield")],
      plays: [...playsFor(2, 5, 2025), ...playsFor(4, 5, 2026)],
    });
    expect(
      getPlayerSelection(ds, 2025).candidates.map((c) => c.player.id),
    ).toEqual([2]);
    expect(
      getPlayerSelection(ds, 2026).candidates.map((c) => c.player.id),
    ).toEqual([4]);
  });
});
