/** Raw export records, only the fields the app uses; `metaData` already decoded. */
export interface RawPlayer {
  id: number;
  uuid: string;
  name: string;
  isAnonymous: boolean;
}

export interface RawLocation {
  id: number;
  name: string;
}

export interface RawCopyMetaData {
  PricePaid?: string;
  PricePaidCurrency?: string;
  AcquisitionDate?: string;
  Rating?: string;
}

export interface RawCopy {
  statusOwned: boolean;
  urlThumb: string;
  urlImage: string;
  metaData: RawCopyMetaData;
}

export interface RawGameMetaData {
  CollectionHistory?: Record<string, number>;
}

export interface RawGame {
  id: number;
  name: string;
  cooperative: boolean;
  noPoints: boolean;
  highestWins: boolean;
  urlThumb: string;
  urlImage: string;
  bggYear: number;
  isBaseGame: boolean;
  isExpansion: boolean;
  minPlayTime: number;
  maxPlayTime: number;
  /** BGG's supported player count range; 0 when unknown. */
  minPlayerCount: number;
  maxPlayerCount: number;
  previouslyPlayedAmount: number;
  copies: RawCopy[];
  metaData: RawGameMetaData;
}

export interface RawPlayerScore {
  playerRefId: number;
  score: string | null;
  winner: boolean;
  newPlayer: boolean;
}

export interface RawPlayMetaData {
  isOnlinePlay?: number | boolean;
  /** 1: the export owner's copy, 2: someone else's; 0 or missing: not entered. */
  playUsedGameCopy?: number;
  /** The player whose copy was played, set by hand in BG Stats. */
  playGameOwnerUuid?: string;
}

export interface RawPlay {
  uuid: string;
  playDate: string;
  entryDate: string;
  durationMin: number;
  ignored: boolean;
  gameRefId: number;
  locationRefId: number | null;
  playerScores: RawPlayerScore[];
  expansionPlays: RawExpansionPlay[];
  metaData: RawPlayMetaData;
}

export interface RawExpansionPlay {
  gameRefId: number;
}

export interface RawUserInfo {
  meRefId: number | null;
  exportDate: string | null;
}

export interface RawExport {
  players: RawPlayer[];
  locations: RawLocation[];
  games: RawGame[];
  plays: RawPlay[];
  userInfo: RawUserInfo | null;
}
