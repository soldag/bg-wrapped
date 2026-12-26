/** One descriptor per row of the wrapped-presentation spec, in story order. */
import type { ReactNode } from "react";

import * as ChapterIntro from "@/components/views/StoryView/cards/ChapterIntroCard";
import * as FinallyPlayed from "@/components/views/StoryView/cards/collection/FinallyPlayedCard";
import * as Freeloader from "@/components/views/StoryView/cards/collection/FreeloaderCard";
import * as InAndOut from "@/components/views/StoryView/cards/collection/InAndOutCard";
import * as MoneySpent from "@/components/views/StoryView/cards/collection/MoneySpentCard";
import * as Patience from "@/components/views/StoryView/cards/collection/PatienceCard";
import * as ShelfOfShame from "@/components/views/StoryView/cards/collection/ShelfOfShameCard";
import * as ShelfUtilization from "@/components/views/StoryView/cards/collection/ShelfUtilizationCard";
import * as SoreLoser from "@/components/views/StoryView/cards/collection/SoreLoserCard";
import * as TryBeforeYouBuy from "@/components/views/StoryView/cards/collection/TryBeforeYouBuyCard";
import * as PersonalBests from "@/components/views/StoryView/cards/competition/PersonalBestsCard";
import * as PhotoFinish from "@/components/views/StoryView/cards/competition/PhotoFinishCard";
import * as Points from "@/components/views/StoryView/cards/competition/PointsCard";
import * as Rivalry from "@/components/views/StoryView/cards/competition/RivalryCard";
import * as WinRates from "@/components/views/StoryView/cards/competition/WinRatesCard";
import * as WinStreak from "@/components/views/StoryView/cards/competition/WinStreakCard";
import * as CooledOff from "@/components/views/StoryView/cards/games/CooledOffCard";
import * as DistinctGames from "@/components/views/StoryView/cards/games/DistinctGamesCard";
import * as FavoriteGame from "@/components/views/StoryView/cards/games/FavoriteGameCard";
import * as GamingAge from "@/components/views/StoryView/cards/games/GamingAgeCard";
import * as Keepers from "@/components/views/StoryView/cards/games/KeepersCard";
import * as LateToTheParty from "@/components/views/StoryView/cards/games/LateToThePartyCard";
import * as Loyal from "@/components/views/StoryView/cards/games/LoyalCard";
import * as NewToYou from "@/components/views/StoryView/cards/games/NewToYouCard";
import * as Revival from "@/components/views/StoryView/cards/games/RevivalCard";
import * as TimeTraveler from "@/components/views/StoryView/cards/games/TimeTravelerCard";
import * as TopGamesByTime from "@/components/views/StoryView/cards/games/TopGamesByTimeCard";
import * as TopGames from "@/components/views/StoryView/cards/games/TopGamesCard";
import * as BusiestPeriod from "@/components/views/StoryView/cards/plays/BusiestPeriodCard";
import * as Hours from "@/components/views/StoryView/cards/plays/HoursCard";
import * as Locations from "@/components/views/StoryView/cards/plays/LocationsCard";
import * as LongestDay from "@/components/views/StoryView/cards/plays/LongestDayCard";
import * as Marathon from "@/components/views/StoryView/cards/plays/MarathonCard";
import * as Milestone from "@/components/views/StoryView/cards/plays/MilestoneCard";
import * as Online from "@/components/views/StoryView/cards/plays/OnlineCard";
import * as PlayStreak from "@/components/views/StoryView/cards/plays/PlayStreakCard";
import * as PlayerCounts from "@/components/views/StoryView/cards/plays/PlayerCountsCard";
import * as Plays from "@/components/views/StoryView/cards/plays/PlaysCard";
import * as Badges from "@/components/views/StoryView/cards/profile/BadgesCard";
import * as Personality from "@/components/views/StoryView/cards/profile/PersonalityCard";
import * as BusiestDay from "@/components/views/StoryView/cards/social/BusiestDayCard";
import * as CoPlayerCount from "@/components/views/StoryView/cards/social/CoPlayerCountCard";
import * as Comeback from "@/components/views/StoryView/cards/social/ComebackCard";
import * as DiscoveryPartner from "@/components/views/StoryView/cards/social/DiscoveryPartnerCard";
import * as MostSocialGame from "@/components/views/StoryView/cards/social/MostSocialGameCard";
import * as NewAcquaintance from "@/components/views/StoryView/cards/social/NewAcquaintanceCard";
import * as NewPeople from "@/components/views/StoryView/cards/social/NewPeopleCard";
import * as StandingDate from "@/components/views/StoryView/cards/social/StandingDateCard";
import * as TopCoPlayers from "@/components/views/StoryView/cards/social/TopCoPlayersCard";
import {
  INTRO_DURATION_MS,
  LONG_DURATION_MS,
  MEDIUM_DURATION_MS,
  SHORT_DURATION_MS,
} from "@/components/views/StoryView/utils/durations";
import { Period } from "@/components/views/StoryView/utils/enums";
import { getFlowCoverVariant } from "@/components/views/StoryView/utils/flowCovers";
import type { YearStats } from "@/stats/computeYearStats";
import { CHAPTER_ORDER, Chapter } from "@/types/chapters";
import { CoverVariant } from "@/types/cover";
import { toHours } from "@/utils/hours";

