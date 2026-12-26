import { getBoxTime, getScore } from "@/data/model";
import { PlayKind } from "@/data/playKind";
import { getMedian } from "@/data/ranking";
import {
  getNewGames,
  getSubjectPlays,
  getYearPlays,
  tracksDuration,
} from "@/stats/context";
import type { StatFn } from "@/stats/types";

const MIN_PLAYS = 10;
const MIN_DECIDED_SHARE = 0.5;
const EXPLORER_MIN_FIRST_PLAY_SHARE = 0.25;
// Between 3 and 4, so a whole-number median never sits on the threshold.
const DUELIST_MAX_MEDIAN_PLAYERS = 3.5;
const RIVAL_MIN_COMPETITIVE_SHARE = 0.5;
const SNACKER_MAX_MEDIAN_MINUTES = 45;

export enum PersonalityAxis {
  ExplorerLoyalist = "EL",
  DuelistParty = "DP",
  RivalTeam = "RT",
  SnackerFeaster = "SF",
}

/**
 * Slider scales: the threshold sits in the middle, each side scaled linearly.
 * Values beyond `max` are shown at the end, labeled "+".
 */
interface AxisScale {
  min: number;
  max: number;
  threshold: number;
  isOpenEnded: boolean;
}

export const AXIS_SCALES: Record<PersonalityAxis, AxisScale> = {
  [PersonalityAxis.ExplorerLoyalist]: {
    min: 0,
    max: 0.5,
    threshold: EXPLORER_MIN_FIRST_PLAY_SHARE,
    isOpenEnded: true,
  },
  [PersonalityAxis.DuelistParty]: {
    min: 1,
    max: 6,
    threshold: DUELIST_MAX_MEDIAN_PLAYERS,
    isOpenEnded: true,
  },
  [PersonalityAxis.RivalTeam]: {
    min: 0,
    max: 1,
    threshold: RIVAL_MIN_COMPETITIVE_SHARE,
    isOpenEnded: false,
  },
  [PersonalityAxis.SnackerFeaster]: {
    min: 0,
    max: 90,
    threshold: SNACKER_MAX_MEDIAN_MINUTES,
    isOpenEnded: true,
  },
};

export interface AxisResult {
  axis: PersonalityAxis;
  value: number;
  threshold: number;
  isFirstPole: boolean;
  position: number;
  isBeyondScale: boolean;
}

export interface Personality {
  /** The axis furthest past its threshold; its pole gives the title. */
  dominantAxis: PersonalityAxis;
  axes: AxisResult[];
}

/** How far past the threshold the position lies, as a share of the room on that side (0–1). */
function getExtremity(axis: AxisResult): number {
  return Math.abs(axis.position - 0.5) * 2;
}

function toAxis(
  axis: PersonalityAxis,
  value: number,
  isFirstPole: boolean,
): AxisResult {
  const scale = AXIS_SCALES[axis];
  const raw =
    value <= scale.threshold
      ? ((value - scale.min) / (scale.threshold - scale.min)) * 0.5
      : 0.5 + ((value - scale.threshold) / (scale.max - scale.threshold)) * 0.5;
  return {
    axis,
    value,
    threshold: scale.threshold,
    isFirstPole,
    position: Math.min(1, Math.max(0, raw)),
    isBeyondScale: value > scale.max,
  };
}

/**
 * The gamer personality: up to four axes, and the most extreme one, which gives the title.
 * An axis without data is left out, as it would otherwise count as an extreme value.
 */
export const computePersonality: StatFn<Personality> = (
  dataset,
  year,
  subjectId,
) => {
  const plays = getYearPlays(dataset, year, subjectId);
  if (plays.length < MIN_PLAYS) {
    return null;
  }

  const marksNewGames = getSubjectPlays(dataset, subjectId).some(
    (play) => getScore(play, subjectId)!.isNewPlayer,
  );
  // Each new game has exactly one first play in the year.
  const firstPlayShare =
    getNewGames(dataset, year, subjectId).size / plays.length;

  const medianPlayers = getMedian(plays.map((play) => play.players.length))!;

  const competitive = plays.filter(
    (play) => play.kind === PlayKind.Competitive,
  ).length;
  const coop = plays.filter((play) => play.kind === PlayKind.Coop).length;
  const decided = competitive + coop;
  const competitiveShare = competitive / decided;

  // Without tracked durations, the box's advertised play time stands in.
  const durations = tracksDuration(dataset, year, subjectId)
    ? plays.map((play) => play.durationMin).filter((minutes) => minutes > 0)
    : plays
        .map((play) =>
          getBoxTime(dataset.games.get(play.gameId)!, play.players.length),
        )
        .filter((minutes): minutes is number => minutes !== undefined);
  const medianMinutes = getMedian(durations);

  const axes = [
    marksNewGames &&
      toAxis(
        PersonalityAxis.ExplorerLoyalist,
        firstPlayShare,
        firstPlayShare >= EXPLORER_MIN_FIRST_PLAY_SHARE,
      ),
    toAxis(
      PersonalityAxis.DuelistParty,
      medianPlayers,
      medianPlayers <= DUELIST_MAX_MEDIAN_PLAYERS,
    ),
    decided / plays.length >= MIN_DECIDED_SHARE &&
      toAxis(
        PersonalityAxis.RivalTeam,
        competitiveShare,
        competitiveShare >= RIVAL_MIN_COMPETITIVE_SHARE,
      ),
    medianMinutes !== undefined &&
      toAxis(
        PersonalityAxis.SnackerFeaster,
        medianMinutes,
        medianMinutes <= SNACKER_MAX_MEDIAN_MINUTES,
      ),
  ].filter((axis) => axis !== false);
  // reduce keeps the earlier axis on ties.
  const dominant = axes.reduce((best, axis) =>
    getExtremity(axis) > getExtremity(best) ? axis : best,
  );
  return { dominantAxis: dominant.axis, axes };
};
