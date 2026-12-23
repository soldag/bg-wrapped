import { screen } from "@testing-library/react";
import type { ReactNode } from "react";

import TopGamesByTimeCard from "@/components/views/StoryView/cards/games/TopGamesByTimeCard";
import TopGamesCard from "@/components/views/StoryView/cards/games/TopGamesCard";
import { StoryContext } from "@/components/views/StoryView/contexts/StoryContext";
import { computeYearStatsAsync } from "@/stats/computeYearStats";

import { ME, createDataset, createRawGame } from "@test/helpers/fixtures";
import { renderWithIntl } from "@test/helpers/renderWithIntl";

const ds = createDataset({
  games: [createRawGame(10, "Quizzle"), createRawGame(11, "Storm Island")],
  plays: [{ game: 10, date: "2026-01-01", players: [ME] }],
});

const stats = await computeYearStatsAsync(ds, 2026, ME);

function renderInStory(children: ReactNode) {
  renderWithIntl(
    <StoryContext
      value={{
        dataset: ds,
        stats,
        subject: ds.players.get(ME)!,
        subjectPossessive: "Hugo's",
      }}
    >
      {children}
    </StoryContext>,
  );
}

describe("TopGamesCard", () => {
  it("shows the top games' share of all plays", () => {
    renderInStory(
      <TopGamesCard
        games={[
          { gameId: 10, plays: 30 },
          { gameId: 11, plays: 10 },
        ]}
        totalPlays={160}
      />,
    );
    expect(
      screen.getByText("Your top 2 make up 25% of all your plays."),
    ).toBeInTheDocument();
  });
});

describe("TopGamesByTimeCard", () => {
  it("features the listed game with the longest average play", () => {
    renderInStory(
      <TopGamesByTimeCard
        games={[
          { gameId: 10, minutes: 900, plays: 30 },
          { gameId: 11, minutes: 630, plays: 3 },
        ]}
      />,
    );
    expect(
      screen.getByText(
        /^«Storm Island» took 3\.5\shours per play on average\.$/,
      ),
    ).toBeInTheDocument();
  });

  it("gives short averages in minutes", () => {
    renderInStory(
      <TopGamesByTimeCard
        games={[
          { gameId: 10, minutes: 900, plays: 30 },
          { gameId: 11, minutes: 80, plays: 2 },
        ]}
      />,
    );
    expect(
      screen.getByText(
        /^«Storm Island» took 40\sminutes per play on average\.$/,
      ),
    ).toBeInTheDocument();
  });
});