const MIN_PLAY_STREAK_DAYS = 3;
const MIN_WIN_STREAK = 5;
const MIN_TIEBREAKER_WINS = 2;
const MIN_LOCATIONS = 2;
const MIN_DECIDED_PLAYS = 10;
const MIN_RIVALS = 2;
const MIN_CO_PLAYERS = 2;
const MIN_RANKING_ROWS = 2;
const MIN_RECORDS = 3;
const MIN_TRIED_GAMES = 2;
const MIN_PRICED_GAMES = 3;
const MIN_SHELF_GAMES = 10;
const MIN_BORROWED_GAMES = 3;
const MIN_UNPLAYED_GAMES = 3;
const MIN_NEW_TIME_RANKING_GAMES = 2;

interface GameRef {
  gameId: number;
}

/** How many of the games are missing from the other list. */
function countNewGames(
  games: readonly GameRef[],
  others: readonly GameRef[] | null,
): number {
  const otherIds = new Set(others?.map((entry) => entry.gameId));
  return games.filter((entry) => !otherIds.has(entry.gameId)).length;
}

/** The games whose covers a card shows, all in the same variant. */
interface CardCovers {
  variant: CoverVariant;
  gameIds: number[];
}

function toCovers(
  variant: CoverVariant,
  games: readonly (GameRef | null | undefined)[] | null | undefined,
): CardCovers {
  return {
    variant,
    gameIds: (games ?? []).flatMap((game) => (game ? [game.gameId] : [])),
  };
}

export interface CardDescriptor {
  id: string;
  chapter: Chapter;
  durationMs: number;
  isOwnerOnly?: boolean;
  render: (stats: YearStats) => ReactNode | null;
  /** Every cover the card can show, so they load before the story starts. */
  getCovers?: (stats: YearStats) => CardCovers;
}

function isNonZero(value: number | undefined): boolean {
  return value !== undefined && value > 0;
}

