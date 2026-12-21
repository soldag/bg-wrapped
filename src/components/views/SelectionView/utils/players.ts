import type { Dataset, Player } from "@/data/model";
import { countBy, rankByValue } from "@/data/ranking";
import { getYear } from "@/utils/date";

const PLAYER_LIST_SIZE = 5;

export interface PlayerCandidate {
  player: Player;
  playCount: number;
  isOwner: boolean;
}

export interface PlayerSelection {
  candidates: PlayerCandidate[];
  preselectedId?: number;
}

/** The owner is always listed and preselected when they played in the year. */
export function getPlayerSelection(
  dataset: Dataset,
  year: number,
): PlayerSelection {
  const counts = countBy(
    dataset.plays
      .filter((play) => getYear(play.date) === year)
      .flatMap((play) => play.players.map((score) => score.playerId)),
  );

  const ranked = rankByValue(
    dataset,
    counts
      .entries()
      .map(([id, value]) => ({ item: dataset.players.get(id)!, value }))
      .filter(({ item }) => item && !item.isAnonymous),
    (player) => player.name,
  );

  const ownerId = dataset.owner?.id;
  const top = ranked.slice(0, PLAYER_LIST_SIZE);
  const ownerEntry = ranked.find(({ item }) => item.id === ownerId);
  if (ownerEntry && !top.includes(ownerEntry)) {
    top.push(ownerEntry);
  }

  const candidates = top.map(({ item, value }) => ({
    player: item,
    playCount: value,
    isOwner: item.id === ownerId,
  }));
  return {
    candidates,
    preselectedId: ownerEntry ? ownerEntry.item.id : candidates[0]?.player.id,
  };
}
