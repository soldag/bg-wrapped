import { defineMessages } from "react-intl";

import { BadgeId } from "@/types/badges";

export const BadgeNames = defineMessages({
  [BadgeId.Comeback]: {
    id: "Badges.comeback.name",
    defaultMessage: "Comeback",
  },
  [BadgeId.DiscoveryDuo]: {
    id: "Badges.discoveryDuo.name",
    defaultMessage: "Discovery duo",
  },
  [BadgeId.LateToTheParty]: {
    id: "Badges.lateToTheParty.name",
    defaultMessage: "Late to the party",
  },
  [BadgeId.FinallyPlayed]: {
    id: "Badges.finallyPlayed.name",
    defaultMessage: "Finally played",
  },
  [BadgeId.SoreLoser]: {
    id: "Badges.soreLoser.name",
    defaultMessage: "Sore loser",
  },
  [BadgeId.ShoppingSpree]: {
    id: "Badges.shoppingSpree.name",
    defaultMessage: "Shopping spree",
  },
  [BadgeId.Clingy]: { id: "Badges.clingy.name", defaultMessage: "Clingy" },
  [BadgeId.PennyPincher]: {
    id: "Badges.pennyPincher.name",
    defaultMessage: "Penny pincher",
  },
  [BadgeId.MarieKondo]: {
    id: "Badges.marieKondo.name",
    defaultMessage: "Marie Kondo",
  },
  [BadgeId.PointHunter]: {
    id: "Badges.pointHunter.name",
    defaultMessage: "Point hunter",
  },
  [BadgeId.PointMillionaire]: {
    id: "Badges.pointMillionaire.name",
    defaultMessage: "Point millionaire",
  },
  [BadgeId.PhotoFinish]: {
    id: "Badges.photoFinish.name",
    defaultMessage: "Photo finisher",
  },
  [BadgeId.PatienceAward]: {
    id: "Badges.patienceAward.name",
    defaultMessage: "Test of patience",
  },
  [BadgeId.Freeloader]: {
    id: "Badges.freeloader.name",
    defaultMessage: "Freeloader",
  },
  [BadgeId.Duelist]: { id: "Badges.duelist.name", defaultMessage: "Duelist" },
  [BadgeId.DigitalNomad]: {
    id: "Badges.digitalNomad.name",
    defaultMessage: "Digital Nomad",
  },
});

/** Worded as a goal, so it reads right for earned and missed badges. */
export const BadgeConditions = defineMessages({
  [BadgeId.Comeback]: {
    id: "Badges.comeback.condition",
    defaultMessage: "Play with someone again after more than a year apart.",
  },
  [BadgeId.DiscoveryDuo]: {
    id: "Badges.discoveryDuo.condition",
    defaultMessage:
      "Discover at least 5\u00a0new games and a quarter of all your new games with one person.",
  },
  [BadgeId.LateToTheParty]: {
    id: "Badges.lateToTheParty.condition",
    defaultMessage:
      "Play a game for the first time that is at least 5\u00a0years old.",
  },
  [BadgeId.FinallyPlayed]: {
    id: "Badges.finallyPlayed.condition",
    defaultMessage:
      "First play one of your games after owning it for at least a year.",
  },
  [BadgeId.SoreLoser]: {
    id: "Badges.soreLoser.condition",
    defaultMessage:
      "Part with a game in which you won at most a quarter of your plays.",
  },
  [BadgeId.ShoppingSpree]: {
    id: "Badges.shoppingSpree.condition",
    defaultMessage: "Grow your collection by at least 15\u00a0%.",
  },
  [BadgeId.Clingy]: {
    id: "Badges.clingy.condition",
    defaultMessage:
      "Part with none of at least 50\u00a0games on your shelf.",
  },
  [BadgeId.PennyPincher]: {
    id: "Badges.pennyPincher.condition",
    defaultMessage:
      "Add at most 3\u00a0games to a collection of at least 50\u00a0games.",
  },
  [BadgeId.MarieKondo]: {
    id: "Badges.marieKondo.condition",
    defaultMessage: "Part with more games than you add.",
  },
  [BadgeId.PointHunter]: {
    id: "Badges.pointHunter.condition",
    defaultMessage: "Score at least 100,000\u00a0points.",
  },
  [BadgeId.PointMillionaire]: {
    id: "Badges.pointMillionaire.condition",
    defaultMessage: "Score at least a million points.",
  },
  [BadgeId.PhotoFinish]: {
    id: "Badges.photoFinish.condition",
    defaultMessage: "Win at least 3\u00a0plays on a tiebreaker.",
  },
  [BadgeId.PatienceAward]: {
    id: "Badges.patienceAward.condition",
    defaultMessage:
      "Get a game that was on your wishlist for at least 6\u00a0months.",
  },
  [BadgeId.Freeloader]: {
    id: "Badges.freeloader.condition",
    defaultMessage: "Play someone else's game in at least 30\u00a0% of your in-person plays.",
  },
  [BadgeId.Duelist]: {
    id: "Badges.duelist.condition",
    defaultMessage: "Play more than half of your plays with two players.",
  },
  [BadgeId.DigitalNomad]: {
    id: "Badges.digitalNomad.condition",
    defaultMessage: "Play at least 20\u00a0% of your plays online.",
  },
});
