import type { Dataset } from "@/data/model";
import {
  computePatienceAward,
  computeTryBeforeYouBuy,
} from "@/stats/collection/buyingHabits";
import { computeFinallyPlayed } from "@/stats/collection/finallyPlayed";
import { computeInAndOut } from "@/stats/collection/inAndOut";
import { computeMoneySpent } from "@/stats/collection/moneySpent";
import { computeShelfOfShame } from "@/stats/collection/shelfOfShame";
import { computeShelfUtilization } from "@/stats/collection/shelfUtilization";
import { computeSoreLoser } from "@/stats/collection/soreLoser";
import { computePersonalBests } from "@/stats/competition/personalBests";
import { computePhotoFinish } from "@/stats/competition/photoFinish";
import { computePoints } from "@/stats/competition/points";
import { computeStreaks } from "@/stats/competition/streaks";
import { computeWinRates } from "@/stats/competition/winRates";
import { computeCooledOff } from "@/stats/play/cooledOff";
import { computeMonths, computeWeekdays } from "@/stats/play/distribution";
import { computeFavoriteGame } from "@/stats/play/favoriteGame";
import { computeKeepers } from "@/stats/play/keepers";
import { computeLocations } from "@/stats/play/locations";
import { computeLongestDay } from "@/stats/play/longestDay";
import { computeOnline } from "@/stats/play/online";
import { computePlayMilestone } from "@/stats/play/playMilestone";
import { computePlayStreak } from "@/stats/play/playStreak";
import { computePlayerCounts } from "@/stats/play/playerCounts";
import { computeTopGames } from "@/stats/play/topGames";
import { computeTopGamesByTime } from "@/stats/play/topGamesByTime";
import { computeTotals } from "@/stats/play/totals";
import { computeClingy } from "@/stats/profile/clingy";
import { computeDigitalNomad } from "@/stats/profile/digitalNomad";
import { computeDuelist } from "@/stats/profile/duelist";
import { computeGamingAge } from "@/stats/profile/gamingAge";
import { computeLateToTheParty } from "@/stats/profile/lateToTheParty";
import { computeLoyal } from "@/stats/profile/loyal";
import { computeMarathon } from "@/stats/profile/marathon";
import { computeMarieKondo } from "@/stats/profile/marieKondo";
import { computePennyPincher } from "@/stats/profile/pennyPincher";
import { computePersonality } from "@/stats/profile/personality";
import { computeRevival } from "@/stats/profile/revival";
import { computeShoppingSpree } from "@/stats/profile/shoppingSpree";
import { computeTimeTraveler } from "@/stats/profile/timeTraveler";
import { computeBusiestDay } from "@/stats/social/busiestDay";
import { computeCoPlayers } from "@/stats/social/coPlayers";
import { computeComeback } from "@/stats/social/comeback";
import { computeDiscoveryPartner } from "@/stats/social/discoveryPartner";
import { computeFreeloader } from "@/stats/social/freeloader";
import { computeMostSocialGame } from "@/stats/social/mostSocialGame";
import { computeNewAcquaintance } from "@/stats/social/newAcquaintance";
import { computeNewPeople } from "@/stats/social/newPeople";
import { computeRivalry } from "@/stats/social/rivalry";
import { computeStandingDate } from "@/stats/social/standingDate";
import type { StatFn } from "@/stats/types";
import { yieldToBrowser } from "@/utils/loadingOverlay";

