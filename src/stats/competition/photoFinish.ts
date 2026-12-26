import { type Dataset, type Play, getScore } from "@/data/model";
import { PlayKind } from "@/data/playKind";
import { comparePlayers, countBy } from "@/data/ranking";
import { getScoredWins } from "@/stats/competition/scoredPlays";
import { getYearPlays } from "@/stats/context";
import type { StatFn } from "@/stats/types";
import type { IsoDate } from "@/utils/date";

const BADGE_MIN_WINS = 3;
const LISTED_WINS = 5;

export interface TiebreakerWin {
  gameId: number;
  date: IsoDate;
  score: number;
  playerIds: number[];
}

interface PlayerCount {
  playerId: number;
  count: number;
}

export interface PhotoFinish {
  tiebreakerWins: number;
  isAwarded: boolean;
  latest: TiebreakerWin[];
  tiebreakerLosses: number;
  lostMostTo?: PlayerCount;
}

const isNamed = (dataset: Dataset, playerId: number) =>
  !dataset.players.get(playerId)?.isAnonymous;

function findTiebreakerWinners(play: Play, subjectId: number): number[] | null {
  if (play.kind !== PlayKind.Competitive || !play.hasOnlyNumericScores) {
    return null;
  }

  const subject = getScore(play, subjectId);
  if (!subject || subject.isWinner || subject.score === null) {
    return null;
  }

  const tied = play.players.filter(
    (player) => player.isWinner && player.score === subject.score,
  );
  return tied.length > 0 ? tied.map((player) => player.playerId) : null;
}

/** Wins and losses with a tied score, decided by a tiebreaker. */
export const computePhotoFinish: StatFn<PhotoFinish> = (
  dataset,
  year,
  subjectId,
) => {
  const plays = getYearPlays(dataset, year, subjectId);
  const wins = getScoredWins(plays, subjectId).filter((win) =>
    win.play.players.some(
      (player) => !player.isWinner && player.score === win.score,
    ),
  );
  if (wins.length === 0) {
    return null;
  }

  // The winners of each tiebreaker loss.
  const tiebreakerLosses = plays
    .map((play) => findTiebreakerWinners(play, subjectId))
    .filter((winners) => winners !== null);
  const lostTo = countBy(
    tiebreakerLosses.flat().filter((playerId) => isNamed(dataset, playerId)),
  );
  const [top] = lostTo
    .entries()
    .filter(([, count]) => count >= 2)
    .toArray()
    .toSorted(
      ([a, countA], [b, countB]) =>
        countB - countA || comparePlayers(dataset, a, b),
    );

  return {
    tiebreakerWins: wins.length,
    isAwarded: wins.length >= BADGE_MIN_WINS,
    latest: wins
      .slice(-LISTED_WINS)
      .reverse()
      .map(({ play, score }) => ({
        gameId: play.gameId,
        date: play.date,
        score,
        playerIds: play.players
          .filter(
            (player) =>
              !player.isWinner &&
              player.score === score &&
              isNamed(dataset, player.playerId),
          )
          .map((player) => player.playerId),
      })),
    tiebreakerLosses: tiebreakerLosses.length,
    ...(top && { lostMostTo: { playerId: top[0], count: top[1] } }),
  };
};
