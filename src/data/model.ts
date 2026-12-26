import type { CollectionTimeline } from "@/data/collection";
import type { PlayKind } from "@/data/playKind";
import type { IsoDate } from "@/utils/date";

export interface Player {
  id: number;
  name: string;
  isAnonymous: boolean;
}

export interface Location {
  id: number;
  name: string;
}

export interface Price {
  amount: number;
  currency: string;
}

export interface Copy {
  isOwned: boolean;
  thumbUrl?: string;
  imageUrl?: string;
  price?: Price;
  acquisitionDate?: IsoDate;
  rating?: number;
}

export interface Game {
  id: number;
  name: string;
  isCooperative: boolean;
  hasNoPoints: boolean;
  /** Whether the highest score wins; false for golf-style games. */
  highestWins: boolean;
  isExpansion: boolean;
  releaseYear?: number;
  boxTime?: number;
  boxTimeScale?: BoxTimeScale;
  previouslyPlayedAmount: number;
  copies: Copy[];
  primaryCopy?: Copy;
  rating?: number;
  thumbUrl?: string;
  imageUrl?: string;
  collection: CollectionTimeline;
}

export interface BoxTimeScale {
  minPlayers: number;
  maxPlayers: number;
  minTime: number;
  maxTime: number;
}

/** Box time interpolated over the player count range; the midpoint without ranges. */
export function getBoxTime(game: Game, playerCount: number) {
  const scale = game.boxTimeScale;
  if (!scale) {
    return game.boxTime;
  }

  const position =
    (playerCount - scale.minPlayers) / (scale.maxPlayers - scale.minPlayers);
  const clamped = Math.min(1, Math.max(0, position));
  return scale.minTime + clamped * (scale.maxTime - scale.minTime);
}

export interface PlayerScore {
  playerId: number;
  score: number | null;
  isWinner: boolean;
  isNewPlayer: boolean;
}

export interface Play {
  /** Identifies the play: BG Stats' `uuid`. Always compare plays by it. */
  id: string;
  date: IsoDate;
  durationMin: number;
  gameId: number;
  /** Whether the export owner's copy was played, if entered. */
  isOwnCopy?: boolean;
  /** The named player whose copy was played, if entered. */
  gameOwnerId?: number;
  locationId?: number;
  isOnline: boolean;
  players: PlayerScore[];
  expansionIds: number[];
  kind: PlayKind;
  hasOnlyNumericScores: boolean;
}

export interface Dataset {
  players: Map<number, Player>;
  games: Map<number, Game>;
  locations: Map<number, Location>;
  /** Included plays, sorted by (date, playDate, entryDate). */
  plays: Play[];
  owner?: Player;
  exportDate?: IsoDate;
  compareNames: (a: string, b: string) => number;
}

/** Whether the player is the export's owner. */
export function isOwner(dataset: Dataset, playerId: number): boolean {
  return dataset.owner?.id === playerId;
}

/** `previouslyPlayedAmount` belongs to the export owner. */
export function wasPreviouslyPlayed(
  dataset: Dataset,
  game: Game,
  subjectId: number,
): boolean {
  return isOwner(dataset, subjectId) && game.previouslyPlayedAmount > 0;
}

/** The summed duration of the plays. */
export function getTotalMinutes(plays: readonly Play[]): number {
  return plays.reduce((sum, play) => sum + play.durationMin, 0);
}

/** Whether the player took part in the play. */
export function hasPlayer(play: Play, playerId: number): boolean {
  return play.players.some((player) => player.playerId === playerId);
}

/** The player's score entry in the play, if they took part. */
export function getScore(
  play: Play,
  playerId: number,
): PlayerScore | undefined {
  return play.players.find((player) => player.playerId === playerId);
}
