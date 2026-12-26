import { type Dataset, type Play, getScore } from "@/data/model";
import { PlayKind } from "@/data/playKind";
import { comparePlayers } from "@/data/ranking";
import { getCoPlayerIds, getYearPlays } from "@/stats/context";
import type { StatFn } from "@/stats/types";

const MIN_DECISIVE_PLAYS = 10;
const LIST_SIZE = 2;

export interface RivalryRecord {
  playerId: number;
  wins: number;
  losses: number;
  winRate: number;
}

export interface RivalryLists {
  /** Best win rate first: the head is the favorite victim. */
  beats: RivalryRecord[];
  /** Worst win rate first: the head is the nemesis. */
  losesTo: RivalryRecord[];
}

export interface Rivalry extends RivalryLists {
  previousYear?: PreviousYear;
}

export enum PreviousYearKind {
  LostGround = "lostGround",
  GainedGround = "gainedGround",
  SameNemesis = "sameNemesis",
}

export interface PreviousYear {
  kind: PreviousYearKind;
  year: number;
  playerId: number;
  wins: number;
  losses: number;
}

/** The subject's result when exactly one of the two players won, else null. */
function didSubjectWin(
  play: Play,
  subjectId: number,
  opponentId: number,
): boolean | null {
  if (play.kind !== PlayKind.Competitive) {
    return null;
  }

  const subject = getScore(play, subjectId);
  const opponent = getScore(play, opponentId);
  if (!subject || !opponent || subject.isWinner === opponent.isWinner) {
    return null;
  }

  return subject.isWinner;
}

function getYearRecords(
  dataset: Dataset,
  year: number,
  subjectId: number,
): RivalryRecord[] {
  const results = getYearPlays(dataset, year, subjectId).flatMap((play) =>
    getCoPlayerIds(dataset, play, subjectId).flatMap((opponentId) => {
      const didWin = didSubjectWin(play, subjectId, opponentId);
      return didWin === null ? [] : [{ opponentId, didWin }];
    }),
  );
  return Map.groupBy(results, (result) => result.opponentId)
    .entries()
    .map(([playerId, opponentResults]): RivalryRecord => {
      const wins = opponentResults.filter((result) => result.didWin).length;
      const losses = opponentResults.length - wins;
      return { playerId, wins, losses, winRate: wins / (wins + losses) };
    })
    .filter((record) => record.wins + record.losses >= MIN_DECISIVE_PLAYS)
    .toArray()
    .toSorted(
      (a, b) =>
        b.wins + b.losses - (a.wins + a.losses) ||
        comparePlayers(dataset, a.playerId, b.playerId),
    );
}

function toLists(dataset: Dataset, records: RivalryRecord[]): RivalryLists {
  const sortByWinRate = (direction: 1 | -1) =>
    records.toSorted(
      (a, b) =>
        direction * (a.winRate - b.winRate) ||
        comparePlayers(dataset, a.playerId, b.playerId),
    );
  return {
    beats: sortByWinRate(-1)
      .filter((record) => record.winRate > 0.5)
      .slice(0, LIST_SIZE),
    losesTo: sortByWinRate(1)
      .filter((record) => record.winRate < 0.5)
      .slice(0, LIST_SIZE),
  };
}

/** In order: the nemesis or favorite victim turned around, another listed player did, or the nemesis stayed. */
function findPreviousYear(
  dataset: Dataset,
  year: number,
  { beats, losesTo }: RivalryLists,
  previous: RivalryRecord[],
): PreviousYear | undefined {
  const before = new Map(previous.map((record) => [record.playerId, record]));
  for (const record of [
    losesTo[0],
    beats[0],
    ...losesTo.slice(1),
    ...beats.slice(1),
  ]) {
    const old = record && before.get(record.playerId);
    if (!record || !old) {
      continue;
    }

    const { playerId, wins, losses } = old;
    if (record.winRate < 0.5 && old.winRate > 0.5) {
      return {
        kind: PreviousYearKind.LostGround,
        year,
        playerId,
        wins,
        losses,
      };
    }

    if (record.winRate > 0.5 && old.winRate < 0.5) {
      return {
        kind: PreviousYearKind.GainedGround,
        year,
        playerId,
        wins,
        losses,
      };
    }
  }

  const [previousNemesis] = toLists(dataset, previous).losesTo;
  if (!losesTo[0] || previousNemesis?.playerId !== losesTo[0].playerId) {
    return undefined;
  }

  const { playerId, wins, losses } = previousNemesis;
  return { kind: PreviousYearKind.SameNemesis, year, playerId, wins, losses };
}

/** Head-to-head records against each co-player, compared with last year. */
export const computeRivalry: StatFn<Rivalry> = (dataset, year, subjectId) => {
  const records = getYearRecords(dataset, year, subjectId);
  if (records.length === 0) {
    return null;
  }

  const lists = toLists(dataset, records);
  return {
    ...lists,
    previousYear: findPreviousYear(
      dataset,
      year - 1,
      lists,
      getYearRecords(dataset, year - 1, subjectId),
    ),
  };
};
