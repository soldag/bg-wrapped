import { defineMessages } from "react-intl";

export const Units = defineMessages<{
  plays: { count: number };
  inPlays: { count: number };
  points: { count: number };
  days: { count: number };
  months: { count: number };
  hoursMinutesShort: { hours: string; minutes: string };
}>({
  plays: {
    id: "Units.plays",
    defaultMessage: "{count, plural, one {play} other {plays}}",
  },
  inPlays: {
    id: "Units.inPlays",
    defaultMessage: "in {count, plural, one {#\u00a0play} other {#\u00a0plays}}",
  },
  points: {
    id: "Units.points",
    defaultMessage: "{count, plural, one {point} other {points}}",
  },
  days: {
    id: "Units.days",
    defaultMessage: "{count, plural, one {day} other {days}}",
  },
  months: {
    id: "Units.months",
    defaultMessage: "{count, plural, one {month} other {months}}",
  },
  hoursMinutesShort: {
    id: "Units.hoursMinutesShort",
    defaultMessage: "{hours}\u00a0hr {minutes}\u00a0min",
  },
});