const STORY_CARDS: CardDescriptor[] = [
  {
    id: "P1",
    chapter: Chapter.Plays,
    durationMs: SHORT_DURATION_MS,
    render: (stats) =>
      stats.totals &&
      isNonZero(stats.totals.plays) && <Plays.default totals={stats.totals} />,
  },
  {
    id: "P2",
    chapter: Chapter.Plays,
    durationMs: SHORT_DURATION_MS,
    render: (stats) =>
      stats.totals?.minutes !== undefined &&
      isNonZero(toHours(stats.totals.minutes)) && (
        <Hours.default minutes={stats.totals.minutes} />
      ),
  },
  {
    id: "P12",
    chapter: Chapter.Plays,
    durationMs: SHORT_DURATION_MS,
    render: (stats) =>
      stats.playMilestone && (
        <Milestone.default milestone={stats.playMilestone} />
      ),
    getCovers: (stats) => toCovers(CoverVariant.Image, [stats.playMilestone]),
  },
  {
    id: "P3",
    chapter: Chapter.Plays,
    durationMs: SHORT_DURATION_MS,
    render: (stats) =>
      stats.months && (
        <BusiestPeriod.default
          period={Period.Month}
          distribution={stats.months}
        />
      ),
  },
  {
    id: "P4",
    chapter: Chapter.Plays,
    durationMs: SHORT_DURATION_MS,
    render: (stats) =>
      stats.weekdays && (
        <BusiestPeriod.default
          period={Period.Weekday}
          distribution={stats.weekdays}
        />
      ),
  },
  {
    id: "P5",
    chapter: Chapter.Plays,
    durationMs: SHORT_DURATION_MS,
    render: (stats) =>
      stats.playStreak &&
      stats.playStreak.streak.days >= MIN_PLAY_STREAK_DAYS && (
        <PlayStreak.default streak={stats.playStreak} />
      ),
  },
  {
    id: "P6",
    chapter: Chapter.Plays,
    durationMs: SHORT_DURATION_MS,
    render: (stats) =>
      stats.longestDay && <LongestDay.default day={stats.longestDay} />,
  },
  {
    id: "P7",
    chapter: Chapter.Plays,
    durationMs: SHORT_DURATION_MS,
    render: (stats) =>
      stats.marathon && <Marathon.default marathon={stats.marathon} />,
    getCovers: (stats) => toCovers(CoverVariant.Image, [stats.marathon]),
  },
  {
    id: "P8",
    chapter: Chapter.Plays,
    durationMs: MEDIUM_DURATION_MS,
    render: (stats) =>
      stats.playerCounts && (
        <PlayerCounts.default
          counts={stats.playerCounts}
          hasDuelistBadge={stats.duelist !== null}
        />
      ),
  },
  {
    id: "P10",
    chapter: Chapter.Plays,
    durationMs: MEDIUM_DURATION_MS,
    render: (stats) =>
      stats.locations &&
      stats.locations.ranking.length >= MIN_LOCATIONS && (
        <Locations.default locations={stats.locations} />
      ),
  },
  {
    id: "P11",
    chapter: Chapter.Plays,
    durationMs: MEDIUM_DURATION_MS,
    render: (stats) =>
      stats.online && (
        <Online.default
          online={stats.online}
          hasDigitalNomadBadge={stats.digitalNomad !== null}
        />
      ),
  },
  {
    id: "G1",
    chapter: Chapter.Games,
    durationMs: SHORT_DURATION_MS,
    render: (stats) =>
      stats.totals &&
      isNonZero(stats.totals.distinctGames) && (
        <DistinctGames.default totals={stats.totals} />
      ),
  },
  {
    id: "G2",
    chapter: Chapter.Games,
    durationMs: SHORT_DURATION_MS,
    render: (stats) =>
      stats.totals &&
      isNonZero(stats.totals.newToMe) && (
        <NewToYou.default totals={stats.totals} />
      ),
  },
  {
    id: "G13",
    chapter: Chapter.Games,
    durationMs: SHORT_DURATION_MS,
    render: (stats) =>
      stats.keepers && <Keepers.default keepers={stats.keepers} />,
  },
  {
    id: "G3",
    chapter: Chapter.Games,
    durationMs: SHORT_DURATION_MS,
    render: (stats) =>
      stats.lateToTheParty && (
        <LateToTheParty.default late={stats.lateToTheParty} />
      ),
    getCovers: (stats) =>
      toCovers(CoverVariant.Image, [stats.lateToTheParty?.featured]),
  },
  {
    id: "G4",
    chapter: Chapter.Games,
    durationMs: MEDIUM_DURATION_MS,
    render: (stats) =>
      stats.topGames &&
      stats.topGames.length >= MIN_RANKING_ROWS && (
        <TopGames.default
          games={stats.topGames}
          totalPlays={stats.totals?.plays}
        />
      ),
    getCovers: (stats) => toCovers(CoverVariant.Thumb, stats.topGames),
  },
  {
    id: "G5",
    chapter: Chapter.Games,
    durationMs: MEDIUM_DURATION_MS,
    render: (stats) =>
      stats.topGamesByTime &&
      countNewGames(stats.topGamesByTime, stats.topGames) >=
        MIN_NEW_TIME_RANKING_GAMES && (
        <TopGamesByTime.default games={stats.topGamesByTime} />
      ),
    getCovers: (stats) => toCovers(CoverVariant.Thumb, stats.topGamesByTime),
  },
  {
    id: "G6",
    chapter: Chapter.Games,
    durationMs: SHORT_DURATION_MS,
    isOwnerOnly: true,
    render: (stats) =>
      stats.favoriteGame && (
        <FavoriteGame.default favorite={stats.favoriteGame} />
      ),
    getCovers: (stats) =>
      toCovers(CoverVariant.Image, [stats.favoriteGame?.favorite]),
  },
  {
    id: "G7",
    chapter: Chapter.Games,
    durationMs: SHORT_DURATION_MS,
    render: (stats) => stats.loyal && <Loyal.default loyal={stats.loyal} />,
    getCovers: (stats) => toCovers(CoverVariant.Image, [stats.loyal]),
  },
  {
    id: "G8",
    chapter: Chapter.Games,
    durationMs: MEDIUM_DURATION_MS,
    render: (stats) =>
      stats.revival && <Revival.default revival={stats.revival} />,
    getCovers: (stats) => toCovers(CoverVariant.Image, [stats.revival]),
  },
  {
    id: "G12",
    chapter: Chapter.Games,
    durationMs: SHORT_DURATION_MS,
    render: (stats) =>
      stats.cooledOff && <CooledOff.default cooledOff={stats.cooledOff} />,
    getCovers: (stats) => toCovers(CoverVariant.Image, [stats.cooledOff]),
  },
  {
    id: "G10",
    chapter: Chapter.Games,
    durationMs: SHORT_DURATION_MS,
    render: (stats) =>
      stats.gamingAge && <GamingAge.default age={stats.gamingAge} />,
  },
  {
    id: "G11",
    chapter: Chapter.Games,
    durationMs: SHORT_DURATION_MS,
    render: (stats) =>
      stats.timeTraveler && (
        <TimeTraveler.default timeTraveler={stats.timeTraveler} />
      ),
    getCovers: (stats) =>
      toCovers(CoverVariant.Image, [stats.timeTraveler?.oldest]),
  },
  {
    id: "S6",
    chapter: Chapter.Social,
    durationMs: SHORT_DURATION_MS,
    render: (stats) =>
      stats.coPlayers &&
      stats.coPlayers.distinct >= MIN_CO_PLAYERS && (
        <CoPlayerCount.default coPlayers={stats.coPlayers} />
      ),
  },
  {
    id: "S1",
    chapter: Chapter.Social,
    durationMs: MEDIUM_DURATION_MS,
    render: (stats) =>
      stats.coPlayers &&
      stats.coPlayers.ranking.length >= MIN_RANKING_ROWS && (
        <TopCoPlayers.default coPlayers={stats.coPlayers} />
      ),
  },
  {
    id: "S7",
    chapter: Chapter.Social,
    durationMs: MEDIUM_DURATION_MS,
    render: (stats) =>
      stats.standingDate && (
        <StandingDate.default standingDate={stats.standingDate} />
      ),
  },
  {
    id: "S2",
    chapter: Chapter.Social,
    durationMs: SHORT_DURATION_MS,
    render: (stats) =>
      stats.newPeople &&
      isNonZero(stats.newPeople.count) && (
        <NewPeople.default newPeople={stats.newPeople} />
      ),
  },
  {
    id: "S2a",
    chapter: Chapter.Social,
    durationMs: SHORT_DURATION_MS,
    render: (stats) =>
      stats.newAcquaintance && (
        <NewAcquaintance.default acquaintance={stats.newAcquaintance} />
      ),
  },
  {
    id: "S5a",
    chapter: Chapter.Social,
    durationMs: SHORT_DURATION_MS,
    render: (stats) =>
      stats.busiestDay && <BusiestDay.default day={stats.busiestDay} />,
  },
  {
    id: "S3",
    chapter: Chapter.Social,
    durationMs: MEDIUM_DURATION_MS,
    render: (stats) =>
      stats.comeback && <Comeback.default comeback={stats.comeback} />,
  },
  {
    id: "S5b",
    chapter: Chapter.Social,
    durationMs: SHORT_DURATION_MS,
    render: (stats) =>
      stats.mostSocialGame && (
        <MostSocialGame.default social={stats.mostSocialGame} />
      ),
    getCovers: (stats) => toCovers(CoverVariant.Image, [stats.mostSocialGame]),
  },
  {
    id: "S4",
    chapter: Chapter.Social,
    durationMs: SHORT_DURATION_MS,
    render: (stats) =>
      stats.discoveryPartner && (
        <DiscoveryPartner.default partner={stats.discoveryPartner} />
      ),
  },
  {
    id: "C1",
    chapter: Chapter.Competition,
    durationMs: MEDIUM_DURATION_MS,
    render: (stats) =>
      stats.winRates &&
      stats.winRates.overall.wins + stats.winRates.overall.losses >=
        MIN_DECIDED_PLAYS && <WinRates.default winRates={stats.winRates} />,
  },
  {
    id: "C3",
    chapter: Chapter.Competition,
    durationMs: MEDIUM_DURATION_MS,
    render: (stats) =>
      stats.rivalry &&
      stats.rivalry.beats.length + stats.rivalry.losesTo.length >=
        MIN_RIVALS && <Rivalry.default rivalry={stats.rivalry} />,
  },
  {
    id: "C4",
    chapter: Chapter.Competition,
    durationMs: SHORT_DURATION_MS,
    render: (stats) =>
      stats.streaks?.win &&
      stats.streaks.win.length >= MIN_WIN_STREAK && (
        <WinStreak.default
          streak={stats.streaks.win}
          endedLosses={stats.streaks.endedLosses}
        />
      ),
    getCovers: (stats) => ({
      variant: CoverVariant.Thumb,
      gameIds: stats.streaks?.win?.gameIds ?? [],
    }),
  },
  {
    id: "C8",
    chapter: Chapter.Competition,
    durationMs: MEDIUM_DURATION_MS,
    render: (stats) =>
      stats.photoFinish &&
      stats.photoFinish.tiebreakerWins >= MIN_TIEBREAKER_WINS && (
        <PhotoFinish.default photoFinish={stats.photoFinish} />
      ),
    getCovers: (stats) =>
      toCovers(CoverVariant.Thumb, stats.photoFinish?.latest),
  },
  {
    id: "C10",
    chapter: Chapter.Competition,
    durationMs: SHORT_DURATION_MS,
    render: (stats) =>
      stats.points &&
      isNonZero(stats.points.rawTotal) && (
        <Points.default points={stats.points} />
      ),
  },
  {
    id: "C12",
    chapter: Chapter.Competition,
    durationMs: MEDIUM_DURATION_MS,
    render: (stats) =>
      stats.personalBests &&
      stats.personalBests.recordCount >= MIN_RECORDS && (
        <PersonalBests.default personalBests={stats.personalBests} />
      ),
    getCovers: (stats) =>
      toCovers(CoverVariant.Thumb, stats.personalBests?.games),
  },
  {
    id: "K1",
    chapter: Chapter.Collection,
    durationMs: MEDIUM_DURATION_MS,
    isOwnerOnly: true,
    render: (stats) =>
      stats.inAndOut && (
        <InAndOut.default
          flow={stats.inAndOut}
          hasMarieKondoBadge={stats.marieKondo !== null}
          hasShoppingSpreeBadge={stats.shoppingSpree !== null}
          hasClingyBadge={stats.clingy !== null}
          hasPennyPincherBadge={stats.pennyPincher !== null}
        />
      ),
    getCovers: (stats) => ({
      variant: stats.inAndOut
        ? getFlowCoverVariant(stats.inAndOut)
        : CoverVariant.Thumb,
      gameIds: [
        ...(stats.inAndOut?.acquired.gameIds ?? []),
        ...(stats.inAndOut?.departed.gameIds ?? []),
      ],
    }),
  },
  {
    id: "K2",
    chapter: Chapter.Collection,
    durationMs: SHORT_DURATION_MS,
    isOwnerOnly: true,
    render: (stats) =>
      stats.patienceAward && (
        <Patience.default patience={stats.patienceAward} />
      ),
    getCovers: (stats) =>
      toCovers(CoverVariant.Image, [stats.patienceAward?.longest]),
  },
  {
    id: "K3",
    chapter: Chapter.Collection,
    durationMs: MEDIUM_DURATION_MS,
    isOwnerOnly: true,
    render: (stats) =>
      stats.tryBeforeYouBuy &&
      stats.tryBeforeYouBuy.count >= MIN_TRIED_GAMES &&
      stats.tryBeforeYouBuy.count < stats.tryBeforeYouBuy.acquisitions && (
        <TryBeforeYouBuy.default tryBefore={stats.tryBeforeYouBuy} />
      ),
    getCovers: (stats) =>
      toCovers(
        CoverVariant.Thumb,
        stats.tryBeforeYouBuy?.games.slice(0, TryBeforeYouBuy.LISTED_GAMES),
      ),
  },
  {
    id: "K4",
    chapter: Chapter.Collection,
    durationMs: SHORT_DURATION_MS,
    isOwnerOnly: true,
    render: (stats) =>
      stats.moneySpent &&
      stats.moneySpent.primaryCount >= MIN_PRICED_GAMES && (
        <MoneySpent.default money={stats.moneySpent} />
      ),
  },
  {
    id: "K10",
    chapter: Chapter.Collection,
    durationMs: SHORT_DURATION_MS,
    isOwnerOnly: true,
    render: (stats) =>
      stats.soreLoser && <SoreLoser.default soreLoser={stats.soreLoser} />,
    getCovers: (stats) =>
      toCovers(CoverVariant.Image, [stats.soreLoser?.featured]),
  },
  {
    id: "K5",
    chapter: Chapter.Collection,
    durationMs: SHORT_DURATION_MS,
    isOwnerOnly: true,
    render: (stats) =>
      stats.shelfUtilization &&
      stats.shelfUtilization.owned >= MIN_SHELF_GAMES &&
      isNonZero(stats.shelfUtilization.played) && (
        <ShelfUtilization.default shelf={stats.shelfUtilization} />
      ),
  },
  {
    id: "K5a",
    chapter: Chapter.Collection,
    durationMs: MEDIUM_DURATION_MS,
    isOwnerOnly: true,
    render: (stats) =>
      stats.freeloader &&
      stats.freeloader.gameCount >= MIN_BORROWED_GAMES && (
        <Freeloader.default freeloader={stats.freeloader} />
      ),
    getCovers: (stats) => toCovers(CoverVariant.Thumb, stats.freeloader?.games),
  },
  {
    id: "K6",
    chapter: Chapter.Collection,
    durationMs: MEDIUM_DURATION_MS,
    isOwnerOnly: true,
    render: (stats) =>
      stats.shelfOfShame &&
      stats.shelfOfShame.games.length >= MIN_UNPLAYED_GAMES && (
        <ShelfOfShame.default shame={stats.shelfOfShame} />
      ),
    getCovers: (stats) =>
      toCovers(
        CoverVariant.Thumb,
        stats.shelfOfShame?.games.slice(0, ShelfOfShame.MAX_ROWS),
      ),
  },
  {
    id: "K7",
    chapter: Chapter.Collection,
    durationMs: SHORT_DURATION_MS,
    isOwnerOnly: true,
    render: (stats) =>
      stats.finallyPlayed && (
        <FinallyPlayed.default finallyPlayed={stats.finallyPlayed} />
      ),
    getCovers: (stats) =>
      toCovers(CoverVariant.Image, [stats.finallyPlayed?.featured]),
  },
  {
    id: "R1",
    chapter: Chapter.Profile,
    durationMs: LONG_DURATION_MS,
    render: (stats) =>
      stats.personality && (
        <Personality.default personality={stats.personality} />
      ),
  },
  {
    id: "R1a",
    chapter: Chapter.Profile,
    durationMs: LONG_DURATION_MS,
    // Without a personality, the badges alone would not make a chapter.
    render: (stats) => stats.personality && <Badges.default />,
  },
];

