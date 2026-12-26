import { FormattedMessage, defineMessages, useIntl } from "react-intl";

import BackButton from "@/components/common/BackButton";
import ChoiceRow from "@/components/common/ChoiceRow";
import type { PlayerCandidate } from "@/components/views/SelectionView/utils/players";

const MESSAGES = defineMessages<{
  label: Record<string, never>;
  back: { year: number };
}>({
  label: {
    id: "SelectionView.PlayerStep.label",
    defaultMessage: "Player",
  },
  back: {
    id: "SelectionView.PlayerStep.back",
    defaultMessage: "Back to the year\u00a0({year})",
  },
});

interface PlayerStepProps {
  year: number;
  candidates: PlayerCandidate[];
  selectedId?: number;
  onSelect: (playerId: number) => void;
  onBack: () => void;
  onStart: () => void;
}

export default function PlayerStep({
  year,
  candidates,
  selectedId,
  onSelect,
  onBack,
  onStart,
}: PlayerStepProps) {
  const intl = useIntl();

  const selected = candidates.find(
    (candidate) => candidate.player.id === selectedId,
  );

  return (
    <>
      <div className="flex animate-step-in flex-col gap-2">
        <h1 className="mt-2 font-display text-display-lg font-extrabold uppercase">
          <FormattedMessage
            id="SelectionView.PlayerStep.title"
            defaultMessage="Whose year?"
          />
        </h1>
        <p className="min-h-10 text-body/normal font-semibold text-pretty">
          <FormattedMessage
            id="SelectionView.PlayerStep.subtitle"
            defaultMessage="Pick the player whose year you want to look back on."
          />
        </p>
        <div
          role="radiogroup"
          aria-label={intl.formatMessage(MESSAGES.label)}
          className="flex flex-col gap-1"
        >
          {candidates.map(({ player, playCount, isOwner }) => (
            <ChoiceRow
              key={player.id}
              isSelected={player.id === selectedId}
              onSelect={() => onSelect(player.id)}
              title={player.name}
              tag={
                isOwner && (
                  <FormattedMessage
                    id="SelectionView.PlayerStep.you"
                    defaultMessage="you"
                  />
                )
              }
              detail={
                <FormattedMessage
                  id="SelectionView.PlayerStep.plays"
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
          label={intl.formatMessage(MESSAGES.back, { year })}
        />
        <button
          type="button"
          disabled={!selected}
          onClick={onStart}
          className="btn min-w-0 flex-1 bg-plays p-5 text-left font-display text-display-xs font-extrabold wrap-anywhere text-ink uppercase"
        >
          <FormattedMessage
            id="SelectionView.PlayerStep.start"
            defaultMessage="Let's go"
          />
        </button>
      </div>
    </>
  );
}
