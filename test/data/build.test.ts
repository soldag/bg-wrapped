import { buildDataset, parseScore } from "@/data/build";
import { wasPreviouslyPlayed } from "@/data/model";
import { PlayKind } from "@/data/playKind";
import { getSubjectPlays, hasPlayedBy } from "@/stats/context";

import {
  ME,
  createDataset,
  createExpansionGame,
  createRawExport,
  createRawGame,
  createRawPlayer,
} from "@test/helpers/fixtures";

const ORIGINAL_COPY =
  "https://cf.geekdo-images.com/de__original/img/x=/0x0/pic2.jpg";
const ORIGINAL_GAME =
  "https://cf.geekdo-images.com/en__original/img/x=/0x0/pic1.jpg";
const SMALL_COPY =
  "https://cf.geekdo-images.com/en__small/img/x=/fit-in/200x150/pic1.jpg";
const FIT_IN_COPY =
  "https://cf.geekdo-images.com/en/img/x=/fit-in/200x150/pic1.jpg";

describe("buildDataset", () => {
  it("resolves the export owner", () => {
    const ds = createDataset({ meRefId: 3 });
    expect(ds.owner?.name).toBe("Hugo");
  });

  it("accepts an export without owner", () => {
    expect(createDataset({ meRefId: null }).owner).toBeUndefined();
    expect(createDataset({ meRefId: 99 }).owner).toBeUndefined();
    expect(createDataset({ withoutUserInfo: true }).owner).toBeUndefined();
  });

  it("excludes ignored plays", () => {
    const ds = createDataset({
      games: [createRawGame(10, "Amberfield")],
      plays: [
        { game: 10, date: "2026-01-01", players: [3] },
        { game: 10, date: "2026-01-02", players: [3], ignored: true },
      ],
    });
    expect(ds.plays).toHaveLength(1);
  });

  it("identifies plays by uuid, with a unique fallback without one", () => {
    const ds = createDataset({
      games: [createRawGame(10, "Amberfield")],
      plays: [
        { uuid: "a1", game: 10, date: "2026-01-01", players: [3] },
        { uuid: "", game: 10, date: "2026-01-02", players: [3] },
        { uuid: "", game: 10, date: "2026-01-03", players: [3] },
      ],
    });
    const ids = ds.plays.map((play) => play.id);
    expect(ids[0]).toBe("a1");
    expect(new Set(ids).size).toBe(3);
  });

  it("orders same-day plays by playDate, then entryDate", () => {
    const ds = createDataset({
      games: [
        createRawGame(10, "A"),
        createRawGame(11, "B"),
        createRawGame(12, "C"),
      ],
      plays: [
        {
          game: 12,
          date: "2026-01-01",
          players: [3],
          time: "10:00:00",
          entryDate: "2026-01-01 12:00:00",
        },
        {
          game: 11,
          date: "2026-01-01",
          players: [3],
          time: "10:00:00",
          entryDate: "2026-01-01 11:00:00",
        },
        { game: 10, date: "2026-01-01", players: [3], time: "09:00:00" },
        { game: 10, date: "2025-12-31", players: [3], time: "23:00:00" },
      ],
    });
    expect(ds.plays.map((play) => play.gameId)).toEqual([10, 10, 11, 12]);
  });

  it("flags anonymous players", () => {
    expect(createDataset().players.get(1)?.isAnonymous).toBe(true);
    expect(createDataset().players.get(2)?.isAnonymous).toBe(false);
  });

  it("trims names", () => {
    const ds = buildDataset(
      createRawExport({
        players: [createRawPlayer(3, "Bruno \n\n")],
        games: [createRawGame(10, " Amberfield ")],
        locations: [{ id: 1, name: "Spielkeller\n" }],
      }),
      "en",
    );
    expect(ds.players.get(3)?.name).toBe("Bruno");
    expect(ds.games.get(10)?.name).toBe("Amberfield");
    expect(ds.locations.get(1)?.name).toBe("Spielkeller");
  });

  it("treats a standalone expansion as a base game", () => {
    const ds = createDataset({
      games: [
        createRawGame(10, "Amberfield: Summer Garden", {
          isBaseGame: true,
          isExpansion: true,
        }),
        createExpansionGame(11, "Amberfield: Glass Tiles"),
      ],
    });
    expect(ds.games.get(10)?.isExpansion).toBe(false);
    expect(ds.games.get(11)?.isExpansion).toBe(true);
  });

  it("counts playing a game as an expansion as playing it", () => {
    const ds = createDataset({
      games: [
        createRawGame(10, "Grotto: Dig vs Dig"),
        createExpansionGame(11, "Grotto: Dig vs Dig – Phase II"),
      ],
      plays: [
        { game: 10, date: "2025-05-01", players: [3, 2], expansions: [11] },
      ],
    });
    const expansion = ds.games.get(11)!;
    expect(expansion.isExpansion).toBe(true);
    expect(hasPlayedBy(ds, 3, expansion, "2026-12-31")).toBe(true);
    expect(getSubjectPlays(ds, 3).filter((p) => p.gameId === 11)).toHaveLength(
      0,
    );
  });

  it("uses previouslyPlayedAmount only for the owner", () => {
    const ds = createDataset({
      games: [createRawGame(10, "Bazaar Duel", { previouslyPlayedAmount: 3 })],
    });
    const game = ds.games.get(10)!;
    expect(wasPreviouslyPlayed(ds, game, 3)).toBe(true);
    expect(wasPreviouslyPlayed(ds, game, 2)).toBe(false);
    expect(hasPlayedBy(ds, 2, game, "2026-12-31")).toBe(false);
  });

  it("breaks ties alphabetically with the locale's collation", () => {
    const ds = createDataset();
    const names = ["Zoe", "Ärger", "Ada"].toSorted(ds.compareNames);
    expect(names).toEqual(["Ada", "Ärger", "Zoe"]);
  });

  it("parses prices, ratings and acquisition dates of copies", () => {
    const ds = createDataset({
      games: [
        createRawGame(10, "Amberfield", {
          copies: [
            {
              statusOwned: true,
              urlThumb: "thumb-own",
              urlImage: "",
              metaData: {
                PricePaid: "29,99",
                PricePaidCurrency: "eur",
                AcquisitionDate: "2018-09-08",
                Rating: "9",
              },
            },
          ],
          urlThumb: "thumb-game",
          urlImage: "image-game",
        }),
      ],
    });
    const game = ds.games.get(10)!;
    expect(game.primaryCopy?.price).toEqual({ amount: 29.99, currency: "EUR" });
    expect(game.primaryCopy?.acquisitionDate).toBe("2018-09-08");
    expect(game.rating).toBe(9);
    expect(game.thumbUrl).toBe("thumb-own");
    expect(game.imageUrl).toBe("image-game");
  });

  it.each([
    [
      "full copy image over full game image",
      ORIGINAL_COPY,
      ORIGINAL_GAME,
      ORIGINAL_COPY,
    ],
    [
      "full game image over thumbnail copy image",
      SMALL_COPY,
      ORIGINAL_GAME,
      ORIGINAL_GAME,
    ],
    [
      "full game image over fit-in copy image",
      FIT_IN_COPY,
      ORIGINAL_GAME,
      ORIGINAL_GAME,
    ],
    [
      "thumbnail copy image over thumbnail game image",
      SMALL_COPY,
      FIT_IN_COPY,
      SMALL_COPY,
    ],
    ["thumbnail copy image when the game has none", SMALL_COPY, "", SMALL_COPY],
    ["game image when the copy has none", "", SMALL_COPY, SMALL_COPY],
  ])("picks the %s", (...[, copyImage, gameImage, expected]) => {
    const ds = createDataset({
      games: [
        createRawGame(10, "Amberfield", {
          copies: [
            {
              statusOwned: true,
              urlThumb: "",
              urlImage: copyImage,
              metaData: {},
            },
          ],
          urlImage: gameImage,
        }),
      ],
    });
    expect(ds.games.get(10)!.imageUrl).toBe(expected);
  });
});

