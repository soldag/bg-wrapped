/** Memoized per-subject views of the dataset, shared by all stats. */
import {
  type Dataset,
  type Game,
  type Play,
  getScore,
  hasPlayer,
  wasPreviouslyPlayed,
} from "@/data/model";
import { PlayKind } from "@/data/playKind";
import { type IsoDate, getYear, getYearEnd } from "@/utils/date";

const cache = new WeakMap<Dataset, Map<string, unknown>>();

function memoize<T>(dataset: Dataset, key: string, compute: () => T): T {
  let entries = cache.get(dataset);
  if (!entries) {
    entries = new Map();
    cache.set(dataset, entries);
  }

  if (!entries.has(key)) {
    entries.set(key, compute());
  }

  return entries.get(key) as T;
}

/** All plays of the subject, in chronological order. */
export function getSubjectPlays(dataset: Dataset, subjectId: number): Play[] {
  return memoize(dataset, `plays:${subjectId}`, () =>
    dataset.plays.filter((play) => hasPlayer(play, subjectId)),
  );
}

/** The subject's plays in the year. */
export function getYearPlays(
  dataset: Dataset,
  year: number,
  subjectId: number,
): Play[] {
  return memoize(dataset, `year:${year}:${subjectId}`, () =>
    getSubjectPlays(dataset, subjectId).filter(
      (play) => getYear(play.date) === year,
    ),
  );
}

/** Per game, the sorted dates the subject played it, including as an expansion. */
export function getPlayDates(
  dataset: Dataset,
  subjectId: number,
): Map<number, IsoDate[]> {
  return memoize(dataset, `playDates:${subjectId}`, () => {
    const gameDates = getSubjectPlays(dataset, subjectId).flatMap((play) =>
      [play.gameId, ...play.expansionIds].map((gameId) => ({
        gameId,
        date: play.date,
      })),
    );
    return new Map(
      Map.groupBy(gameDates, (entry) => entry.gameId)
        .entries()
        .map(([gameId, entries]) => [
          gameId,
          entries.map((entry) => entry.date),
        ]),
    );
  });
}

/** The first date the subject played the game, including as an expansion. */
export function getFirstPlayDate(
  dataset: Dataset,
  subjectId: number,
  gameId: number,
): IsoDate | undefined {
  return getPlayDates(dataset, subjectId).get(gameId)?.[0];
}

/** Played by the subject up to the date: a play, including as an expansion, or `previouslyPlayedAmount`. */
export function hasPlayedBy(
  dataset: Dataset,
  subjectId: number,
  game: Game,
  until: IsoDate,
): boolean {
  if (wasPreviouslyPlayed(dataset, game, subjectId)) {
    return true;
  }

  const first = getFirstPlayDate(dataset, subjectId, game.id);
  return first !== undefined && first <= until;
}

/**
 * Games new to the subject in the year, each with the play that introduced them:
 * the subject's score is flagged `newPlayer`, and neither an earlier play
 * (including as an expansion) nor `previouslyPlayedAmount` contradicts it.
 * Without flags in the export, no game is new.
 */
export function getNewGames(
  dataset: Dataset,
  year: number,
  subjectId: number,
): Map<number, Play> {
  return memoize(dataset, `newGames:${year}:${subjectId}`, () => {
    const played = new Set<number>();
    const games = new Map<number, Play>();
    for (const play of getSubjectPlays(dataset, subjectId)) {
      const playYear = getYear(play.date);
      if (playYear > year) {
        break;
      }

      if (
        playYear === year &&
        getScore(play, subjectId)!.isNewPlayer &&
        !played.has(play.gameId) &&
        !wasPreviouslyPlayed(
          dataset,
          dataset.games.get(play.gameId)!,
          subjectId,
        )
      ) {
        games.set(play.gameId, play);
      }

      played.add(play.gameId);
      for (const expansionId of play.expansionIds) {
        played.add(expansionId);
      }
    }

    return games;
  });
}

export enum Outcome {
  Win = "win",
  Loss = "loss",
}

/** A play with the subject's result. */
export interface DecidedPlay {
  play: Play;
  outcome: Outcome;
}

/** The subject's win or loss in the play; null when undecided or not in it. */
export function getOutcome(play: Play, subjectId: number): Outcome | null {
  if (play.kind === PlayKind.Undecided) {
    return null;
  }

  const score = getScore(play, subjectId);
  if (!score) {
    return null;
  }

  return score.isWinner ? Outcome.Win : Outcome.Loss;
}

/** End of the reviewed period: Dec 31, or the export date for a partial year. */
export function getPeriodEnd(dataset: Dataset, year: number): IsoDate {
  const exportDate = dataset.exportDate;
  return exportDate && getYear(exportDate) === year
    ? exportDate
    : getYearEnd(year);
}

/** Whether the export was made before the year was over. */
export function isPartialYear(dataset: Dataset, year: number): boolean {
  return getPeriodEnd(dataset, year) !== getYearEnd(year);
}

/** The same day one year before the period's end, to compare equal periods; Feb 29 maps to Feb 28. */
export function getPreviousPeriodEnd(dataset: Dataset, year: number): IsoDate {
  const monthAndDay = getPeriodEnd(dataset, year).slice(4);
  return `${year - 1}${monthAndDay === "-02-29" ? "-02-28" : monthAndDay}`;
}

/** The other named players in the play; anonymous players are left out. */
export function getCoPlayerIds(
  dataset: Dataset,
  play: Play,
  subjectId: number,
): number[] {
  return play.players
    .map((player) => player.playerId)
    .filter((id) => id !== subjectId && !dataset.players.get(id)?.isAnonymous);
}

/** Durations only count when at least this share of the year's plays has one. */
export const MIN_TIMED_SHARE = 0.75;

/** Whether enough of the year's plays have a duration to count time. */
export function tracksDuration(
  dataset: Dataset,
  year: number,
  subjectId: number,
): boolean {
  const plays = getYearPlays(dataset, year, subjectId);
  if (plays.length === 0) {
    return false;
  }

  const timed = plays.filter((play) => play.durationMin > 0).length;
  return timed / plays.length >= MIN_TIMED_SHARE;
}

/** Without plays before the year, everyone in it would count as new. */
export function hasEarlierPlays(
  dataset: Dataset,
  year: number,
  subjectId: number,
): boolean {
  const [first] = getSubjectPlays(dataset, subjectId);
  return first !== undefined && getYear(first.date) < year;
}

/** Per non-anonymous co-player, the subject's plays with them in chronological order. */
export function getSharedPlays(
  dataset: Dataset,
  subjectId: number,
): Map<number, Play[]> {
  return memoize(dataset, `shared:${subjectId}`, () => {
    const playerPlays = getSubjectPlays(dataset, subjectId).flatMap((play) =>
      getCoPlayerIds(dataset, play, subjectId).map((playerId) => ({
        playerId,
        play,
      })),
    );
    return new Map(
      Map.groupBy(playerPlays, (entry) => entry.playerId)
        .entries()
        .map(([playerId, entries]) => [
          playerId,
          entries.map((entry) => entry.play),
        ]),
    );
  });
}
