import { isOwner } from "@/data/model";
import { PlayKind } from "@/data/playKind";
import { compareGames } from "@/data/ranking";
import { getDeparturesIn } from "@/stats/collection/common";
import { Outcome, getOutcome, getSubjectPlays } from "@/stats/context";
import type { StatFn } from "@/stats/types";
import type { IsoDate } from "@/utils/date";

const MIN_DECIDED_PLAYS = 2;
const MAX_WIN_RATE = 0.25;
const MIN_FINAL_LOSSES = 2;

export interface SoreLoserGame {
  gameId: number;
  wins: number;
  losses: number;
  winRate: number;
  finalLosses: number;
  departed: IsoDate;
}

export interface SoreLoser {
  featured: SoreLoserGame;
}

/** Owner only: a game that left the collection after the subject mostly lost it. */
export const computeSoreLoser: StatFn<SoreLoser> = (
  dataset,
  year,
  subjectId,
) => {
  if (!isOwner(dataset, subjectId)) {
    return null;
  }

  const plays = getSubjectPlays(dataset, subjectId);
  const games = getDeparturesIn(dataset, year)
    .filter(({ game }) => !game.isCooperative)
    .flatMap(({ game, date }): SoreLoserGame[] => {
      const outcomes = plays
        .filter(
          (play) =>
            play.date < date &&
            play.gameId === game.id &&
            play.kind === PlayKind.Competitive,
        )
        .map((play) => getOutcome(play, subjectId))
        .filter((outcome) => outcome !== null);
      const wins = outcomes.filter((outcome) => outcome === Outcome.Win).length;
      const losses = outcomes.length - wins;
      // The losses since the last win, which may be all of them.
      const finalLosses =
        outcomes.length -
        1 -
        outcomes.findLastIndex((outcome) => outcome === Outcome.Win);
      return outcomes.length >= MIN_DECIDED_PLAYS &&
        wins / outcomes.length <= MAX_WIN_RATE &&
        finalLosses >= MIN_FINAL_LOSSES
        ? [
            {
              gameId: game.id,
              wins,
              losses,
              winRate: wins / outcomes.length,
              finalLosses,
              departed: date,
            },
          ]
        : [];
    });
  if (games.length === 0) {
    return null;
  }

  const [featured] = games.toSorted(
    (a, b) =>
      a.winRate - b.winRate ||
      b.losses - a.losses ||
      compareGames(dataset, a.gameId, b.gameId),
  );
  return { featured };
};
