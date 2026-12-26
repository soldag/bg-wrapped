import { screen } from "@testing-library/react";

import NewToYouCard from "@/components/views/StoryView/cards/games/NewToYouCard";
import { StoryContext } from "@/components/views/StoryView/contexts/StoryContext";
import { computeYearStatsAsync } from "@/stats/computeYearStats";
import type { Totals } from "@/stats/play/totals";

import { ME, createDataset, createRawGame } from "@test/helpers/fixtures";
import { renderWithIntl } from "@test/helpers/renderWithIntl";

const ds = createDataset({
  games: [createRawGame(10, "Quizzle")],
  plays: [{ game: 10, date: "2026-01-01", players: [ME] }],
});

const stats = await computeYearStatsAsync(ds, 2026, ME);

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

function renderCard(newToMe: number, periodDays?: number) {
  renderWithIntl(
    <StoryContext
      value={{
        dataset: ds,
        stats,
        subject: ds.players.get(ME)!,
        subjectPossessive: "Hugo's",
      }}
    >
      <NewToYouCard totals={totals(newToMe, periodDays)} />
    </StoryContext>,
  );
}

describe("NewToYouCard", () => {
  it.each([
    [5, 365, "On average, you got to know a new game every 10 weeks."],
    [25, 365, "On average, you got to know a new game every 2 weeks."],
    [26, 365, "On average, you got to know a new game every 14 days."],
    [60, 257, "On average, you got to know a new game every 4 days."],
    [
      400,
      365,
      "That's more than one a day. Who explains all the rules to you?",
    ],
  ])("shows a fitting note for %i new games", (count, days, text) => {
    renderCard(count, days);
    expect(screen.getByText(text)).toBeInTheDocument();
  });

  it("has no note for fewer than 5 new games", () => {
    renderCard(4);
    expect(screen.queryByText(/On average/)).not.toBeInTheDocument();
  });
});