export const SUMMARY_CARD_ID = "R2";
const INTRO_IDS: Record<Chapter, string> = {
  [Chapter.Plays]: "P0",
  [Chapter.Games]: "G0",
  [Chapter.Social]: "S0",
  [Chapter.Competition]: "C0",
  [Chapter.Collection]: "K0",
  [Chapter.Profile]: "R0",
};

export interface StoryCard {
  id: string;
  chapter: Chapter;
  durationMs: number;
  content: ReactNode;
  covers?: CardCovers;
  isIntro: boolean;
  isSummary: boolean;
}

/** The cards to show: each chapter's cards after its intro, then the summary. */
export function buildCardSequence(
  stats: YearStats,
  cards: readonly CardDescriptor[] = STORY_CARDS,
): StoryCard[] {
  const byChapter = new Map(
    CHAPTER_ORDER.map((chapter): [Chapter, StoryCard[]] => [
      chapter,
      cards
        .filter(
          (card) =>
            card.chapter === chapter && (!card.isOwnerOnly || stats.isOwner),
        )
        .flatMap((card): StoryCard[] => {
          const content = card.render(stats);
          return content === null || content === undefined || content === false
            ? []
            : [
                {
                  id: card.id,
                  chapter,
                  durationMs: card.durationMs,
                  content,
                  covers: card.getCovers?.(stats),
                  isIntro: false,
                  isSummary: false,
                },
              ];
        }),
    ]).filter(([, chapterCards]) => chapterCards.length > 0),
  );
  const chapters = [...byChapter.keys()];
  const sequence: StoryCard[] = [];
  for (const [chapter, chapterCards] of byChapter) {
    sequence.push({
      id: INTRO_IDS[chapter],
      chapter,
      durationMs: INTRO_DURATION_MS,
      content: <ChapterIntro.default chapter={chapter} chapters={chapters} />,
      isIntro: true,
      isSummary: false,
    });
    sequence.push(...chapterCards);
  }

  sequence.push({
    id: SUMMARY_CARD_ID,
    chapter: Chapter.Profile,
    durationMs: 0,
    content: null,
    isIntro: false,
    isSummary: true,
  });
  return sequence;
}
