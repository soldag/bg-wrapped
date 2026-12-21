import { FormattedMessage, defineMessages } from "react-intl";

import DistributionLayout from "@/components/views/StoryView/layouts/DistributionLayout";
import { Period } from "@/components/views/StoryView/utils/enums";
import { useFormat } from "@/hooks/useFormat";
import { type Distribution, DistributionUnit } from "@/stats/play/distribution";
import { Chapter } from "@/types/chapters";

type PeriodMessages = {
  kicker: Record<string, never>;
  subtitle: Record<string, never>;
  titleTime: Record<string, never>;
  titlePlays: Record<string, never>;
};

const MESSAGES = {
  month: defineMessages<PeriodMessages>({
    kicker: {
      id: "StoryView.BusiestPeriodCard.month.kicker",
      defaultMessage: "Busiest month",
    },
    subtitle: {
      id: "StoryView.BusiestPeriodCard.month.subtitle",
      defaultMessage: "The peak of your gaming year.",
    },
    titleTime: {
      id: "StoryView.BusiestPeriodCard.month.titleTime",
      defaultMessage: "Play time per month",
    },
    titlePlays: {
      id: "StoryView.BusiestPeriodCard.month.titlePlays",
      defaultMessage: "Plays per month",
    },
  }),
  weekday: defineMessages<PeriodMessages>({
    kicker: {
      id: "StoryView.BusiestPeriodCard.weekday.kicker",
      defaultMessage: "Busiest weekday",
    },
    subtitle: {
      id: "StoryView.BusiestPeriodCard.weekday.subtitle",
      defaultMessage: "The day you look forward to all week.",
    },
    titleTime: {
      id: "StoryView.BusiestPeriodCard.weekday.titleTime",
      defaultMessage: "Play time per weekday",
    },
    titlePlays: {
      id: "StoryView.BusiestPeriodCard.weekday.titlePlays",
      defaultMessage: "Plays per weekday",
    },
  }),
};

interface BusiestPeriodCardProps {
  period: Period;
  distribution: Distribution;
}

export default function BusiestPeriodCard({
  period,
  distribution,
}: BusiestPeriodCardProps) {
  const { formatMonthName, formatWeekdayName, formatNumber, formatWholeHours } =
    useFormat();

  const messages = MESSAGES[period];
  const isTimed = distribution.unit === DistributionUnit.Minutes;

  const formatPeriodName = (index: number, isLong: boolean) => {
    if (period === Period.Month) {
      return formatMonthName(index, isLong ? "long" : "narrow");
    }

    return formatWeekdayName(index, isLong ? "long" : "short");
  };

  return (
    <DistributionLayout
      chapter={Chapter.Plays}
      kicker={<FormattedMessage {...messages.kicker} />}
      head={formatPeriodName(distribution.peakIndex, true)}
      subtitle={<FormattedMessage {...messages.subtitle} />}
      bars={distribution.counts.map((value, index) => ({
        key: index,
        label: formatPeriodName(index, false),
        value,
        valueLabel: isTimed ? formatWholeHours(value) : formatNumber(value),
      }))}
      peakIndex={distribution.peakIndex}
      title={
        <FormattedMessage
          {...(isTimed ? messages.titleTime : messages.titlePlays)}
        />
      }
      unit={
        isTimed && (
          <FormattedMessage
            id="StoryView.BusiestPeriodCard.hours"
            defaultMessage="in hours"
          />
        )
      }
    />
  );
}
