import { screen } from "@testing-library/react";
import type { ReactNode } from "react";

import { buildCardSequence } from "@/components/views/StoryView/cards/catalog";
import RivalryCard from "@/components/views/StoryView/cards/competition/RivalryCard";
import WinRatesCard from "@/components/views/StoryView/cards/competition/WinRatesCard";
import GamingAgeCard from "@/components/views/StoryView/cards/games/GamingAgeCard";
import PlayerCountsCard from "@/components/views/StoryView/cards/plays/PlayerCountsCard";
import PlaysCard from "@/components/views/StoryView/cards/plays/PlaysCard";
import PersonalityCard from "@/components/views/StoryView/cards/profile/PersonalityCard";
import { StoryContext } from "@/components/views/StoryView/contexts/StoryContext";
import { computeYearStatsAsync } from "@/stats/computeYearStats";
import { PersonalityAxis } from "@/stats/profile/personality";
import { PreviousYearKind } from "@/stats/social/rivalry";

import { ME, createDataset, createRawGame } from "@test/helpers/fixtures";
import { renderWithIntl } from "@test/helpers/renderWithIntl";

const ds = createDataset({
  games: [createRawGame(10, "Quizzle"), createRawGame(11, "Drift")],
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

describe("PlayerCountsCard", () => {
  it("names a most common count above 8 with its own share", () => {
    renderInStory(
      <PlayerCountsCard
        counts={{
          distribution: [
            { playerCount: 2, plays: 40 },
            { playerCount: 8, plays: 30 },
            { playerCount: 9, plays: 50 },
            { playerCount: 10, plays: 45 },
          ],
          mostCommon: 9,
          largest: { playerCount: 10, gameId: 10 },
        }}
        hasDuelistBadge={false}
      />,
    );
    expect(screen.getByText("9 players")).toBeInTheDocument();
    // 50 of 165 plays, not the 125 plays of the "8+" bar.
    expect(
      screen.getByText(/^30% of your plays were with 9 players/),
    ).toBeInTheDocument();
    expect(screen.getByText("8+")).toBeInTheDocument();
  });

  it("labels the last bar 8 without a plus when no play had more players", () => {
    renderInStory(
      <PlayerCountsCard
        counts={{
          distribution: [
            { playerCount: 2, plays: 40 },
            { playerCount: 8, plays: 30 },
          ],
          mostCommon: 2,
          largest: { playerCount: 8, gameId: 10 },
        }}
        hasDuelistBadge={false}
      />,
    );

    expect(screen.getByText("8")).toBeInTheDocument();
    expect(screen.queryByText("8+")).not.toBeInTheDocument();
  });
});

describe("GamingAgeCard", () => {
  it("shows a gaming age of 0 as brand new games", () => {
    expect(
      buildCardSequence({
        ...stats,
        gamingAge: { age: 0, newReleaseShare: 0.8 },
      }).map((card) => card.id),
    ).toContain("G10");
    renderInStory(<GamingAgeCard age={{ age: 0, newReleaseShare: 0.8 }} />);
    expect(
      screen.getByText("years old: your games are typically brand new"),
    ).toBeInTheDocument();
  });
});

describe("WinRatesCard", () => {
  it("shows the overall rate, and each kind of play with a bar below", () => {
    renderInStory(
      <WinRatesCard
        winRates={{
          competitive: { wins: 180, losses: 120, rate: 0.6 },
          coop: { wins: 20, losses: 30, rate: 0.4 },
          overall: { wins: 200, losses: 150, rate: 200 / 350 },
        }}
      />,
    );
    expect(screen.getByText("57%")).toBeInTheDocument();
    expect(
      screen.getByText("of your plays ended in a win for you"),
    ).toBeInTheDocument();
    expect(screen.getByText("60% wins")).toBeInTheDocument();
    expect(screen.getByText("40% wins")).toBeInTheDocument();
  });

  it("notes only the standout game further from a 50% win rate", () => {
    renderInStory(
      <WinRatesCard
        winRates={{
          competitive: {
            wins: 180,
            losses: 120,
            rate: 0.6,
            standout: { gameId: 10, wins: 8, plays: 9 },
          },
          coop: {
            wins: 20,
            losses: 30,
            rate: 0.4,
            standout: { gameId: 11, wins: 1, plays: 12 },
          },
          overall: { wins: 200, losses: 150, rate: 200 / 350 },
        }}
      />,
    );
    expect(
      screen.getByText("«Drift» remains your final boss: 1 of 12 plays won."),
    ).toBeInTheDocument();
    expect(screen.queryByText(/Quizzle/)).not.toBeInTheDocument();
  });

  it("names the only kind of play in a sentence instead of the box", () => {
    renderInStory(
      <WinRatesCard
        winRates={{
          coop: { wins: 20, losses: 30, rate: 0.4 },
          overall: { wins: 20, losses: 30, rate: 0.4 },
        }}
      />,
    );
    expect(
      screen.getByText("Together you won 20 co-op plays and lost 30."),
    ).toBeInTheDocument();
    expect(screen.queryByText("Co-op")).not.toBeInTheDocument();
    expect(screen.queryByText(/wins$/)).not.toBeInTheDocument();
  });
});

describe("PersonalityCard", () => {
  it("never rounds a value onto the other side of its threshold", () => {
    const axis = (
      axis: PersonalityAxis,
      value: number,
      threshold: number,
      isFirstPole: boolean,
    ) => ({
      axis,
      value,
      threshold,
      isFirstPole,
      position: 0.5,
      isBeyondScale: false,
    });
    renderInStory(
      <PersonalityCard
        personality={{
          dominantAxis: PersonalityAxis.DuelistParty,
          axes: [
            axis(PersonalityAxis.ExplorerLoyalist, 0.249, 0.25, false),
            axis(PersonalityAxis.DuelistParty, 4, 3.5, false),
            axis(PersonalityAxis.RivalTeam, 0.495, 0.5, false),
            axis(PersonalityAxis.SnackerFeaster, 45.4, 45, false),
          ],
        }}
      />,
    );
    expect(screen.getByText("24% first plays")).toBeInTheDocument();
    expect(screen.getByText("49% competitive")).toBeInTheDocument();
    expect(screen.getByText("46 min")).toBeInTheDocument();
  });

  it.each([
    [1, "The Soloist", "1 player"],
    [2, "The Duelist", "2 players"],
  ])("titles a median of %d players", (value, title, label) => {
    renderInStory(
      <PersonalityCard
        personality={{
          dominantAxis: PersonalityAxis.DuelistParty,
          axes: [
            {
              axis: PersonalityAxis.DuelistParty,
              value,
              threshold: 3.5,
              isFirstPole: true,
              position: 0,
              isBeyondScale: false,
            },
          ],
        }}
      />,
    );
    expect(screen.getByText(title)).toBeInTheDocument();
    expect(screen.getByText(label)).toBeInTheDocument();
  });
});

describe("PlaysCard", () => {
  const totals = (plays: number, previousYearPlays: number) => ({
    plays,
    distinctGames: 1,
    newToMe: 0,
    daysPlayed: 1,
    periodDays: 365,
    previousYearPlays,
    isPartial: false,
  });

  it("says about as many when the change rounds to 0%", () => {
    renderInStory(<PlaysCard totals={totals(1001, 1000)} />);
    expect(screen.getByText("About as many as in 2025.")).toBeInTheDocument();
  });

  it("gives the change in percent otherwise", () => {
    renderInStory(<PlaysCard totals={totals(1010, 1000)} />);
    expect(screen.getByText("1% more than in 2025.")).toBeInTheDocument();
  });
});

describe("RivalryCard", () => {
  it("names the player in the comparison with the previous year", () => {
    renderInStory(
      <RivalryCard
        rivalry={{
          beats: [],
          losesTo: [],
          previousYear: {
            kind: PreviousYearKind.SameNemesis,
            year: 2025,
            playerId: ME,
            wins: 1,
            losses: 4,
          },
        }}
      />,
    );
    expect(
      screen.getByText(
        `Old habits die hard: ${ds.players.get(ME)!.name} was already your nemesis in 2025.`,
      ),
    ).toBeInTheDocument();
  });
});
