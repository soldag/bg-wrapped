import { type Price, isOwner } from "@/data/model";
import { sumBy } from "@/data/ranking";
import {
  getAcquisitionsIn,
  getPrimaryCurrency,
} from "@/stats/collection/common";
import type { StatFn } from "@/stats/types";
import { diffDays } from "@/utils/date";

interface GamePrice {
  gameId: number;
  amount: number;
}

export interface MoneySpent {
  primary: Price;
  /** Acquisitions priced in the primary currency. */
  primaryCount: number;
  others: Price[];
  pricedAcquisitions: number;
  acquisitions: number;
  mostExpensive: GamePrice;
}

/** Owner only: what the year's acquisitions cost per currency, and the priciest game. */
export const computeMoneySpent: StatFn<MoneySpent> = (
  dataset,
  year,
  subjectId,
) => {
  if (!isOwner(dataset, subjectId)) {
    return null;
  }

  const acquisitions = getAcquisitionsIn(dataset, year);
  const pricedGames = acquisitions.flatMap(({ game, date }) => {
    const price = game.primaryCopy?.price;
    return price ? [{ gameId: game.id, date, price }] : [];
  });
  if (pricedGames.length === 0) {
    return null;
  }

  const totals = sumBy(
    pricedGames.map(({ price }) => [price.currency, price.amount]),
  );
  const mainCurrency = getPrimaryCurrency(dataset);
  const primaryCode =
    mainCurrency && totals.has(mainCurrency)
      ? mainCurrency
      : [...totals.keys()].toSorted()[0];
  const primaryGames = pricedGames.filter(
    ({ price }) => price.currency === primaryCode,
  );
  // Ties go to the earlier acquisition.
  const [mostExpensive] = primaryGames
    .toSorted(
      (a, b) => b.price.amount - a.price.amount || diffDays(b.date, a.date),
    )
    .map(({ gameId, price }): GamePrice => ({ gameId, amount: price.amount }));
  return {
    primary: { currency: primaryCode, amount: totals.get(primaryCode)! },
    primaryCount: primaryGames.length,
    others: totals
      .entries()
      .filter(([currency]) => currency !== primaryCode)
      .toArray()
      .toSorted(([a], [b]) => (a < b ? -1 : 1))
      .map(([currency, amount]) => ({ currency, amount })),
    pricedAcquisitions: pricedGames.length,
    acquisitions: acquisitions.length,
    mostExpensive,
  };
};