const STATS = {
  totals: computeTotals,
  topGames: computeTopGames,
  topGamesByTime: computeTopGamesByTime,
  playMilestone: computePlayMilestone,
  cooledOff: computeCooledOff,
  keepers: computeKeepers,
  favoriteGame: computeFavoriteGame,
  longestDay: computeLongestDay,
  weekdays: computeWeekdays,
  months: computeMonths,
  playStreak: computePlayStreak,
  locations: computeLocations,
  online: computeOnline,
  playerCounts: computePlayerCounts,
  coPlayers: computeCoPlayers,
  standingDate: computeStandingDate,
  newPeople: computeNewPeople,
  newAcquaintance: computeNewAcquaintance,
  comeback: computeComeback,
  discoveryPartner: computeDiscoveryPartner,
  busiestDay: computeBusiestDay,
  mostSocialGame: computeMostSocialGame,
  freeloader: computeFreeloader,
  rivalry: computeRivalry,
  winRates: computeWinRates,
  streaks: computeStreaks,
  photoFinish: computePhotoFinish,
  points: computePoints,
  personalBests: computePersonalBests,
  inAndOut: computeInAndOut,
  moneySpent: computeMoneySpent,
  patienceAward: computePatienceAward,
  tryBeforeYouBuy: computeTryBeforeYouBuy,
  soreLoser: computeSoreLoser,
  shelfUtilization: computeShelfUtilization,
  shelfOfShame: computeShelfOfShame,
  finallyPlayed: computeFinallyPlayed,
  gamingAge: computeGamingAge,
  timeTraveler: computeTimeTraveler,
  revival: computeRevival,
  loyal: computeLoyal,
  lateToTheParty: computeLateToTheParty,
  marathon: computeMarathon,
  duelist: computeDuelist,
  digitalNomad: computeDigitalNomad,
  marieKondo: computeMarieKondo,
  shoppingSpree: computeShoppingSpree,
  clingy: computeClingy,
  pennyPincher: computePennyPincher,
  personality: computePersonality,
} satisfies Record<string, StatFn<unknown>>;

type Stats = typeof STATS;

export type YearStats = {
  [K in keyof Stats]: ReturnType<Stats[K]>;
} & {
  year: number;
  subjectId: number;
  isOwner: boolean;
};

const YIELD_AFTER_MS = 16;

/** Runs each stat in turn; a throwing stat yields `null` and a console error. */
function* eachStat(
  stats: Record<string, StatFn<unknown>>,
  dataset: Dataset,
  year: number,
  subjectId: number,
): Generator<[string, unknown]> {
  for (const [name, stat] of Object.entries(stats)) {
    try {
      yield [name, stat(dataset, year, subjectId)];
    } catch (error) {
      console.error(`Computing the "${name}" stat failed:`, error);
      yield [name, null];
    }
  }
}

/** Runs every stat for the subject's year; a failing stat gives null. */
export function runStats(
  stats: Record<string, StatFn<unknown>>,
  dataset: Dataset,
  year: number,
  subjectId: number,
): Record<string, unknown> {
  return Object.fromEntries(eachStat(stats, dataset, year, subjectId));
}

const memo = new WeakMap<Dataset, Map<string, YearStats>>();

function store(
  dataset: Dataset,
  year: number,
  subjectId: number,
  results: Record<string, unknown>,
): YearStats {
  const stats = {
    ...results,
    year,
    subjectId,
    isOwner: dataset.owner?.id === subjectId,
  } as YearStats;
  const entries = memo.get(dataset) ?? new Map<string, YearStats>();
  entries.set(`${year}:${subjectId}`, stats);
  memo.set(dataset, entries);
  return stats;
}

/** Yields to the browser between stats so the loading view can animate. */
export async function computeYearStatsAsync(
  dataset: Dataset,
  year: number,
  subjectId: number,
): Promise<YearStats> {
  const cached = memo.get(dataset)?.get(`${year}:${subjectId}`);
  if (cached) {
    return cached;
  }

  const results: Record<string, unknown> = {};
  let sliceStart = performance.now();
  for (const [name, result] of eachStat(STATS, dataset, year, subjectId)) {
    results[name] = result;
    if (performance.now() - sliceStart > YIELD_AFTER_MS) {
      await yieldToBrowser();
      sliceStart = performance.now();
    }
  }

  return store(dataset, year, subjectId, results);
}
