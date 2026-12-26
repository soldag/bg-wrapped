import { type MessageDescriptor, defineMessages } from "react-intl";

import { type Personality, PersonalityAxis } from "@/stats/profile/personality";

export const PoleTitles = defineMessages({
  EL1: { id: "Personalities.title.EL.first", defaultMessage: "The Explorer" },
  EL2: { id: "Personalities.title.EL.second", defaultMessage: "The Loyalist" },
  DP1: { id: "Personalities.title.DP.first", defaultMessage: "The Duelist" },
  DP1Solo: {
    id: "Personalities.title.DP.solo",
    defaultMessage: "The Soloist",
  },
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
      "At least one in four plays was a game you'd never played before.",
  },
  EL2: {
    id: "Personalities.description.EL.second",
    defaultMessage:
      "You'd rather play what you already know.",
  },
  DP1: {
    id: "Personalities.description.DP.first",
    defaultMessage:
      "You don't need a big group to have fun.",
  },
  DP1Solo: {
    id: "Personalities.description.DP.solo",
    defaultMessage: "You don't need anyone else to play.",
  },
  DP2: {
    id: "Personalities.description.DP.second",
    defaultMessage:
      "You like a full table.",
  },
  RT1: {
    id: "Personalities.description.RT.first",
    defaultMessage:
      "There are no friends at the game table.",
  },
  RT2: {
    id: "Personalities.description.RT.second",
    defaultMessage:
      "Most of the time, you won together or lost together.",
  },
  SF1: {
    id: "Personalities.description.SF.first",
    defaultMessage:
      "You'd rather play three short games than one long one.",
  },
  SF2: {
    id: "Personalities.description.SF.second",
    defaultMessage:
      "You don't mind when a good game takes its time.",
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
  // A median of one player: mostly solo plays, so "The Duelist" would be wrong.
  if (dominant.axis === PersonalityAxis.DuelistParty && dominant.value === 1) {
    return {
      title: PoleTitles.DP1Solo,
      description: PoleDescriptions.DP1Solo,
    };
  }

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
