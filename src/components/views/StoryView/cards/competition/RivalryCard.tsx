import {
  FormattedMessage,
  defineMessage,
  defineMessages,
  useIntl,
} from "react-intl";

import { useStory } from "@/components/views/StoryView/contexts/StoryContext";
import HeadToHeadLayout, {
  type RecordGroup,
  type RecordRow,
} from "@/components/views/StoryView/layouts/HeadToHeadLayout";
import { useFormat } from "@/hooks/useFormat";
import {
  PreviousYearKind,
  type Rivalry,
  type RivalryRecord,
} from "@/stats/social/rivalry";
import { Chapter } from "@/types/chapters";

type PreviousYearValues = {
  year: number;
  name: string;
  share: string;
};

const previousYearMessages = defineMessages<
  Record<PreviousYearKind, PreviousYearValues>
>({
  [PreviousYearKind.LostGround]: {
    id: "StoryView.RivalryCard.lostGround",
    defaultMessage:
      "Losing your touch? In {year}, you still won {share} of your plays against {name}.",
  },
  [PreviousYearKind.GainedGround]: {
    id: "StoryView.RivalryCard.gainedGround",
    defaultMessage:
      "The tables have turned. In {year}, you won only {share} of your plays against {name}.",
  },
  [PreviousYearKind.SameNemesis]: {
    id: "StoryView.RivalryCard.sameNemesis",
    defaultMessage:
      "{name} was already your nemesis in {year}. Time for a rematch.",
  },
});

const TITLE_MESSAGE = defineMessage({
  id: "StoryView.RivalryCard.title",
  defaultMessage: "Rivalry report card",
});

interface RivalryCardProps {
  rivalry: Rivalry;
}

export default function RivalryCard({ rivalry }: RivalryCardProps) {
  const intl = useIntl();
  const { formatPercent } = useFormat();
  const { getPlayer } = useStory();

  const { beats, losesTo, previousYear } = rivalry;

  const nemesisTag = {
    label: (
      <FormattedMessage
        id="StoryView.RivalryCard.nemesis"
        defaultMessage="Nemesis"
      />
    ),
    className: "bg-social",
  };

  const victimTag = {
    label: (
      <FormattedMessage
        id="StoryView.RivalryCard.victim"
        defaultMessage="Favorite victim"
      />
    ),
    className: "bg-profile",
  };

  // The head of each list is the nemesis or the favorite victim.
  const toRecordRow = (
    record: RivalryRecord,
    isLosing: boolean,
    isHead: boolean,
  ): RecordRow => {
    const headTag = isLosing ? nemesisTag : victimTag;

    return {
      key: record.playerId,
      name: getPlayer(record.playerId).name,
      winRate: record.winRate,
      isHighlighted: isLosing,
      tag: isHead ? headTag : undefined,
    };
  };

  const groups: RecordGroup[] = [];
  if (beats.length > 0) {
    groups.push({
      key: "beats",
      label: (
        <FormattedMessage
          id="StoryView.RivalryCard.beats"
          defaultMessage="You usually beat"
        />
      ),
      rows: beats.map((record, index) =>
        toRecordRow(record, false, index === 0),
      ),
    });
  }

  if (losesTo.length > 0) {
    groups.push({
      key: "losesTo",
      label: (
        <FormattedMessage
          id="StoryView.RivalryCard.losesTo"
          defaultMessage="You usually lose to"
        />
      ),
      rows: losesTo.map((record, index) =>
        toRecordRow(record, true, index === 0),
      ),
    });
  }

  const note = previousYear && (
    <FormattedMessage
      {...previousYearMessages[previousYear.kind]}
      values={{
        year: previousYear.year,
        name: getPlayer(previousYear.playerId).name,
        share: formatPercent(
          previousYear.wins / (previousYear.wins + previousYear.losses),
        ),
      }}
    />
  );

  return (
    <HeadToHeadLayout
      chapter={Chapter.Competition}
      kicker={
        <FormattedMessage
          id="StoryView.RivalryCard.kicker"
          defaultMessage="Rivalries"
        />
      }
      title={intl.formatMessage(TITLE_MESSAGE)}
      groups={groups}
      note={note}
    />
  );
}
