import { clsx } from "clsx";
import { useRef } from "react";
import {
  type FormatNumberOptions,
  FormattedMessage,
  type IntlShape,
  type MessageDescriptor,
  defineMessages,
  useIntl,
} from "react-intl";

import CardShell from "@/components/views/StoryView/components/card/CardShell";
import Kicker from "@/components/views/StoryView/components/card/Kicker";
import { getStaggerStyle } from "@/components/views/StoryView/utils/styles";
import { useFitText } from "@/hooks/useFitText";
import {
  AXIS_SCALES,
  type AxisResult,
  type Personality,
  PersonalityAxis,
} from "@/stats/profile/personality";
import {
  AXIS_POLES,
  getPersonalityTexts,
} from "@/translations/messages/Personalities";
import { Chapter } from "@/types/chapters";

const FIRST_POLE_AT_HIGH_END: Record<PersonalityAxis, boolean> = {
  [PersonalityAxis.ExplorerLoyalist]: true,
  [PersonalityAxis.DuelistParty]: false,
  [PersonalityAxis.RivalTeam]: true,
  [PersonalityAxis.SnackerFeaster]: false,
};

const FLOORED_PERCENT: FormatNumberOptions = {
  style: "percent",
  maximumFractionDigits: 0,
  roundingMode: "floor",
};

const MESSAGES = defineMessages<{
  firstPlays: { percent: string; plus: string };
  competitive: { percent: string };
  players: { count: number; plus: string };
  minutes: { count: string; plus: string };
}>({
  firstPlays: {
    id: "StoryView.PersonalityCard.firstPlays",
    defaultMessage: "{percent}{plus}\u00a0first plays",
  },
  competitive: {
    id: "StoryView.PersonalityCard.competitive",
    defaultMessage: "{percent} competitive",
  },
  players: {
    id: "StoryView.PersonalityCard.players",
    defaultMessage:
      "{count, plural, one {#{plus}\u00a0player} other {#{plus}\u00a0players}}",
  },
  minutes: {
    id: "StoryView.PersonalityCard.minutes",
    defaultMessage: "{count}{plus}\u00a0min",
  },
});

interface AxisSliderProps {
  axis: AxisResult;
  isDominant: boolean;
  animationOrder: number;
}

function AxisSlider({ axis, isDominant, animationOrder }: AxisSliderProps) {
  const intl = useIntl();

  const [firstPole, secondPole] = AXIS_POLES[axis.axis];
  const isFirstPoleHigh = FIRST_POLE_AT_HIGH_END[axis.axis];
  const [lowLabel, highLabel] = isFirstPoleHigh
    ? [secondPole, firstPole]
    : [firstPole, secondPole];
  const isHighActive = axis.isFirstPole === isFirstPoleHigh;
  const valueLabel = formatAxisValue(intl, axis);
  const labelHalfWidth = Math.min(axis.position, 1 - axis.position);

  const renderPill = (label: MessageDescriptor, isActive: boolean) => (
    <span
      className={clsx(
        "rounded-pill px-2 py-1 text-caption/none font-extrabold tracking-caps whitespace-nowrap uppercase",
        // Active pills invert the row's colors; inactive ones inherit them.
        isActive && (isDominant ? "bg-paper text-ink" : "bg-ink text-paper"),
      )}
    >
      {intl.formatMessage(label)}
    </span>
  );

  return (
    <li
      className={clsx(
        "flex animate-lift-in flex-col gap-1 rounded-row px-3 pt-2 pb-1",
        // Inverts the axis the title comes from.
        isDominant ? "bg-ink text-paper" : "bg-paper",
      )}
      style={getStaggerStyle(animationOrder)}
    >
      <span className="flex items-center justify-between gap-2">
        {renderPill(lowLabel, !isHighActive)}
        {renderPill(highLabel, isHighActive)}
      </span>
      {/* The knob is taller than its track, so it needs room on both sides. */}
      <span className="relative mx-2 mt-1 block h-4">
        <span
          className={clsx(
            "absolute -inset-x-2 top-1 h-2 rounded-segment",
            isDominant ? "bg-paper/25" : "bg-ink/15",
          )}
        />
        <span
          className={clsx(
            "absolute top-0 left-1/2 h-4 w-1",
            isDominant ? "bg-paper/50" : "bg-ink/40",
          )}
        />
        <span
          className={clsx(
            "absolute -top-1 -ml-3 size-6 animate-knob rounded-full border-3 border-profile",
            isDominant ? "bg-paper" : "bg-ink",
          )}
          style={{
            left: `${axis.position * 100}%`,
            ...getStaggerStyle(animationOrder),
          }}
        />
      </span>
      <span className="relative mx-2 mt-1 block h-3">
        {/*
          A box centered on the knob, reaching to the nearer track end. The label is
          centered in it by auto margins, which drop to 0 when it is too wide, pinning it to
          the row start: the track end, as the row is reversed on the right half.
        */}
        <span
          className={clsx(
            "absolute top-0 flex",
            axis.position > 0.5 && "flex-row-reverse",
          )}
          style={{
            left: `${(axis.position - labelHalfWidth) * 100}%`,
            width: `${labelHalfWidth * 200}%`,
          }}
        >
          <span className="mx-auto text-caption/none font-extrabold whitespace-nowrap">
            {valueLabel}
          </span>
        </span>
      </span>
    </li>
  );
}

