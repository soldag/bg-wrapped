import { screen } from "@testing-library/react";

import LongestDayCard from "@/components/views/StoryView/cards/plays/LongestDayCard";
import { StoryContext } from "@/components/views/StoryView/contexts/StoryContext";
import { computeYearStatsAsync } from "@/stats/computeYearStats";
import type { LongestDay } from "@/stats/play/longestDay";

import { ME, createDataset, createRawGame } from "@test/helpers/fixtures";
import { renderWithIntl } from "@test/helpers/renderWithIntl";

const ds = createDataset({
  games: [createRawGame(10, "Quizzle"), createRawGame(11, "Galactic Throne")],
  plays: [{ game: 10, date: "2026-01-01", players: [ME] }],
});

const stats = await computeYearStatsAsync(ds, 2026, ME);

function renderDay(day: Partial<LongestDay>) {
  renderWithIntl(
    <StoryContext
      value={{
        dataset: ds,
        stats,
        subject: ds.players.get(ME)!,
        subjectPossessive: "Hugo's",
      }}
    >
      <LongestDayCard
        day={{
          date: "2026-08-22",
          minutes: 300,
          games: [
            { gameId: 10, minutes: 150 },
            { gameId: 11, minutes: 150 },
          ],
          averageMinutes: 120,
          ...day,
        }}
      />
    </StoryContext>,
  );
}

describe("LongestDayCard", () => {
  it("names the game that took most of the day", () => {
    renderDay({
      minutes: 540,
      games: [
        { gameId: 11, minutes: 420 },
        { gameId: 10, minutes: 120 },
      ],
    });
    expect(
      screen.getByText(
        "«Galactic Throne» was on the table for more than half of the time.",
      ),
    ).toBeInTheDocument();
  });

  it("compares long days without a main game", () => {
    renderDay({
      minutes: 540,
      games: [
        { gameId: 10, minutes: 270 },
        { gameId: 11, minutes: 270 },
      ],
    });
    expect(
      screen.getByText("At the office, you'd have logged overtime for that."),
    ).toBeInTheDocument();
  });

  it("compares shorter days with the average game day", () => {
    renderDay({});
    expect(
      screen.getByText("Your average game day lasts 2 hours."),
    ).toBeInTheDocument();
  });
});
