import { defineMessages } from "react-intl";

export const Units = defineMessages<{
  plays: { count: number };
  points: { count: number };
  hoursMinutesShort: { hours: string; minutes: string };
}>({
  plays: {
    id: "Units.plays",
    defaultMessage: "{count, plural, one {play} other {plays}}",
  },
  points: {
    id: "Units.points",
    defaultMessage: "{count, plural, one {point} other {points}}",
  },
  hoursMinutesShort: {
    id: "Units.hoursMinutesShort",
    defaultMessage: "{hours} hr {minutes} min",
  },
});
