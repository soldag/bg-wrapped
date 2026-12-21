import { FormattedMessage } from "react-intl";

import BarChart from "@/components/common/BarChart";
import SummaryTile from "@/components/views/StoryView/cards/summary/SummaryTile";
import { useStory } from "@/components/views/StoryView/contexts/StoryContext";
import { useFormat } from "@/hooks/useFormat";
import { DistributionUnit } from "@/stats/play/distribution";

export default function SummaryMonths() {
  const { stats } = useStory();
  const { formatMonthName, formatWholeHours, formatNumber } = useFormat();

  const months = stats.months;
  if (!months) {
    return null;
  }

  return (
    <SummaryTile
      colorClassName="bg-plays"
      isFilled
      aside={
        months.unit === DistributionUnit.Minutes && (
          <FormattedMessage
            id="StoryView.SummaryCard.monthsUnit"
            defaultMessage="in hours"
          />
        )
      }
      title={
        months.unit === DistributionUnit.Minutes ? (
          <FormattedMessage
            id="StoryView.SummaryCard.monthsTime"
            defaultMessage="Play time per month"
          />
        ) : (
          <FormattedMessage
            id="StoryView.SummaryCard.monthsPlays"
            defaultMessage="Plays per month"
          />
        )
      }
    >
      <BarChart
        bars={months.counts.map((count, month) => ({
          key: month,
          label: formatMonthName(month, "narrow"),
          value: count,
          valueLabel:
            months.unit === DistributionUnit.Minutes
              ? formatWholeHours(count)
              : formatNumber(count),
        }))}
        peakIndex={months.peakIndex}
        barClassName="bg-ink/40"
        peakClassName="bg-ink"
        size="compact"
      />
    </SummaryTile>
  );
}
