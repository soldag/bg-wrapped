import { screen } from "@testing-library/react";

import NewToYouCard from "@/components/views/StoryView/cards/games/NewToYouCard";
import type { Totals } from "@/stats/play/totals";

import { renderWithIntl } from "@test/helpers/renderWithIntl";

function totals(newToMe: number, periodDays = 365): Totals {
  return {
    plays: 500,
    minutes: 30_000,
    distinctGames: 150,
    newToMe,
    daysPlayed: 200,
    periodDays,
    isPartial: periodDays < 365,
  };
}

describe("NewToYouCard", () => {
  it.each([
    [4, 365, "You stuck to what you know."],
    [5, 365, "That's a new game every 10 weeks."],
    [25, 365, "That's a new game every 2 weeks."],
    [26, 365, "That's a new game every 14 days."],
    [60, 257, "That's a new game every 4 days."],
    [400, 365, "More than one new game a day. Do you even sleep?"],
  ])("shows a fitting chip for %i new games", (count, days, text) => {
    renderWithIntl(<NewToYouCard totals={totals(count, days)} />);
    expect(screen.getByText(text)).toBeInTheDocument();
  });
});
