import { useCallback, useMemo, useState } from "react";
import { FormattedMessage } from "react-intl";

import LoadingOverlay from "@/components/common/LoadingOverlay";
import PhoneFrame from "@/components/common/PhoneFrame";
import PlayerStep from "@/components/views/SelectionView/components/PlayerStep";
import YearStep from "@/components/views/SelectionView/components/YearStep";
import { getPlayerSelection } from "@/components/views/SelectionView/utils/players";
import { getAvailableYears } from "@/components/views/SelectionView/utils/years";
import type { Dataset } from "@/data/model";
import { useEventListener } from "@/hooks/useEventListener";

interface SelectionViewProps {
  isLoading?: boolean;
  dataset: Dataset;
  onStart: (year: number, subjectId: number) => void;
  onBack: () => void;
}

enum Step {
  Year = "year",
  Player = "player",
}

export default function SelectionView({
  dataset,
  isLoading,
  onStart,
  onBack,
}: SelectionViewProps) {
  const years = useMemo(() => getAvailableYears(dataset), [dataset]);

  const [step, setStep] = useState(Step.Year);
  const [hasReturned, setHasReturned] = useState(false);
  const [year, setYear] = useState(years[0].year);
  const [chosenPlayerId, setChosenPlayerId] = useState<number>();

  const selection = useMemo(
    () => getPlayerSelection(dataset, year),
    [dataset, year],
  );

  const selectedPlayerId = chosenPlayerId ?? selection.preselectedId;

  const goBack = useCallback(() => {
    if (step === Step.Year) {
      onBack();
    } else {
      setStep(Step.Year);
      setHasReturned(true);
      setChosenPlayerId(undefined);
    }
  }, [step, onBack]);

  const goNext = useCallback(() => {
    if (step === Step.Year) {
      setStep(Step.Player);
    } else if (selectedPlayerId !== undefined) {
      onStart(year, selectedPlayerId);
    }
  }, [step, selectedPlayerId, year, onStart]);

  // Held keys are ignored so one press doesn't skip through the steps.
  useEventListener(window, "keydown", (event) => {
    if (
      isLoading ||
      event.repeat ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey
    ) {
      return;
    }

    if (event.key === "ArrowRight") {
      goNext();
    } else if (event.key === "ArrowLeft") {
      goBack();
    }
  });

  return (
    <PhoneFrame className="bg-paper text-ink">
      <main
        inert={isLoading}
        className="flex flex-1 flex-col gap-2 overflow-x-hidden overflow-y-auto p-4"
      >
        <div className="flex min-h-6 items-center">
          <span className="label">
            <FormattedMessage
              id="SelectionView.brand"
              defaultMessage="BG Wrapped"
            />
          </span>
        </div>
        {step === Step.Year ? (
          <YearStep
            years={years}
            selectedYear={year}
            isReturning={hasReturned}
            onSelect={setYear}
            onContinue={goNext}
            onBack={goBack}
          />
        ) : (
          <PlayerStep
            year={year}
            candidates={selection.candidates}
            selectedId={selectedPlayerId}
            onSelect={setChosenPlayerId}
            onBack={goBack}
            onStart={goNext}
          />
        )}
      </main>
      {isLoading && (
        <LoadingOverlay
          label={
            <FormattedMessage
              id="SelectionView.loading"
              defaultMessage="Crunching your year…"
            />
          }
        />
      )}
    </PhoneFrame>
  );
}
