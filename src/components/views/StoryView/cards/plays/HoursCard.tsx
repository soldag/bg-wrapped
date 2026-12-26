import {
  FormattedMessage,
  defineMessage,
  defineMessages,
  useIntl,
} from "react-intl";

import { useStory } from "@/components/views/StoryView/contexts/StoryContext";
import BigNumberLayout from "@/components/views/StoryView/layouts/BigNumberLayout";
import { useFormat } from "@/hooks/useFormat";
import { Chapter } from "@/types/chapters";
import { hashString } from "@/utils/hash";
import { toHours } from "@/utils/hours";

const MINUTES_PER_DAY = 24 * 60;

const COMPARISONS = [
  { id: "workWeeks", minutes: 40 * 60 },
  { id: "lotr", minutes: 682 },
  { id: "nights", minutes: 8 * 60 },
  { id: "iss", minutes: 92.68 },
  { id: "transSiberian", minutes: 144 * 60 },
] as const;

type ComparisonId = (typeof COMPARISONS)[number]["id"];
// A type, not an interface: message values need an implicit index signature.
type ComparisonValues = { days: number; count: number };

const MESSAGES = defineMessages<Record<ComparisonId, ComparisonValues>>({
  workWeeks: {
    id: "StoryView.HoursCard.compare.workWeeks",
    defaultMessage:
      "That's {days, plural, one {#\u00a0full day} other {#\u00a0full days}}, or {count, plural, one {a work week of 40\u00a0hours} other {#\u00a0work weeks of 40\u00a0hours each}}.",
  },
  lotr: {
    id: "StoryView.HoursCard.compare.lotr",
    defaultMessage:
      "That's {days, plural, one {#\u00a0full day} other {#\u00a0full days}}, enough to watch the extended Lord of the Rings trilogy {count, plural, one {once} other {#\u00a0times}}.",
  },
  nights: {
    id: "StoryView.HoursCard.compare.nights",
    defaultMessage:
      "That's {days, plural, one {#\u00a0full day} other {#\u00a0full days}}, or {count, plural, one {a night} other {#\u00a0nights}} of eight hours' sleep.",
  },
  iss: {
    id: "StoryView.HoursCard.compare.iss",
    defaultMessage:
      "That's {days, plural, one {#\u00a0full day} other {#\u00a0full days}}. Meanwhile, the ISS circled the Earth {count, plural, one {once} other {#\u00a0times}}.",
  },
  transSiberian: {
    id: "StoryView.HoursCard.compare.transSiberian",
    defaultMessage:
      "That's {days, plural, one {#\u00a0full day} other {#\u00a0full days}}, enough to ride the Trans-Siberian from Moscow to Vladivostok {count, plural, one {once} other {#\u00a0times}}.",
  },
});

const HEADLINE_MESSAGE = defineMessage<{ count: number }>({
  id: "StoryView.HoursCard.headline",
  defaultMessage: "{count, plural, one {hour} other {hours}} at the table",
});

interface DaysNoteProps {
  days: number;
  minutes: number;
}

function DaysNote({ days, minutes }: DaysNoteProps) {
  const { stats } = useStory();

  // Deterministic, so the same player and file always get the same comparison.
  const eligible = COMPARISONS.filter(
    (comparison) => minutes >= comparison.minutes,
  );
  const comparison =
    eligible.length > 0
      ? eligible[
          hashString(`${stats.subjectId}:${stats.year}:${minutes}`) %
            eligible.length
        ]
      : undefined;
  if (!comparison) {
    return (
      <FormattedMessage
        id="StoryView.HoursCard.note"
        defaultMessage={
          "That's {days, plural, one {#\u00a0full day} other {#\u00a0full days}}."
        }
        values={{ days }}
      />
    );
  }

  return (
    <FormattedMessage
      {...MESSAGES[comparison.id]}
      values={{ days, count: Math.floor(minutes / comparison.minutes) }}
    />
  );
}

interface HoursCardProps {
  minutes: number;
}

export default function HoursCard({ minutes }: HoursCardProps) {
  const intl = useIntl();
  const { formatHours } = useFormat();

  // Whole days only: "18.4 full days" would contradict itself.
  const days = Math.floor(minutes / MINUTES_PER_DAY);

  return (
    <BigNumberLayout
      chapter={Chapter.Plays}
      kicker={
        <FormattedMessage
          id="StoryView.HoursCard.kicker"
          defaultMessage="Total play time"
        />
      }
      value={formatHours(minutes)}
      headline={intl.formatMessage(HEADLINE_MESSAGE, {
        count: toHours(minutes),
      })}
      note={days >= 1 && <DaysNote days={days} minutes={minutes} />}
    />
  );
}
