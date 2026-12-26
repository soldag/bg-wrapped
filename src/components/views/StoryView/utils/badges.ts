import { PointTier } from "@/stats/competition/points";
import type { YearStats } from "@/stats/computeYearStats";
import { BadgeId } from "@/types/badges";
import { CHAPTER_ORDER, Chapter } from "@/types/chapters";

export const BADGE_CHAPTER: Record<BadgeId, Chapter> = {
  [BadgeId.Duelist]: Chapter.Plays,
  [BadgeId.DigitalNomad]: Chapter.Plays,
  [BadgeId.Comeback]: Chapter.Social,
  [BadgeId.DiscoveryDuo]: Chapter.Social,
  [BadgeId.Freeloader]: Chapter.Collection,
  [BadgeId.PointHunter]: Chapter.Competition,
  [BadgeId.PointMillionaire]: Chapter.Competition,
  [BadgeId.PhotoFinish]: Chapter.Competition,
  [BadgeId.MarieKondo]: Chapter.Collection,
  [BadgeId.ShoppingSpree]: Chapter.Collection,
  [BadgeId.Clingy]: Chapter.Collection,
  [BadgeId.PennyPincher]: Chapter.Collection,
  [BadgeId.PatienceAward]: Chapter.Collection,
  [BadgeId.FinallyPlayed]: Chapter.Collection,
  [BadgeId.SoreLoser]: Chapter.Collection,
  [BadgeId.LateToTheParty]: Chapter.Games,
};

export const BADGE_ORDER: readonly BadgeId[] = CHAPTER_ORDER.flatMap(
  (chapter) =>
    Object.values(BadgeId).filter((badge) => BADGE_CHAPTER[badge] === chapter),
);

/** Co-player reviews can't earn Collection badges: the collection is the owner's. */
export function getAvailableBadges(isOwner: boolean): BadgeId[] {
  return BADGE_ORDER.filter(
    (badge) => isOwner || BADGE_CHAPTER[badge] !== Chapter.Collection,
  );
}

/** The badges the year's stats earned. */
export function getAwardedBadges(stats: YearStats): Set<BadgeId> {
  const awarded: [BadgeId, boolean][] = [
    [BadgeId.Comeback, stats.comeback !== null],
    [BadgeId.DiscoveryDuo, stats.discoveryPartner !== null],
    [BadgeId.LateToTheParty, stats.lateToTheParty !== null],
    [BadgeId.FinallyPlayed, stats.finallyPlayed !== null],
    [BadgeId.SoreLoser, stats.soreLoser !== null],
    [BadgeId.MarieKondo, stats.marieKondo !== null],
    [BadgeId.ShoppingSpree, stats.shoppingSpree !== null],
    [BadgeId.Clingy, stats.clingy !== null],
    [BadgeId.PennyPincher, stats.pennyPincher !== null],
    [
      BadgeId.PointMillionaire,
      stats.points?.pointTier === PointTier.Millionaire,
    ],
    // Every point tier includes the ones below it.
    [BadgeId.PointHunter, stats.points?.pointTier !== undefined],
    [BadgeId.PhotoFinish, stats.photoFinish?.isAwarded === true],
    [BadgeId.PatienceAward, stats.patienceAward !== null],
    [BadgeId.Freeloader, stats.freeloader?.isAwarded === true],
    [BadgeId.Duelist, stats.duelist !== null],
    [BadgeId.DigitalNomad, stats.digitalNomad !== null],
  ];
  return new Set(
    awarded.filter(([, isAwarded]) => isAwarded).map(([badge]) => badge),
  );
}
