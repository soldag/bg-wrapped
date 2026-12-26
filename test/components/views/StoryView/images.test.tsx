import {
  type StoryCard,
  buildCardSequence,
} from "@/components/views/StoryView/cards/catalog";
import { StoryContext } from "@/components/views/StoryView/contexts/StoryContext";
import { StoryPlaybackContext } from "@/components/views/StoryView/contexts/StoryPlayback";
import { getImageUrls } from "@/components/views/StoryView/utils/images";
import {
  type YearStats,
  computeYearStatsAsync,
} from "@/stats/computeYearStats";
import { CoverVariant } from "@/types/cover";

import {
  ME,
  createDataset,
  createDuel,
  createRawGame,
} from "@test/helpers/fixtures";
import { renderWithIntl } from "@test/helpers/renderWithIntl";

const NO_COVER_ID = 99;

const getThumbUrl = (id: number) =>
  `https://cf.geekdo-images.com/thumb${id}.png`;
const getImageUrl = (id: number) =>
  `https://cf.geekdo-images.com/image${id}.png`;

const ds = createDataset({
  games: [
    ...Array(9)
      .keys()
      .map((index) => 10 + index)
      .map((id) =>
        createRawGame(id, `Game ${id}`, {
          urlThumb: getThumbUrl(id),
          urlImage: getImageUrl(id),
        }),
      ),
    createRawGame(NO_COVER_ID, "No cover"),
  ],
  plays: [
    createDuel(10, "2026-02-01", ME, 2),
    createDuel(11, "2026-02-02", 2, ME),
  ],
});

const date = "2026-02-01";
const wait = { days: 200, from: "2025-07-16", to: date };
const best = {
  score: 9,
  date,
  previous: 5,
  previousYear: 2025,
  earlierPlays: 3,
  playsToBreak: 2,
};

/** Made-up stats that give every card with covers something to show. */
const stats = {
  ...(await computeYearStatsAsync(ds, 2026, ME)),
  playMilestone: { plays: 500, gameId: 17, date },
  cooledOff: { gameId: 16, previousPlays: 20, plays: 1, isPartial: false },
  marathon: { gameId: 10, date, minutes: 300 },
  lateToTheParty: { featured: { gameId: 11, plays: 2, releaseYear: 2010 } },
  topGames: [
    { gameId: 12, plays: 5, busiestDay: { date, plays: 2 } },
    { gameId: 13, plays: 4, busiestDay: { date, plays: 2 } },
  ],
  topGamesByTime: [
    { gameId: 11, minutes: 500 },
    { gameId: 10, minutes: 400 },
  ],
  favoriteGame: { favorite: { gameId: 12, rating: 9, plays: 5, minutes: 400 } },
  loyal: { gameId: 13, months: 6, plays: 8 },
  revival: {
    gameId: 14,
    gapDays: 400,
    lastBefore: "2025-01-01",
    revived: date,
    otherGames: 3,
  },
  timeTraveler: { oldest: { gameId: 15, releaseYear: 1980, years: 46 } },
  mostSocialGame: { gameId: 16, people: 8, plays: 5 },
  streaks: {
    win: { length: 5, start: date, end: date, gameIds: [10, 11, 10, 11, 10] },
  },
  photoFinish: {
    tiebreakerWins: 2,
    isAwarded: false,
    latest: [{ gameId: 14, date, score: 40, playerIds: [2] }],
    tiebreakerLosses: 0,
  },
  personalBests: {
    recordCount: 3,
    gameCount: 2,
    games: [
      { gameId: 15, ...best },
      { gameId: 16, ...best },
    ],
  },
  inAndOut: {
    acquired: { total: 2, gameIds: [10, 11] },
    departed: { total: 1, gameIds: [12] },
    net: 1,
    collection: { start: 5, end: 6 },
  },
  patienceAward: {
    longest: { gameId: 18, ...wait },
  },
  tryBeforeYouBuy: {
    count: 6,
    acquisitions: 7,
    games: [10, 11, 12, 13, 14, 15].map((gameId) => ({ gameId, ...wait })),
    testPlays: 4,
    competitiveTestPlays: 4,
    testWins: 2,
  },
  soreLoser: {
    featured: {
      gameId: 14,
      wins: 1,
      losses: 5,
      winRate: 0.2,
      finalLosses: 3,
      departed: date,
    },
  },
  freeloader: {
    share: 0.5,
    gameCount: 3,
    games: [
      { gameId: 15, plays: 3, ownerIds: [] },
      { gameId: 16, plays: 2, ownerIds: [] },
    ],
    isAwarded: false,
  },
  shelfOfShame: {
    games: [10, 11, 12, 13, 14, 15, 16].map((gameId) => ({ gameId, days: 40 })),
    acquiredCount: 9,
    playedCount: 2,
    isPartial: false,
  },
  finallyPlayed: {
    featured: {
      gameId: 18,
      acquired: "2025-01-01",
      firstPlay: date,
      days: 396,
      isMinimum: false,
    },
  },
} as unknown as YearStats;

