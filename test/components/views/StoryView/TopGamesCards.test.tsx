import { screen } from "@testing-library/react";
import type { ReactNode } from "react";

import TopGamesByTimeCard from "@/components/views/StoryView/cards/games/TopGamesByTimeCard";
import TopGamesCard from "@/components/views/StoryView/cards/games/TopGamesCard";
import { StoryContext } from "@/components/views/StoryView/contexts/StoryContext";
import { computeYearStatsAsync } from "@/stats/computeYearStats";
import type { TopGame } from "@/stats/play/topGames";
import type { IsoDate } from "@/utils/date";

import { ME, createDataset, createRawGame } from "@test/helpers/fixtures";
import { renderWithIntl } from "@test/helpers/renderWithIntl";

const ds = createDataset({
  games: [
    createRawGame(10, "Quizzle"),
    createRawGame(11, "Storm Island"),
    createRawGame(12, "Drift"),
  ],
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

/** A top game with its most plays on one day in February. */
function createTopGame(
  gameId: number,
  plays: number,
  dayPlays = 1,
  date: IsoDate = "2026-02-07",
): TopGame {
  return { gameId, plays, busiestDay: { date, plays: dayPlays } };
}

describe("TopGamesCard", () => {
  it("shows the top games' share of all plays", () => {
    renderInStory(
      <TopGamesCard
        games={[createTopGame(10, 30), createTopGame(11, 10)]}
        totalPlays={160}
      />,
    );
    expect(
      screen.getByText("Together, these 2 games make up 25% of your plays."),
    ).toBeInTheDocument();
  });

  it("notes the share of only the games that fit the card", () => {
    vi.spyOn(HTMLElement.prototype, "offsetParent", "get").mockReturnValue(
      null,
    );
    // Too tall with 3 rows.
    vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockImplementation(
      () => (screen.queryByText("Drift") ? 1 : 0),
    );
    renderInStory(
      <TopGamesCard
        games={[
          createTopGame(10, 30),
          createTopGame(11, 10),
          // Its busy day isn't mentioned either.
          createTopGame(12, 10, 10),
        ]}
        totalPlays={160}
      />,
    );
    expect(
      screen.getByText("Together, these 2 games make up 25% of your plays."),
    ).toBeInTheDocument();
    vi.restoreAllMocks();
  });

  it("has no note when the share rounds to 100%", () => {
    renderInStory(
      <TopGamesCard
        games={[createTopGame(10, 300), createTopGame(11, 99)]}
        totalPlays={400}
      />,
    );
    expect(screen.queryByText(/make up/)).not.toBeInTheDocument();
  });

  it("notes a day with at least 8 plays of a game instead of the share", () => {
    renderInStory(
      <TopGamesCard
        games={[createTopGame(10, 30, 7), createTopGame(11, 10, 8)]}
        totalPlays={160}
      />,
    );
    expect(
      screen.getByText(
        "One more round? On February 7, you played «Storm Island» 8 times.",
      ),
    ).toBeInTheDocument();
    expect(screen.queryByText(/make up/)).not.toBeInTheDocument();
  });

  it("keeps the share when no day has 8 plays of a game", () => {
    renderInStory(
      <TopGamesCard
        games={[createTopGame(10, 30, 7), createTopGame(11, 10, 7)]}
        totalPlays={160}
      />,
    );
    expect(screen.getByText(/make up 25%/)).toBeInTheDocument();
    expect(screen.queryByText(/One more round/)).not.toBeInTheDocument();
  });

  it("notes the higher ranked game when the busiest days tie", () => {
    renderInStory(
      <TopGamesCard
        games={[
          createTopGame(10, 30, 9, "2026-05-01"),
          createTopGame(11, 10, 9),
        ]}
      />,
    );
    expect(
      screen.getByText(
        "One more round? On May 1, you played «Quizzle» 9 times.",
      ),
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
    expect(screen.getByText("in 30 plays")).toBeInTheDocument();
    expect(screen.getByText("in 3 plays")).toBeInTheDocument();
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
