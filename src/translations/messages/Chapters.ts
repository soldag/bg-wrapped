import { defineMessages } from "react-intl";

export const ChapterNames = defineMessages({
  plays: { id: "Chapters.plays.name", defaultMessage: "Plays" },
  games: { id: "Chapters.games.name", defaultMessage: "Games" },
  social: { id: "Chapters.social.name", defaultMessage: "Social" },
  competition: {
    id: "Chapters.competition.name",
    defaultMessage: "Competition",
  },
  collection: { id: "Chapters.collection.name", defaultMessage: "Collection" },
  profile: { id: "Chapters.profile.name", defaultMessage: "Wrap-up" },
});

export const ChapterTaglines = defineMessages({
  plays: {
    id: "Chapters.plays.tagline",
    defaultMessage: "How much, when and where you played.",
  },
  games: {
    id: "Chapters.games.tagline",
    defaultMessage: "The games that shaped your year.",
  },
  social: {
    id: "Chapters.social.tagline",
    defaultMessage: "The people you played with.",
  },
  competition: {
    id: "Chapters.competition.tagline",
    defaultMessage: "Wins, losses and grudges.",
  },
  collection: {
    id: "Chapters.collection.tagline",
    defaultMessage: "What joined your shelf and what left it.",
  },
  profile: {
    id: "Chapters.profile.tagline",
    defaultMessage: "So… what kind of player are you?",
  },
});
