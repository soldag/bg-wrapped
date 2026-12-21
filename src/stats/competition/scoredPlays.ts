import { type Dataset, type Play, getScore } from "@/data/model";
import { PlayKind } from "@/data/playKind";

export interface ScoredWin {
  play: Play;
  score: number;
}

/** Competitive wins with numeric scores in which someone else lost. */
export function getScoredWins(
  plays: readonly Play[],
  subjectId: number,
): ScoredWin[] {
  return plays.flatMap((play): ScoredWin[] => {
    if (play.kind !== PlayKind.Competitive || !play.hasOnlyNumericScores) {
      return [];
    }

    const subject = getScore(play, subjectId);
    const hasLoser = play.players.some((player) => !player.isWinner);
    return subject?.isWinner && subject.score !== null && hasLoser
      ? [{ play, score: subject.score }]
      : [];
  });
}

export interface PointPlay {
  play: Play;
  score: number;
}

/** Plays with a numeric score for the subject, except in games without points. */
export function getPointPlays(
  dataset: Dataset,
  plays: readonly Play[],
  subjectId: number,
): PointPlay[] {
  return plays.flatMap((play) => {
    const score = getScore(play, subjectId)?.score;
    if (score === null || score === undefined) {
      return [];
    }

    return dataset.games.get(play.gameId)!.hasNoPoints ? [] : [{ play, score }];
  });
}
