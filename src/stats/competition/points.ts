import { compareGames, sumBy } from "@/data/ranking";
import { getPointPlays } from "@/stats/competition/scoredPlays";
import { getYearPlays } from "@/stats/context";
import type { StatFn } from "@/stats/types";

export enum PointTier {
  Millionaire = "millionaire",
  Hunter = "hunter",
}

const POINT_TIERS = [
  { tier: PointTier.Millionaire, minPoints: 1_000_000 },
  { tier: PointTier.Hunter, minPoints: 100_000 },
];

interface PointSource {
  gameId: number;
  points: number;
}

export interface Points {
  rawTotal: number;
  mainSource: PointSource;
  plays: number;
  pointTier?: PointTier;
}

/** Points scored in the year, their main source and the tier reached. */
export const computePoints: StatFn<Points> = (dataset, year, subjectId) => {
  const plays = getPointPlays(
    dataset,
    getYearPlays(dataset, year, subjectId),
    subjectId,
  );
  if (plays.length === 0) {
    return null;
  }

  const rawTotal = plays.reduce((sum, { score }) => sum + score, 0);
  const byGame = sumBy(plays.map(({ play, score }) => [play.gameId, score]));
  const [mainGameId, mainPoints] = [...byGame].toSorted(
    ([gameA, a], [gameB, b]) => b - a || compareGames(dataset, gameA, gameB),
  )[0];

  return {
    rawTotal,
    mainSource: { gameId: mainGameId, points: mainPoints },
    plays: plays.length,
    pointTier: POINT_TIERS.find(({ minPoints }) => rawTotal >= minPoints)?.tier,
  };
};
