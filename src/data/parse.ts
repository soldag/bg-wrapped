import type {
  RawCopy,
  RawExport,
  RawGame,
  RawLocation,
  RawPlay,
  RawPlayer,
  RawPlayerScore,
  RawUserInfo,
} from "@/data/rawTypes";

export const MAX_FILE_SIZE_MB = 100;
export const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;

export enum ImportErrorKind {
  InvalidFile = "invalidFile",
  TooLarge = "tooLarge",
  NoPlays = "noPlays",
}

export class ImportError extends Error {
  readonly kind: ImportErrorKind;

  constructor(kind: ImportErrorKind, message: string) {
    super(message);
    this.name = "ImportError";
    this.kind = kind;
  }
}

type JsonObject = Record<string, unknown>;

interface JsonRecord extends JsonObject {
  id: number;
}

function isObject(value: unknown): value is JsonObject {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function asString(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function asNumber(value: unknown): number {
  return typeof value === "number" && Number.isFinite(value) ? value : 0;
}

function asBoolean(value: unknown): boolean {
  return value === true || value === 1;
}

function asArray(value: unknown): unknown[] {
  return Array.isArray(value) ? value : [];
}

/** Decodes a JSON-encoded `metaData` string. Malformed data yields `{}`. */
function decodeMetaData(value: unknown): JsonObject {
  if (isObject(value)) {
    return value;
  }

  if (typeof value !== "string" || value === "") {
    return {};
  }

  try {
    const decoded: unknown = JSON.parse(value);
    return isObject(decoded) ? decoded : {};
  } catch {
    return {};
  }
}

function hasId(record: unknown): record is JsonRecord {
  return isObject(record) && typeof record.id === "number";
}

function parsePlayer(record: JsonRecord): RawPlayer {
  return {
    id: record.id,
    uuid: asString(record.uuid),
    name: asString(record.name),
    isAnonymous: asBoolean(record.isAnonymous),
  };
}

function parseLocation(record: JsonRecord): RawLocation {
  return { id: record.id, name: asString(record.name) };
}

function parseCopy(record: unknown): RawCopy | null {
  if (!isObject(record)) {
    return null;
  }

  const metaData = decodeMetaData(record.metaData);
  return {
    statusOwned: asBoolean(record.statusOwned),
    urlThumb: asString(record.urlThumb),
    urlImage: asString(record.urlImage),
    metaData: {
      PricePaid: asString(metaData.PricePaid),
      PricePaidCurrency: asString(metaData.PricePaidCurrency),
      AcquisitionDate: asString(metaData.AcquisitionDate),
      Rating: asString(metaData.Rating),
    },
  };
}

function parseCollectionHistory(
  value: unknown,
): Record<string, number> | undefined {
  if (!isObject(value)) {
    return undefined;
  }

  return Object.fromEntries(
    Object.entries(value).flatMap(([date, code]) => {
      const numeric = typeof code === "string" ? Number(code) : code;
      return typeof numeric === "number" && Number.isInteger(numeric)
        ? [[date, numeric]]
        : [];
    }),
  );
}

function parseGame(record: JsonRecord): RawGame {
  const metaData = decodeMetaData(record.metaData);
  return {
    id: record.id,
    name: asString(record.name),
    cooperative: asBoolean(record.cooperative),
    noPoints: asBoolean(record.noPoints),
    highestWins: record.highestWins !== false,
    urlThumb: asString(record.urlThumb),
    urlImage: asString(record.urlImage),
    bggYear: asNumber(record.bggYear),
    isBaseGame: asBoolean(record.isBaseGame),
    isExpansion: asBoolean(record.isExpansion),
    minPlayTime: asNumber(record.minPlayTime),
    maxPlayTime: asNumber(record.maxPlayTime),
    minPlayerCount: asNumber(record.minPlayerCount),
    maxPlayerCount: asNumber(record.maxPlayerCount),
    previouslyPlayedAmount: asNumber(record.previouslyPlayedAmount),
    copies: asArray(record.copies)
      .map(parseCopy)
      .filter((copy): copy is RawCopy => copy !== null),
    metaData: {
      CollectionHistory: parseCollectionHistory(metaData.CollectionHistory),
    },
  };
}

function parsePlayerScore(record: unknown): RawPlayerScore | null {
  if (!isObject(record) || typeof record.playerRefId !== "number") {
    return null;
  }

  const score = record.score;
  return {
    playerRefId: record.playerRefId,
    score:
      typeof score === "string" || typeof score === "number"
        ? String(score)
        : null,
    winner: asBoolean(record.winner),
    newPlayer: asBoolean(record.newPlayer),
  };
}

function parsePlay(record: unknown): RawPlay | null {
  if (
    !isObject(record) ||
    typeof record.gameRefId !== "number" ||
    typeof record.playDate !== "string"
  ) {
    return null;
  }

  const metaData = decodeMetaData(record.metaData);
  return {
    uuid: asString(record.uuid),
    playDate: record.playDate,
    entryDate: asString(record.entryDate),
    durationMin: Math.max(0, asNumber(record.durationMin)),
    ignored: asBoolean(record.ignored),
    gameRefId: record.gameRefId,
    locationRefId:
      typeof record.locationRefId === "number" ? record.locationRefId : null,
    playerScores: asArray(record.playerScores)
      .map(parsePlayerScore)
      .filter((score): score is RawPlayerScore => score !== null),
    expansionPlays: asArray(record.expansionPlays)
      .filter(isObject)
      .filter((expansion) => typeof expansion.gameRefId === "number")
      .map((expansion) => ({ gameRefId: expansion.gameRefId as number })),
    metaData: {
      isOnlinePlay: asBoolean(metaData.isOnlinePlay),
      playUsedGameCopy: asNumber(metaData.playUsedGameCopy),
      playGameOwnerUuid: asString(metaData.playGameOwnerUuid),
    },
  };
}

function parseUserInfo(value: unknown): RawUserInfo | null {
  if (!isObject(value)) {
    return null;
  }

  return {
    meRefId: typeof value.meRefId === "number" ? value.meRefId : null,
    exportDate: typeof value.exportDate === "string" ? value.exportDate : null,
  };
}

function createInvalidFileError(message: string): ImportError {
  return new ImportError(ImportErrorKind.InvalidFile, message);
}

/** Parses a BG Stats export; throws an `ImportError` when it is invalid. */
export function parseExport(text: string): RawExport {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    throw createInvalidFileError("The file is not valid JSON.");
  }

  if (!isObject(data)) {
    throw createInvalidFileError("The file is not a JSON object.");
  }

  for (const key of ["plays", "games", "players"]) {
    if (!Array.isArray(data[key])) {
      throw createInvalidFileError(`The file has no "${key}" collection.`);
    }
  }

  return {
    players: asArray(data.players).filter(hasId).map(parsePlayer),
    locations: asArray(data.locations).filter(hasId).map(parseLocation),
    games: asArray(data.games).filter(hasId).map(parseGame),
    plays: asArray(data.plays)
      .map(parsePlay)
      .filter((play): play is RawPlay => play !== null),
    userInfo: parseUserInfo(data.userInfo),
  };
}
