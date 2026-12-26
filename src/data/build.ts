import { buildTimeline } from "@/data/collection";
import type {
  Copy,
  Dataset,
  Game,
  Location,
  Play,
  Player,
  PlayerScore,
  Price,
} from "@/data/model";
import { getPlayKind } from "@/data/playKind";
import type { RawCopy, RawExport, RawGame, RawPlay } from "@/data/rawTypes";
import { type IsoDate, isIsoDate, toIsoDate } from "@/utils/date";

function cleanName(name: string): string {
  return name.trim();
}

function toOptionalUrl(url: string): string | undefined {
  return url.trim() === "" ? undefined : url;
}

/** BGG thumbnails the export sometimes puts in a copy's `urlImage`. */
function isThumbnailUrl(url: string): boolean {
  return url.includes("__small") || url.includes("fit-in/200x150");
}

/** The copy's edition cover if full size, else the game's, else any. */
function pickImageUrl(
  copyUrl: string | undefined,
  gameUrl: string | undefined,
): string | undefined {
  return (
    [copyUrl, gameUrl].find((url) => url && !isThumbnailUrl(url)) ??
    copyUrl ??
    gameUrl
  );
}

/** BG Stats' codes for whose copy was played. */
enum UsedCopy {
  Own = 1,
  SomeoneElses = 2,
}

function parseIsOwnCopy(usedCopy: number | undefined): boolean | undefined {
  return usedCopy === UsedCopy.Own || usedCopy === UsedCopy.SomeoneElses
    ? usedCopy === UsedCopy.Own
    : undefined;
}

function parsePrice(copy: RawCopy): Price | undefined {
  const raw = copy.metaData.PricePaid?.trim().replace(",", ".") ?? "";
  const currency = copy.metaData.PricePaidCurrency?.trim().toUpperCase() ?? "";
  if (raw === "" || currency === "") {
    return undefined;
  }

  const amount = Number(raw);
  if (!Number.isFinite(amount) || amount <= 0) {
    return undefined;
  }

  return { amount, currency };
}

function parseRating(copy: RawCopy): number | undefined {
  const rating = Number(copy.metaData.Rating?.trim().replace(",", "."));
  return copy.metaData.Rating && Number.isFinite(rating) && rating > 0
    ? rating
    : undefined;
}

function parseDate(value: string | undefined): IsoDate | undefined {
  if (!value) {
    return undefined;
  }

  const date = toIsoDate(value.trim());
  return isIsoDate(date) ? date : undefined;
}

const NUMERIC_SCORE = /^\s*-?\d+(\.\d+)?\s*$/;

/** The score as a number, or null when it isn't purely numeric. */
export function parseScore(score: string | null): number | null {
  if (score === null || !NUMERIC_SCORE.test(score)) {
    return null;
  }

  const value = Number(score);
  return Number.isFinite(value) ? value : null;
}

function buildCopy(copy: RawCopy): Copy {
  return {
    isOwned: copy.statusOwned,
    thumbUrl: toOptionalUrl(copy.urlThumb),
    imageUrl: toOptionalUrl(copy.urlImage),
    price: parsePrice(copy),
    acquisitionDate: parseDate(copy.metaData.AcquisitionDate),
    rating: parseRating(copy),
  };
}

function buildGame(game: RawGame): Game {
  const copies = game.copies.map(buildCopy);
  const primaryCopy = copies.find((copy) => copy.isOwned) ?? copies[0];
  const ratings = copies
    .map((copy) => copy.rating)
    .filter((rating): rating is number => rating !== undefined);
  const hasBoxTime = game.minPlayTime > 0 || game.maxPlayTime > 0;
  const minTime = game.minPlayTime > 0 ? game.minPlayTime : game.maxPlayTime;
  const maxTime = game.maxPlayTime > 0 ? game.maxPlayTime : game.minPlayTime;
  const scalesWithPlayers =
    minTime < maxTime &&
    game.minPlayerCount > 0 &&
    game.minPlayerCount < game.maxPlayerCount;

  return {
    id: game.id,
    name: cleanName(game.name),
    isCooperative: game.cooperative,
    hasNoPoints: game.noPoints,
    highestWins: game.highestWins,
    isExpansion: game.isExpansion && !game.isBaseGame,
    releaseYear: game.bggYear > 0 ? game.bggYear : undefined,
    boxTime: hasBoxTime ? (minTime + maxTime) / 2 : undefined,
    boxTimeScale: scalesWithPlayers
      ? {
          minPlayers: game.minPlayerCount,
          maxPlayers: game.maxPlayerCount,
          minTime,
          maxTime,
        }
      : undefined,
    previouslyPlayedAmount: Math.max(0, game.previouslyPlayedAmount),
    copies,
    primaryCopy,
    rating: ratings.length > 0 ? Math.max(...ratings) : undefined,
    thumbUrl: primaryCopy?.thumbUrl ?? toOptionalUrl(game.urlThumb),
    imageUrl: pickImageUrl(primaryCopy?.imageUrl, toOptionalUrl(game.urlImage)),
    collection: buildTimeline(
      game.metaData.CollectionHistory,
      primaryCopy?.acquisitionDate,
      copies.some((copy) => copy.isOwned),
    ),
  };
}

