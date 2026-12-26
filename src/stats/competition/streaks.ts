import type { Play } from "@/data/model";
import { PlayKind } from "@/data/playKind";
import {
  type DecidedPlay,
  Outcome,
  getOutcome,
  getYearPlays,
} from "@/stats/context";
import type { StatFn } from "@/stats/types";
import type { IsoDate } from "@/utils/date";

export interface Streak {
  length: number;
  start: IsoDate;
  end: IsoDate;
  gameIds: number[];
}

export interface StreakEnd {
  gameId: number;
  /** Whether the user lost together with others; false for solo plays. */
  isCoop: boolean;
  playerIds: number[];
}

export interface WinStreak extends Streak {
  endedBy?: StreakEnd;
}

export interface Streaks {
  win?: WinStreak;
  /** Length of the longest losing streak that ended with a win in the year. */
  endedLosses?: number;
}

interface RunStep {
  play: Play;
  extendsRun: boolean;
}

interface LongestRun {
  run?: Streak;
  /** The play right after the run, which ended it. */
  next?: Play;
}

function findLongestRun(sequence: RunStep[]): LongestRun {
  let best: Streak | undefined;
  let bestEnd = -1;
  let current: Streak | undefined;
  for (const [index, { play, extendsRun }] of sequence.entries()) {
    if (!extendsRun) {
      current = undefined;
      continue;
    }

    current = current
      ? {
          ...current,
          length: current.length + 1,
          end: play.date,
          gameIds: [...current.gameIds, play.gameId],
        }
      : {
          length: 1,
          start: play.date,
          end: play.date,
          gameIds: [play.gameId],
        };
    if (!best || current.length > best.length) {
      best = current;
      bestEnd = index;
    }
  }

  return { run: best, next: best && sequence[bestEnd + 1]?.play };
}

/** All players won: mostly co-op games without the co-op flag, sometimes a tie. */
function didAllPlayersWin(play: Play): boolean {
  return (
    play.players.length >= 2 && play.players.every((player) => player.isWinner)
  );
}

/** Undecided plays don't break a streak; plays all players won extend it. */
export const computeStreaks: StatFn<Streaks> = (dataset, year, subjectId) => {
  const plays = getYearPlays(dataset, year, subjectId);
  const all = plays
    .map((play) => ({
      play,
      outcome:
        play.kind === PlayKind.Undecided && didAllPlayersWin(play)
          ? Outcome.Win
          : getOutcome(play, subjectId),
    }))
    .filter((entry): entry is DecidedPlay => entry.outcome !== null);

  const { run: winRun, next: breaker } = findLongestRun(
    all.map(({ play, outcome }) => ({
      play,
      extendsRun: outcome === Outcome.Win,
    })),
  );
  const win: WinStreak | undefined = winRun && {
    ...winRun,
    ...(breaker && {
      endedBy: {
        gameId: breaker.gameId,
        isCoop: breaker.kind === PlayKind.Coop && breaker.players.length > 1,
        playerIds: breaker.players
          .filter(
            (score) =>
              score.isWinner &&
              score.playerId !== subjectId &&
              !dataset.players.get(score.playerId)?.isAnonymous,
          )
          .map((score) => score.playerId),
      },
    }),
  };

  const lastWin = all.findLastIndex(({ outcome }) => outcome === Outcome.Win);
  const { run: lossRun } = findLongestRun(
    all.slice(0, lastWin + 1).map(({ play, outcome }) => ({
      play,
      extendsRun: outcome === Outcome.Loss,
    })),
  );

  return { win, endedLosses: lossRun?.length };
};
