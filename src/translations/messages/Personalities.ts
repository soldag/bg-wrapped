import { type MessageDescriptor, defineMessages } from "react-intl";

import { type Personality, PersonalityAxis } from "@/stats/profile/personality";

export const PoleTitles = defineMessages({
  EL1: { id: "Personalities.title.EL.first", defaultMessage: "The Explorer" },
  EL2: { id: "Personalities.title.EL.second", defaultMessage: "The Loyalist" },
  DP1: { id: "Personalities.title.DP.first", defaultMessage: "The Duelist" },
  DP2: {
    id: "Personalities.title.DP.second",
    defaultMessage: "The Party Animal",
  },
  RT1: { id: "Personalities.title.RT.first", defaultMessage: "The Rival" },
  RT2: {
    id: "Personalities.title.RT.second",
    defaultMessage: "The Team Player",
  },
  SF1: { id: "Personalities.title.SF.first", defaultMessage: "The Snacker" },
  SF2: { id: "Personalities.title.SF.second", defaultMessage: "The Feaster" },
});

export const PoleDescriptions = defineMessages({
  EL1: {
    id: "Personalities.description.EL.first",
    defaultMessage:
      "No game stays new for long: a big share of your plays were first plays.",
  },
  EL2: {
    id: "Personalities.description.EL.second",
    defaultMessage:
      "You know what you like: instead of chasing new games, you keep coming back to your favorites.",
  },
  DP1: {
    id: "Personalities.description.DP.first",
    defaultMessage:
      "Two at the table is all you need: most of your plays were one-on-one.",
  },
  DP2: {
    id: "Personalities.description.DP.second",
    defaultMessage:
      "The bigger the table, the better: you love playing with a crowd.",
  },
  RT1: {
    id: "Personalities.description.RT.first",
    defaultMessage:
      "You play to win: most of your games were every player for themselves.",
  },
  RT2: {
    id: "Personalities.description.RT.second",
    defaultMessage:
      "Together against the game: co-op games hit your table a lot.",
  },
  SF1: {
    id: "Personalities.description.SF.first",
    defaultMessage:
      "Quick rounds are your thing: most of your plays were over in no time.",
  },
  SF2: {
    id: "Personalities.description.SF.second",
    defaultMessage:
      "You take your time: your favorite games fill a whole evening.",
  },
});

const AXIS_TEXTS: Record<
  PersonalityAxis,
  readonly [
    readonly [MessageDescriptor, MessageDescriptor],
    readonly [MessageDescriptor, MessageDescriptor],
  ]
> = {
  [PersonalityAxis.ExplorerLoyalist]: [
    [PoleTitles.EL1, PoleDescriptions.EL1],
    [PoleTitles.EL2, PoleDescriptions.EL2],
  ],
  [PersonalityAxis.DuelistParty]: [
    [PoleTitles.DP1, PoleDescriptions.DP1],
    [PoleTitles.DP2, PoleDescriptions.DP2],
  ],
  [PersonalityAxis.RivalTeam]: [
    [PoleTitles.RT1, PoleDescriptions.RT1],
    [PoleTitles.RT2, PoleDescriptions.RT2],
  ],
  [PersonalityAxis.SnackerFeaster]: [
    [PoleTitles.SF1, PoleDescriptions.SF1],
    [PoleTitles.SF2, PoleDescriptions.SF2],
  ],
};

interface PersonalityTexts {
  title: MessageDescriptor;
  description: MessageDescriptor;
}

/** The title and description of the dominant axis's pole. */
export function getPersonalityTexts(
  personality: Personality,
): PersonalityTexts {
  const dominant = personality.axes.find(
    (axis) => axis.axis === personality.dominantAxis,
  )!;
  const [title, description] =
    AXIS_TEXTS[dominant.axis][dominant.isFirstPole ? 0 : 1];
  return { title, description };
}

export const AxisPoleLabels = defineMessages({
  EL1: { id: "Personalities.axis.EL.first", defaultMessage: "Discoveries" },
  EL2: { id: "Personalities.axis.EL.second", defaultMessage: "Favorites" },
  DP1: { id: "Personalities.axis.DP.first", defaultMessage: "Small tables" },
  DP2: { id: "Personalities.axis.DP.second", defaultMessage: "Big tables" },
  RT1: {
    id: "Personalities.axis.RT.first",
    defaultMessage: "Against each other",
  },
  RT2: { id: "Personalities.axis.RT.second", defaultMessage: "Together" },
  SF1: { id: "Personalities.axis.SF.first", defaultMessage: "Short games" },
  SF2: { id: "Personalities.axis.SF.second", defaultMessage: "Long games" },
});

export const AXIS_POLES: Record<
  PersonalityAxis,
  readonly [MessageDescriptor, MessageDescriptor]
> = {
  [PersonalityAxis.ExplorerLoyalist]: [AxisPoleLabels.EL1, AxisPoleLabels.EL2],
  [PersonalityAxis.DuelistParty]: [AxisPoleLabels.DP1, AxisPoleLabels.DP2],
  [PersonalityAxis.RivalTeam]: [AxisPoleLabels.RT1, AxisPoleLabels.RT2],
  [PersonalityAxis.SnackerFeaster]: [AxisPoleLabels.SF1, AxisPoleLabels.SF2],
};
