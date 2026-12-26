import { loadExport } from "@/data/load";
import {
  ImportError,
  ImportErrorKind,
  MAX_FILE_SIZE_BYTES,
  parseExport,
} from "@/data/parse";

const VALID = {
  players: [{ id: 3, uuid: "u3", name: "Hugo", isAnonymous: false }],
  games: [
    {
      id: 10,
      name: "Amberfield",
      metaData: '{"CollectionHistory":{"20260101":1}}',
      copies: [
        {
          uuid: "c1",
          statusOwned: true,
          metaData: '{"PricePaid":"30","PricePaidCurrency":"EUR"}',
        },
      ],
    },
  ],
  plays: [
    {
      uuid: "p1",
      playDate: "2026-01-02 10:00:00",
      entryDate: "2026-01-02 10:00:00",
      gameRefId: 10,
      durationMin: 30,
      metaData:
        '{"isOnlinePlay":1,"playUsedGameCopy":1,"playGameOwnerUuid":"u3"}',
      playerScores: [{ playerRefId: 3, score: "12", winner: true }],
      expansionPlays: [],
    },
  ],
  locations: [],
  userInfo: { meRefId: 3, exportDate: "2026-09-14 20:15:00" },
};

function expectImportError(fn: () => unknown, kind: ImportErrorKind) {
  try {
    fn();
  } catch (error) {
    expect(error).toBeInstanceOf(ImportError);
    expect((error as ImportError).kind).toBe(kind);
    return;
  }

  throw new Error("Expected an ImportError");
}

describe("parseExport", () => {
  it("parses a valid export and decodes metaData once", () => {
    const raw = parseExport(JSON.stringify(VALID));
    expect(raw.players).toHaveLength(1);
    expect(raw.games[0].metaData.CollectionHistory).toEqual({ "20260101": 1 });
    expect(raw.games[0].copies[0].metaData.PricePaid).toBe("30");
    expect(raw.plays[0].uuid).toBe("p1");
    expect(raw.plays[0].metaData.isOnlinePlay).toBe(true);
    expect(raw.plays[0].metaData.playUsedGameCopy).toBe(1);
    expect(raw.plays[0].metaData.playGameOwnerUuid).toBe(raw.players[0].uuid);
    expect(raw.userInfo).toEqual({
      meRefId: 3,
      exportDate: "2026-09-14 20:15:00",
    });
  });

  it("rejects invalid JSON", () => {
    expectImportError(() => parseExport("{nope"), ImportErrorKind.InvalidFile);
  });

  it("rejects a file without the plays collection", () => {
    const data: Partial<typeof VALID> = structuredClone(VALID);
    delete data.plays;
    expectImportError(
      () => parseExport(JSON.stringify(data)),
      ImportErrorKind.InvalidFile,
    );
  });

  it("rejects a non-object file", () => {
    expectImportError(() => parseExport("[]"), ImportErrorKind.InvalidFile);
  });

  it("accepts a missing userInfo", () => {
    const data: Partial<typeof VALID> = structuredClone(VALID);
    delete data.userInfo;
    const raw = parseExport(JSON.stringify(data));
    expect(raw.userInfo).toBeNull();
  });

  it("treats malformed metaData as empty", () => {
    const data = structuredClone(VALID);
    data.games[0].metaData = "{broken";
    data.plays[0].metaData = "not json";
    const raw = parseExport(JSON.stringify(data));
    expect(raw.games[0].metaData.CollectionHistory).toBeUndefined();
    expect(raw.plays[0].metaData.isOnlinePlay).toBe(false);
  });
});

describe("loadExport", () => {
  it("rejects a file over the size limit without reading it", async () => {
    const text = vi.fn();
    const file = { size: MAX_FILE_SIZE_BYTES + 1, text } as unknown as Blob;
    await expect(loadExport(file, "en")).rejects.toMatchObject({
      kind: ImportErrorKind.TooLarge,
    });
    expect(text).not.toHaveBeenCalled();
  });

  it("reads and parses a valid file", async () => {
    const file = new Blob([JSON.stringify(VALID)]);
    const dataset = await loadExport(file, "en");
    expect(dataset.plays).toHaveLength(1);
  });
});
