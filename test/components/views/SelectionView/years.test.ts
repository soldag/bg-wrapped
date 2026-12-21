import { getAvailableYears } from "@/components/views/SelectionView/utils/years";

import {
  type PlaySpec,
  createDataset,
  createRawGame,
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

describe("getAvailableYears", () => {
  it("labels a partial year", () => {
    const ds = createDataset({
      games: [createRawGame(10, "Amberfield")],
      plays: [...playsFor(3, 2, 2025), ...playsFor(3, 1, 2026)],
      exportDate: "2026-09-14 20:15:00",
    });
    expect(getAvailableYears(ds)).toEqual([
      { year: 2026, playCount: 1, partialUntil: "2026-09-14" },
      { year: 2025, playCount: 2, partialUntil: undefined },
    ]);
  });

  it("does not offer a year with only collection changes", () => {
    const ds = createDataset({
      games: [
        createRawGame(10, "Amberfield", {
          metaData: { CollectionHistory: { "20190601": 1 } },
        }),
      ],
      plays: playsFor(3, 1, 2026),
    });
    expect(getAvailableYears(ds).map((year) => year.year)).toEqual([2026]);
  });

  it("has no partial label without export date", () => {
    const ds = createDataset({
      games: [createRawGame(10, "Amberfield")],
      plays: playsFor(3, 1, 2026),
      withoutUserInfo: true,
    });
    expect(getAvailableYears(ds)[0].partialUntil).toBeUndefined();
  });
});
