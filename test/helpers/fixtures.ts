import { buildDataset } from "@/data/build";
import type { Dataset } from "@/data/model";
import type {
  RawCopy,
  RawExport,
  RawGame,
  RawLocation,
  RawPlay,
  RawPlayer,
  RawPlayerScore,
} from "@/data/rawTypes";

/** A raw player; `overrides` replaces the defaults. */
export function createRawPlayer(
  id: number,
  name: string,
  overrides: Partial<RawPlayer> = {},
): RawPlayer {
  return {
    id,
    uuid: `player-${id}`,
    name,
    isAnonymous: false,
    ...overrides,
  };
}

/** A raw owned copy; `overrides` replaces the defaults. */
export function createRawCopy(overrides: Partial<RawCopy> = {}): RawCopy {
  return {
    statusOwned: true,
    urlThumb: "",
    urlImage: "",
    metaData: {},
    ...overrides,
  };
}

/** A raw competitive base game; `overrides` replaces the defaults. */
export function createRawGame(
  id: number,
  name: string,
  overrides: Partial<RawGame> = {},
): RawGame {
  return {
    id,
    name,
    cooperative: false,
    noPoints: false,
    highestWins: true,
    urlThumb: "",
    urlImage: "",
    bggYear: 2020,
    isBaseGame: true,
    isExpansion: false,
    minPlayTime: 0,
    maxPlayTime: 0,
    minPlayerCount: 0,
    maxPlayerCount: 0,
    previouslyPlayedAmount: 0,
    copies: [],
    metaData: {},
    ...overrides,
  };
}

/** A raw expansion; `overrides` replaces the defaults. */
export function createExpansionGame(
  id: number,
  name: string,
  overrides: Partial<RawGame> = {},
): RawGame {
  return createRawGame(id, name, {
    isBaseGame: false,
    isExpansion: true,
    ...overrides,
  });
}

export interface PlayerScoreSpec {
  id: number;
  score?: string | number | null;
  winner?: boolean;
  newPlayer?: boolean;
}

/** A player id alone, or with the score fields to set. */
export type ScoreSpec = number | PlayerScoreSpec;

function toScore(spec: ScoreSpec): RawPlayerScore {
  if (typeof spec === "number") {
    return { playerRefId: spec, score: null, winner: false, newPlayer: false };
  }

  return {
    playerRefId: spec.id,
    score:
      spec.score === undefined || spec.score === null
        ? null
        : String(spec.score),
    winner: spec.winner ?? false,
    newPlayer: spec.newPlayer ?? false,
  };
}

export interface PlaySpec {
  uuid?: string;
  game: number;
  date: string;
  players: ScoreSpec[];
  duration?: number;
  location?: number | null;
  ignored?: boolean;
  online?: boolean;
  /** BG Stats' code for whose copy was played. */
  usedCopy?: number;
  /** Id of the player whose copy was played. */
  gameOwner?: number;
  expansions?: number[];
  time?: string;
  entryDate?: string;
}

/** A raw play from the spec, with defaults for unset fields. */
export function createRawPlay(spec: PlaySpec): RawPlay {
  const time = spec.time ?? "10:00:00";
  return {
    uuid: spec.uuid ?? "",
    playDate: `${spec.date} ${time}`,
    entryDate: spec.entryDate ?? `${spec.date} ${time}`,
    durationMin: spec.duration ?? 30,
    ignored: spec.ignored ?? false,
    gameRefId: spec.game,
    locationRefId: spec.location ?? null,
    playerScores: spec.players.map(toScore),
    expansionPlays: (spec.expansions ?? []).map((gameRefId) => ({ gameRefId })),
    metaData: {
      isOnlinePlay: spec.online ?? false,
      playUsedGameCopy: spec.usedCopy,
      playGameOwnerUuid: spec.gameOwner ? `player-${spec.gameOwner}` : "",
    },
  };
}

export interface ExportSpec {
  players?: RawPlayer[];
  games?: RawGame[];
  plays?: PlaySpec[];
  locations?: RawLocation[];
  meRefId?: number | null;
  exportDate?: string | null;
  withoutUserInfo?: boolean;
}

/** Default players: 1 anonymous, 2 Nora, 3 Hugo (owner), 4 Emil, 5 Oskar. */
export const DEFAULT_PLAYERS: RawPlayer[] = [
  createRawPlayer(1, "Anonymous", { isAnonymous: true }),
  createRawPlayer(2, "Nora"),
  createRawPlayer(3, "Hugo"),
  createRawPlayer(4, "Emil"),
  createRawPlayer(5, "Oskar"),
];

export const ME = 3;

/** A raw export from the spec, with `DEFAULT_PLAYERS` and `ME` as owner by default. */
export function createRawExport(spec: ExportSpec = {}): RawExport {
  return {
    players: spec.players ?? DEFAULT_PLAYERS,
    locations: spec.locations ?? [],
    games: spec.games ?? [],
    plays: (spec.plays ?? []).map((play, index) =>
      createRawPlay({ uuid: `p${index}`, ...play }),
    ),
    userInfo: spec.withoutUserInfo
      ? null
      : {
          meRefId: spec.meRefId === undefined ? ME : spec.meRefId,
          exportDate:
            spec.exportDate === undefined
              ? "2026-12-31 23:00:00"
              : spec.exportDate,
        },
  };
}

/** The dataset the app would build from the spec's export. */
export function createDataset(spec: ExportSpec = {}): Dataset {
  return buildDataset(createRawExport(spec), "en");
}

/** Flags every player of the play `newPlayer`, as when they first play the game. */
export function asFirstPlay(spec: PlaySpec): PlaySpec {
  return {
    ...spec,
    players: spec.players.map((score) =>
      typeof score === "number"
        ? { id: score, newPlayer: true }
        : { ...score, newPlayer: true },
    ),
  };
}

/** A competitive two-player play: `winner` is the id of the winning player. */
export function createDuel(
  game: number,
  date: string,
  winner: number,
  loser: number,
  extra: Partial<PlaySpec> = {},
): PlaySpec {
  return {
    game,
    date,
    players: [
      { id: winner, winner: true },
      { id: loser, winner: false },
    ],
    ...extra,
  };
}