function compareRawPlays(a: RawPlay, b: RawPlay): number {
  const dateA = toIsoDate(a.playDate);
  const dateB = toIsoDate(b.playDate);
  if (dateA !== dateB) {
    return dateA < dateB ? -1 : 1;
  }

  if (a.playDate !== b.playDate) {
    return a.playDate < b.playDate ? -1 : 1;
  }

  if (a.entryDate !== b.entryDate) {
    return a.entryDate < b.entryDate ? -1 : 1;
  }

  return 0;
}

/** Builds the app's dataset from a raw export, sorting names by the locale. */
export function buildDataset(raw: RawExport, locale: string): Dataset {
  const collator = new Intl.Collator(locale, { sensitivity: "base" });

  const players = new Map(
    raw.players.map((rawPlayer): [number, Player] => [
      rawPlayer.id,
      {
        id: rawPlayer.id,
        name: cleanName(rawPlayer.name),
        isAnonymous: rawPlayer.isAnonymous,
      },
    ]),
  );
  const games = new Map(
    raw.games.map((rawGame): [number, Game] => [
      rawGame.id,
      buildGame(rawGame),
    ]),
  );
  const locations = new Map(
    raw.locations.map((rawLocation): [number, Location] => [
      rawLocation.id,
      { id: rawLocation.id, name: cleanName(rawLocation.name) },
    ]),
  );

  const namedPlayerIds = new Map(
    raw.players
      .filter((rawPlayer) => rawPlayer.uuid && !rawPlayer.isAnonymous)
      .map((rawPlayer) => [rawPlayer.uuid, rawPlayer.id]),
  );

  const meRefId = raw.userInfo?.meRefId;
  const owner =
    meRefId === null || meRefId === undefined
      ? undefined
      : players.get(meRefId);

  const included = raw.plays
    .filter((play) => !play.ignored)
    .filter((play) => games.has(play.gameRefId))
    .filter((play) => isIsoDate(toIsoDate(play.playDate)))
    .toSorted(compareRawPlays);

  const wonGameIds = new Set(
    included
      .filter((play) => play.playerScores.some((score) => score.winner))
      .map((play) => play.gameRefId),
  );

  const plays: Play[] = included.map((rawPlay, index) => {
    const game = games.get(rawPlay.gameRefId)!;
    // BG Stats has no flag for games without winners. `noPoints` alone isn't
    // enough, as some of these games can be won.
    const canBeWon = !game.hasNoPoints || wonGameIds.has(game.id);
    const playerScores = rawPlay.playerScores
      .filter((score, index, scores) => {
        const player = players.get(score.playerRefId);
        // The anonymous player can stand for several people; other repeats are glitches.
        return (
          player !== undefined &&
          (player.isAnonymous ||
            scores.findIndex(
              (other) => other.playerRefId === score.playerRefId,
            ) === index)
        );
      })
      .map((score): PlayerScore => ({
        playerId: score.playerRefId,
        score: parseScore(score.score),
        isWinner: score.winner,
        isNewPlayer: score.newPlayer,
      }));

    return {
      // A play without uuid still needs an id that no other play has.
      id: rawPlay.uuid || `play-${index}`,
      date: toIsoDate(rawPlay.playDate),
      durationMin: rawPlay.durationMin,
      gameId: rawPlay.gameRefId,
      isOwnCopy: parseIsOwnCopy(rawPlay.metaData.playUsedGameCopy),
      gameOwnerId: namedPlayerIds.get(rawPlay.metaData.playGameOwnerUuid ?? ""),
      locationId:
        rawPlay.locationRefId !== null && locations.has(rawPlay.locationRefId)
          ? rawPlay.locationRefId
          : undefined,
      isOnline: rawPlay.metaData.isOnlinePlay === true,
      players: playerScores,
      expansionIds: [
        ...new Set(
          rawPlay.expansionPlays
            .map((expansion) => expansion.gameRefId)
            .filter((id) => id !== rawPlay.gameRefId && games.has(id)),
        ),
      ],
      kind: getPlayKind(
        { players: playerScores },
        game.isCooperative && canBeWon,
      ),
      hasOnlyNumericScores:
        playerScores.length > 0 &&
        playerScores.every((score) => score.score !== null),
    };
  });

  return {
    players,
    games,
    locations,
    plays,
    owner,
    exportDate: parseDate(raw.userInfo?.exportDate ?? undefined),
    compareNames: (a, b) => collator.compare(a, b),
  };
}
