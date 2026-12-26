import { clsx } from "clsx";
import { FormattedMessage, defineMessages, useIntl } from "react-intl";

import BackButton from "@/components/common/BackButton";
import ChoiceRow from "@/components/common/ChoiceRow";
import type { AvailableYear } from "@/components/views/SelectionView/utils/years";
import { useFormat } from "@/hooks/useFormat";

const MESSAGES = defineMessages({
  label: {
    id: "SelectionView.YearStep.label",
    defaultMessage: "Year",
  },
  back: {
    id: "SelectionView.YearStep.back",
    defaultMessage: "Back to the start",
  },
});

interface YearStepProps {
  years: AvailableYear[];
  selectedYear: number;
  /** Slides in from the left instead of the right, coming back from the player step. */
  isReturning: boolean;
  onSelect: (year: number) => void;
  onContinue: () => void;
  onBack: () => void;
}

export default function YearStep({
  years,
  selectedYear,
  isReturning,
  onSelect,
  onContinue,
  onBack,
}: YearStepProps) {
  const intl = useIntl();
  const { formatDate } = useFormat();

  return (
    <>
      <div
        className={clsx(
          "flex flex-col gap-2",
          isReturning ? "animate-step-back" : "animate-step-in",
        )}
      >
        <h1 className="mt-2 font-display text-display-lg font-extrabold uppercase">
          <FormattedMessage
            id="SelectionView.YearStep.title"
            defaultMessage="Which year?"
          />
        </h1>
        <p className="min-h-10 text-body/normal font-semibold text-pretty">
          <FormattedMessage
            id="SelectionView.YearStep.subtitle"
            defaultMessage="Pick the year you want to look back on."
          />
        </p>
        <div
          role="radiogroup"
          aria-label={intl.formatMessage(MESSAGES.label)}
          className="flex flex-col gap-1"
        >
          {years.map(({ year, playCount, partialUntil }) => (
            <ChoiceRow
              key={year}
              isSelected={year === selectedYear}
              onSelect={() => onSelect(year)}
              title={year}
              tag={
                partialUntil && (
                  <FormattedMessage
                    id="SelectionView.YearStep.partial"
                    defaultMessage="until {date}"
                    values={{
                      date: formatDate(partialUntil),
                    }}
                  />
                )
              }
              detail={
                <FormattedMessage
                  id="SelectionView.YearStep.plays"
                  defaultMessage={
                    "{count, plural, one {#\u00a0play} other {#\u00a0plays}}"
                  }
                  values={{ count: playCount }}
                />
              }
            />
          ))}
        </div>
      </div>
      <div className="flex-1" />
      <div className="sticky bottom-0 flex items-stretch gap-3">
        <BackButton
          onClick={onBack}
          label={intl.formatMessage(MESSAGES.back)}
        />
        <button
          type="button"
          onClick={onContinue}
          className="btn min-w-0 flex-1 bg-plays p-5 text-left font-display text-display-xs font-extrabold text-ink uppercase"
        >
          <FormattedMessage
            id="SelectionView.YearStep.continue"
            defaultMessage="Next"
          />
        </button>
      </div>
    </>
  );
}
