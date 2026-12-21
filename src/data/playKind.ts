import type { PlayerScore } from "@/data/model";

export enum PlayKind {
  Coop = "coop",
  Competitive = "competitive",
  Undecided = "undecided",
}

interface PlayKindInput {
  players: readonly Pick<PlayerScore, "isWinner">[];
}

/** Co-op comes from the game flag: winner flags can't tell a co-op win from a tie. */
export function getPlayKind(
  play: PlayKindInput,
  isCooperative: boolean,
): PlayKind {
  const playerCount = play.players.length;
  if (isCooperative && playerCount >= 1) {
    return PlayKind.Coop;
  }

  const winnerCount = play.players.filter((player) => player.isWinner).length;
  if (playerCount >= 2 && winnerCount >= 1 && winnerCount < playerCount) {
    return PlayKind.Competitive;
  }

  return PlayKind.Undecided;
}