function getRenderedUrls(card: StoryCard): string[] {
  const { container, unmount } = renderWithIntl(
    <StoryContext
      value={{
        dataset: ds,
        stats,
        subject: ds.players.get(ME)!,
        subjectPossessive: "Hugo's",
      }}
    >
      <StoryPlaybackContext value={{ pause: () => {} }}>
        {card.content}
      </StoryPlaybackContext>
    </StoryContext>,
  );
  const urls = [...container.querySelectorAll("img")].map((image) => image.src);
  unmount();
  return urls;
}

function createCard(variant: CoverVariant, gameIds: number[]): StoryCard {
  return { ...buildCardSequence(stats)[0], covers: { variant, gameIds } };
}

describe("card covers", () => {
  const cards = buildCardSequence(stats);

  it("declares every cover a card shows", () => {
    const cardsWithImages = cards.filter((card) => {
      const urls = getRenderedUrls(card);
      expect(getImageUrls(ds, [card]), card.id).toEqual(
        expect.arrayContaining(urls),
      );
      return urls.length > 0;
    });

    // A card with covers that is missing here has no stats above to show them.
    expect(cardsWithImages.map((card) => card.id)).toEqual(
      // prettier-ignore
      [
        "P12", "P7", "G3", "G4", "G5", "G6", "G7", "G8", "G12", "G11", "S5b", "C4", "C8",
        "C12", "K1", "K2", "K3", "K10", "K5a", "K6", "K7",
      ],
    );
  });

  it("declares only the listed games of a shortened list", () => {
    const getCovers = (id: string) =>
      cards.find((card) => card.id === id)!.covers;
    expect(getCovers("K3")?.gameIds).toEqual([10, 11, 12, 13, 14]);
    expect(getCovers("K6")?.gameIds).toEqual([10, 11, 12, 13, 14]);
  });
});

describe("getImageUrls", () => {
  it("lists a game once per variant, in story order", () => {
    const urls = getImageUrls(ds, [
      createCard(CoverVariant.Thumb, [11, 10, 11]),
      createCard(CoverVariant.Image, [10]),
      createCard(CoverVariant.Thumb, [10]),
    ]);
    expect(urls).toEqual([getThumbUrl(11), getThumbUrl(10), getImageUrl(10)]);
  });

  it("skips games without images", () => {
    expect(
      getImageUrls(ds, [createCard(CoverVariant.Image, [NO_COVER_ID])]),
    ).toEqual([]);
  });

  it("leaves out the collection cards of a co-player's review", () => {
    const urls = getImageUrls(
      ds,
      buildCardSequence({ ...stats, isOwner: false }),
    );
    // Only the Patience and Finally played cards feature game 18.
    expect(getImageUrls(ds, buildCardSequence(stats))).toContain(
      getImageUrl(18),
    );
    expect(urls).not.toContain(getImageUrl(18));
  });
});