/** Rounds away from the threshold, so 24.9% never shows as "25%" next to Loyalist. */
function formatAxisValue(intl: IntlShape, axis: AxisResult): string {
  const value = Math.min(axis.value, AXIS_SCALES[axis.axis].max);
  const plus = axis.isBeyondScale ? "+" : "";

  switch (axis.axis) {
    case PersonalityAxis.ExplorerLoyalist:
      return intl.formatMessage(MESSAGES.firstPlays, {
        percent: intl.formatNumber(value, FLOORED_PERCENT),
        plus,
      });
    case PersonalityAxis.RivalTeam:
      return intl.formatMessage(MESSAGES.competitive, {
        percent: intl.formatNumber(value, FLOORED_PERCENT),
      });
    case PersonalityAxis.DuelistParty:
      return intl.formatMessage(MESSAGES.players, {
        count: value,
        plus,
      });
    case PersonalityAxis.SnackerFeaster:
      return intl.formatMessage(MESSAGES.minutes, {
        count: intl.formatNumber(value, {
          maximumFractionDigits: 0,
          roundingMode: "ceil",
        }),
        plus,
      });
  }
}

interface PersonalityCardProps {
  personality: Personality;
}

export default function PersonalityCard({ personality }: PersonalityCardProps) {
  const intl = useIntl();

  const { title, description } = getPersonalityTexts(personality);
  const titleText = intl.formatMessage(title);

  const titleRef = useRef<HTMLHeadingElement>(null);
  const titleSize = useFitText(titleRef, titleText, {
    min: 48,
    max: 82,
    maxLines: 2,
  });

  return (
    <CardShell chapter={Chapter.Profile}>
      <Kicker>
        <FormattedMessage
          id="StoryView.PersonalityCard.kicker"
          defaultMessage="Your gamer personality"
        />
      </Kicker>
      <h2
        ref={titleRef}
        className="origin-left animate-grow-in font-display leading-display font-extrabold tracking-display text-balance uppercase"
        style={{ fontSize: titleSize, ...getStaggerStyle(1) }}
      >
        {titleText}
      </h2>
      <p
        className="mt-2 animate-lift-in text-body font-bold text-pretty"
        style={getStaggerStyle(2)}
      >
        <FormattedMessage {...description} />
      </p>
      <ul className="mt-1 flex flex-col gap-2">
        {personality.axes.map((axis, index) => (
          <AxisSlider
            key={axis.axis}
            axis={axis}
            isDominant={axis.axis === personality.dominantAxis}
            animationOrder={3 + index}
          />
        ))}
      </ul>
    </CardShell>
  );
}
