import type { Dataset } from "@/data/model";
import { PlayKind } from "@/data/playKind";
import { compareGames } from "@/data/ranking";
import {
  type DecidedPlay,
  Outcome,
  getOutcome,
  getYearPlays,
} from "@/stats/context";
import type { StatFn } from "@/stats/types";

export const MIN_STANDOUT_PLAYS = 5;

export interface GameTally {
  gameId: number;
  wins: number;
  plays: number;
}

export interface WinTally {
  wins: number;
  losses: number;
  rate: number;
  /** Best competitive rate above 50%, worst co-op rate below 50%. */
  standout?: GameTally;
}

export interface WinRates {
  competitive?: WinTally;
  coop?: WinTally;
  overall: Omit<WinTally, "standout">;
}

function findStandout(
  dataset: Dataset,
  decided: DecidedPlay[],
  isBest: boolean,
): GameTally | undefined {
  const sign = isBest ? 1 : -1;
  const [standout] = Map.groupBy(decided, ({ play }) => play.gameId)
    .entries()
    .map(([gameId, gamePlays]): GameTally => ({
      gameId,
      wins: gamePlays.filter(({ outcome }) => outcome === Outcome.Win).length,
      plays: gamePlays.length,
    }))
    .filter(
      (tally) =>
        tally.plays >= MIN_STANDOUT_PLAYS &&
        sign * (tally.wins / tally.plays - 0.5) > 0,
    )
    .toArray()
    .toSorted(
      (a, b) =>
        sign * (b.wins / b.plays - a.wins / a.plays) ||
        b.plays - a.plays ||
        compareGames(dataset, a.gameId, b.gameId),
    );
  return standout;
}

function toTally(
  dataset: Dataset,
  decided: DecidedPlay[],
  isBest: boolean,
): WinTally | undefined {
  if (decided.length === 0) {
    return undefined;
  }

  const wins = decided.filter(({ outcome }) => outcome === Outcome.Win).length;
  return {
    wins,
    losses: decided.length - wins,
    rate: wins / decided.length,
    standout: findStandout(dataset, decided, isBest),
  };
}

/** Win rates in competitive and co-op plays, each with a standout game. */
export const computeWinRates: StatFn<WinRates> = (dataset, year, subjectId) => {
  const plays = getYearPlays(dataset, year, subjectId);
  const getDecidedPlays = (kind: PlayKind) =>
    plays
      .filter((play) => play.kind === kind)
      .map((play) => ({ play, outcome: getOutcome(play, subjectId) }))
      .filter((entry): entry is DecidedPlay => entry.outcome !== null);
  const competitive = toTally(
    dataset,
    getDecidedPlays(PlayKind.Competitive),
    true,
  );
  const coop = toTally(dataset, getDecidedPlays(PlayKind.Coop), false);
  if (!competitive && !coop) {
    return null;
  }

  const wins = (competitive?.wins ?? 0) + (coop?.wins ?? 0);
  const losses = (competitive?.losses ?? 0) + (coop?.losses ?? 0);
  return {
    competitive,
    coop,
    overall: { wins, losses, rate: wins / (wins + losses) },
  };
};