describe("co-op games without winners", () => {
  const getKinds = (noPoints: boolean, hasWin: boolean) =>
    createDataset({
      games: [
        createRawGame(10, "Sticker Bay", { cooperative: true, noPoints }),
      ],
      plays: [
        { game: 10, date: "2026-01-01", players: [ME, 2] },
        {
          game: 10,
          date: "2026-01-02",
          players: [{ id: ME, winner: hasWin }, 2],
        },
      ],
    }).plays.map((play) => play.kind);

  it("leaves plays undecided when the game has no points and was never won", () => {
    expect(getKinds(true, false)).toEqual([
      PlayKind.Undecided,
      PlayKind.Undecided,
    ]);
  });

  it("keeps losses when the game was won once or has points", () => {
    expect(getKinds(true, true)).toEqual([PlayKind.Coop, PlayKind.Coop]);
    expect(getKinds(false, false)).toEqual([PlayKind.Coop, PlayKind.Coop]);
  });
});

describe("repeated players", () => {
  it("keeps repeated anonymous players and drops other duplicates", () => {
    const ds = createDataset({
      games: [createRawGame(10, "Amberfield")],
      plays: [{ game: 10, date: "2026-01-01", players: [3, 1, 1, 2, 2] }],
    });
    expect(ds.plays[0].players.map((player) => player.playerId)).toEqual([
      3, 1, 1, 2,
    ]);
  });
});

describe("parseScore", () => {
  it.each([
    ["74", 74],
    ["-30", -30],
    ["2000000", 2000000],
    ["12.5", 12.5],
    [" 7 ", 7],
  ])("parses %s", (input, expected) => {
    expect(parseScore(input)).toBe(expected);
  });

  it.each([[""], ["3+4"], ["won"], ["18,5"], [null]])("rejects %s", (input) => {
    expect(parseScore(input)).toBeNull();
  });
});
