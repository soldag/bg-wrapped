import { FormattedMessage, defineMessage, useIntl } from "react-intl";

import { useStory } from "@/components/views/StoryView/contexts/StoryContext";
import BigNumberLayout from "@/components/views/StoryView/layouts/BigNumberLayout";
import { useFormat } from "@/hooks/useFormat";
import type { MoneySpent } from "@/stats/collection/moneySpent";
import { Chapter } from "@/types/chapters";

const HEADLINE_MESSAGE = defineMessage({
  id: "StoryView.MoneySpentCard.headline",
  defaultMessage: "went into new games",
});

interface MoneySpentCardProps {
  money: MoneySpent;
}

export default function MoneySpentCard({ money }: MoneySpentCardProps) {
  const intl = useIntl();
  const { formatMoney } = useFormat();
  const { getGame } = useStory();

  const others = money.others.map((price) =>
    formatMoney(price.amount, price.currency, 0),
  );

  return (
    <BigNumberLayout
      chapter={Chapter.Collection}
      kicker={
        <FormattedMessage
          id="StoryView.MoneySpentCard.kicker"
          defaultMessage="Money spent"
        />
      }
      value={formatMoney(money.primary.amount, money.primary.currency, 0)}
      headline={intl.formatMessage(HEADLINE_MESSAGE)}
      note={
        <FormattedMessage
          id="StoryView.MoneySpentCard.note"
          defaultMessage={
            "They averaged {average}\u00a0each, and «{game}» was the priciest at {price}."
          }
          values={{
            average: formatMoney(
              money.primary.amount / money.primaryCount,
              money.primary.currency,
              0,
            ),
            game: getGame(money.mostExpensive.gameId).name,
            price: formatMoney(
              money.mostExpensive.amount,
              money.primary.currency,
              0,
            ),
          }}
        />
      }
      subtitle={
        (money.pricedAcquisitions < money.acquisitions ||
          others.length > 0) && (
          <>
            {others.length > 0 && (
              <>
                <FormattedMessage
                  id="StoryView.MoneySpentCard.others"
                  defaultMessage="Plus {amounts}."
                  values={{ amounts: intl.formatList(others) }}
                />{" "}
              </>
            )}
            {money.pricedAcquisitions < money.acquisitions && (
              <FormattedMessage
                id="StoryView.MoneySpentCard.coverage"
                defaultMessage={
                  "The price is missing for {missing, number}\u00a0of {total}\u00a0new games."
                }
                values={{
                  missing: money.acquisitions - money.pricedAcquisitions,
                  total: money.acquisitions,
                }}
              />
            )}
          </>
        )
      }
    />
  );
}
