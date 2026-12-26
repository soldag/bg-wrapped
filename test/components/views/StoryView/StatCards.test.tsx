import { screen } from "@testing-library/react";
import type { ReactNode } from "react";

import { buildCardSequence } from "@/components/views/StoryView/cards/catalog";
import MoneySpentCard from "@/components/views/StoryView/cards/collection/MoneySpentCard";
import ShelfOfShameCard from "@/components/views/StoryView/cards/collection/ShelfOfShameCard";
import ShelfUtilizationCard from "@/components/views/StoryView/cards/collection/ShelfUtilizationCard";
import PhotoFinishCard from "@/components/views/StoryView/cards/competition/PhotoFinishCard";
import PointsCard from "@/components/views/StoryView/cards/competition/PointsCard";
import RivalryCard from "@/components/views/StoryView/cards/competition/RivalryCard";
import WinRatesCard from "@/components/views/StoryView/cards/competition/WinRatesCard";
import WinStreakCard from "@/components/views/StoryView/cards/competition/WinStreakCard";
import CooledOffCard from "@/components/views/StoryView/cards/games/CooledOffCard";
import DistinctGamesCard from "@/components/views/StoryView/cards/games/DistinctGamesCard";
import GamingAgeCard from "@/components/views/StoryView/cards/games/GamingAgeCard";
import KeepersCard from "@/components/views/StoryView/cards/games/KeepersCard";
import LocationsCard from "@/components/views/StoryView/cards/plays/LocationsCard";
import MilestoneCard from "@/components/views/StoryView/cards/plays/MilestoneCard";
import PlayerCountsCard from "@/components/views/StoryView/cards/plays/PlayerCountsCard";
import PlaysCard from "@/components/views/StoryView/cards/plays/PlaysCard";
import PersonalityCard from "@/components/views/StoryView/cards/profile/PersonalityCard";
import BusiestDayCard from "@/components/views/StoryView/cards/social/BusiestDayCard";
import CoPlayerCountCard from "@/components/views/StoryView/cards/social/CoPlayerCountCard";
import NewPeopleCard from "@/components/views/StoryView/cards/social/NewPeopleCard";
import StandingDateCard from "@/components/views/StoryView/cards/social/StandingDateCard";
import { StoryContext } from "@/components/views/StoryView/contexts/StoryContext";
import type { WinStreak } from "@/stats/competition/streaks";
import { computeYearStatsAsync } from "@/stats/computeYearStats";
import { PersonalityAxis } from "@/stats/profile/personality";
import { PreviousYearKind } from "@/stats/social/rivalry";

import { ME, createDataset, createRawGame } from "@test/helpers/fixtures";
import { renderWithIntl } from "@test/helpers/renderWithIntl";

const ds = createDataset({
  games: [createRawGame(10, "Quizzle"), createRawGame(11, "Drift")],
  locations: [{ id: 1, name: "Spielkeller" }],
  plays: [{ game: 10, date: "2026-01-01", players: [ME] }],
});

const stats = await computeYearStatsAsync(ds, 2026, ME);

function renderInStory(children: ReactNode) {
  return renderWithIntl(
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

describe("CoPlayerCountCard", () => {
  it.each([
    { regulars: 0, isShown: false },
    { regulars: 3, isShown: true },
    { regulars: 8, isShown: false },
  ])("notes $regulars of 8 regulars: $isShown", ({ regulars, isShown }) => {
    renderInStory(
      <CoPlayerCountCard
        coPlayers={{ ranking: [], distinct: 8, regulars, isByTime: true }}
      />,
    );
    const note = screen.queryByText(/played with you on at least 10 days/);
    expect(note !== null).toBe(isShown);
  });
});

describe("NewPeopleCard", () => {
  it.each([
    { count: 5, returned: 2, note: "2 of them sat at your table again later." },
    {
      count: 5,
      returned: 5,
      note: "And all of them sat at your table again later.",
    },
    {
      count: 1,
      returned: 1,
      note: "And you sat at the table together again later.",
    },
  ])("notes that $returned of $count returned", ({ note, ...newPeople }) => {
    renderInStory(<NewPeopleCard newPeople={newPeople} />);
    expect(screen.getByText(note)).toBeInTheDocument();
  });

  it("shows no note when nobody returned", () => {
    renderInStory(<NewPeopleCard newPeople={{ count: 5, returned: 0 }} />);
    expect(screen.queryByText(/again later/)).not.toBeInTheDocument();
  });
});

describe("BusiestDayCard", () => {
  const day = { date: "2026-06-20" as const, people: 8, plays: 6, games: 5 };

  it.each([
    {
      note: "3 of them played with you for the first time that day.",
      details: { newPeople: 3, locationId: 1 },
    },
    {
      note: "All plays took place in the same spot: Spielkeller.",
      details: { newPeople: 2, locationId: 1 },
    },
    {
      note: "5 different games hit the table.",
      details: { newPeople: 0 },
    },
    {
      note: "Only «Quizzle» hit the table.",
      details: { newPeople: 0, games: 1, gameId: 10 },
    },
  ])("notes: $note", ({ note, details }) => {
    renderInStory(<BusiestDayCard day={{ ...day, ...details }} />);
    expect(screen.getByText(note)).toBeInTheDocument();
  });
});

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
      screen.getByText(/It made up 30% of your plays/),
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
      screen.getByText(
        "years was the average age of your games in 2026, so they were brand new",
      ),
    ).toBeInTheDocument();
  });

  it.each([
    {
      share: 0,
      note: "You simply sat out the hype around new releases in 2026.",
    },
    {
      share: 0.004,
      note: "Less than 1% of your plays were new releases from 2025 and 2026.",
    },
    {
      share: 0.005,
      note: "1% of your plays were new releases from 2025 and 2026.",
    },
  ])("fits a new release share of $share", ({ share, note }) => {
    renderInStory(<GamingAgeCard age={{ age: 4, newReleaseShare: share }} />);
    expect(screen.getByText(note)).toBeInTheDocument();
  });
});

describe("MilestoneCard", () => {
  const milestone = {
    plays: 1500,
    gameId: 10,
    date: "2026-03-14" as const,
  };

  it("names the game and date of the milestone play", () => {
    renderInStory(<MilestoneCard milestone={milestone} />);
    expect(screen.getByText("Quizzle")).toBeInTheDocument();
    expect(screen.getByText("1,500")).toBeInTheDocument();
    expect(
      screen.getByText("plays logged in total by March 14"),
    ).toBeInTheDocument();
  });
});

describe("CooledOffCard", () => {
  it.each([
    {
      plays: 1,
      isPartial: false,
      label: "plays the year before, only 1 in 2026",
    },
    {
      plays: 0,
      isPartial: false,
      label: "plays the year before, none in 2026",
    },
    {
      plays: 2,
      isPartial: true,
      label: "plays by this time the year before, only 2 in 2026",
    },
  ])("compares the years: $label", ({ label, ...details }) => {
    renderInStory(
      <CooledOffCard
        cooledOff={{ gameId: 10, previousPlays: 25, ...details }}
      />,
    );
    expect(screen.getByText("Quizzle")).toBeInTheDocument();
    expect(screen.getByText("25")).toBeInTheDocument();
    expect(screen.getByText(label)).toBeInTheDocument();
  });
});

describe("KeepersCard", () => {
  it("counts the games that stayed and names the most played one", () => {
    renderInStory(
      <KeepersCard
        keepers={{
          count: 9,
          newGames: 40,
          topGame: { gameId: 11, plays: 18 },
        }}
      />,
    );
    expect(screen.getByText("Class of 2025")).toBeInTheDocument();
    expect(screen.getByText("9")).toBeInTheDocument();
    expect(
      screen.getByText("of your 40 new games from 2025 stayed in rotation"),
    ).toBeInTheDocument();
    expect(
      screen.getByText("«Drift» led the way with 18 plays in 2026."),
    ).toBeInTheDocument();
  });
});

describe("StandingDateCard", () => {
  it("shows the co-player, the weeks and the shared plays", () => {
    renderInStory(
      <StandingDateCard
        standingDate={{
          playerId: 2,
          weeks: 18,
          plays: 41,
          start: "2026-01-05",
          end: "2026-05-10",
        }}
      />,
    );
    expect(screen.getByText("Nora")).toBeInTheDocument();
    expect(
      screen.getByText("18 weeks in a row with at least one play"),
    ).toBeInTheDocument();
    expect(
      screen.getByText("In that time, you played together 41 times."),
    ).toBeInTheDocument();
  });
});

describe("WinStreakCard", () => {
  const streak: WinStreak = {
    length: 6,
    start: "2026-02-01",
    end: "2026-02-03",
    gameIds: [10, 11, 10, 11, 10, 11],
    endedBy: { gameId: 10, isCoop: false, playerIds: [2] },
  };

  it.each([
    { endedLosses: undefined, isShown: false },
    { endedLosses: 5, isShown: false },
    { endedLosses: 6, isShown: true },
    { endedLosses: 9, isShown: true },
  ])(
    "notes $endedLosses losses instead of what ended 6 wins: $isShown",
    ({ endedLosses, isShown }) => {
      renderInStory(
        <WinStreakCard streak={streak} endedLosses={endedLosses} />,
      );
      expect(
        screen.getByText(
          isShown
            ? `There was also a streak of ${endedLosses} losses. It ended with a win.`
            : "Then Nora came along and beat you at «Quizzle».",
        ),
      ).toBeInTheDocument();
      expect(screen.queryByText(/came along/) === null).toBe(isShown);
    },
  );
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
    expect(screen.getByText("of your plays were wins")).toBeInTheDocument();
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
      screen.getByText(
        "«Drift» remains your final boss. You won only 1 of 12 plays.",
      ),
    ).toBeInTheDocument();
    expect(screen.queryByText(/Quizzle/)).not.toBeInTheDocument();
  });

  it.each([
    {
      wins: 7,
      note: "You're hard to beat at «Quizzle» and won 7 of 10 plays.",
    },
    {
      wins: 6,
      note: "Your best game was «Quizzle», with 6 wins in 10 plays.",
    },
  ])("fits a best game with $wins of 10 wins", ({ wins, note }) => {
    const tally = { wins: 60, losses: 40, rate: 0.6 };
    renderInStory(
      <WinRatesCard
        winRates={{
          competitive: {
            ...tally,
            standout: { gameId: 10, wins, plays: 10 },
          },
          overall: tally,
        }}
      />,
    );
    expect(screen.getByText(note)).toBeInTheDocument();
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
  });

  it("names the best month below the figure of both kinds of play", () => {
    const tally = { wins: 60, losses: 40, rate: 0.6 };
    const bestMonth = { month: 5, wins: 24, plays: 30 };
    const { unmount } = renderInStory(
      <WinRatesCard
        winRates={{
          competitive: tally,
          coop: tally,
          overall: tally,
          bestMonth,
        }}
      />,
    );
    expect(
      screen.getByText("May was your month, with 24 wins in 30 plays."),
    ).toBeInTheDocument();
    unmount();

    renderInStory(
      <WinRatesCard
        winRates={{ competitive: tally, overall: tally, bestMonth }}
      />,
    );
    expect(
      screen.getByText("You won 60 competitive plays and lost 40."),
    ).toBeInTheDocument();
    expect(screen.queryByText(/your month/)).not.toBeInTheDocument();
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

describe("LocationsCard", () => {
  const ranking = [{ locationId: 1, plays: 12, minutes: 1200, days: 5 }];

  it("shows hours, plays and days when durations are tracked", () => {
    renderInStory(<LocationsCard locations={{ ranking, isByTime: true }} />);
    expect(screen.getByText("20")).toBeInTheDocument();
    expect(screen.getByText("hours")).toBeInTheDocument();
    expect(screen.getByText("12 plays on 5 days")).toBeInTheDocument();
  });

  it("shows plays and days without durations", () => {
    renderInStory(<LocationsCard locations={{ ranking, isByTime: false }} />);
    expect(screen.getByText("12")).toBeInTheDocument();
    expect(screen.getByText("on 5 days")).toBeInTheDocument();
  });
});

describe("DistinctGamesCard", () => {
  const totals = (plays: number, distinctGames: number) => ({
    plays,
    distinctGames,
    newToMe: 0,
    repeatedNewGames: 0,
    daysPlayed: 1,
    periodDays: 365,
    isPartial: false,
  });

  it("compares ten games reached early with what most households own", () => {
    renderInStory(
      <DistinctGamesCard
        totals={{ ...totals(40, 12), householdReached: "2026-06-30" }}
      />,
    );
    expect(
      screen.getByText(/You'd already played that many by June 30\.$/),
    ).toBeInTheDocument();
  });

  it("notes a record before anything else", () => {
    renderInStory(
      <DistinctGamesCard
        totals={{
          ...totals(40, 12),
          householdReached: "2026-06-30",
          beatenGames: { year: 2024, count: 11 },
        }}
      />,
    );
    expect(
      screen.getByText("You beat your old record from 2024 by 1 game."),
    ).toBeInTheDocument();
    expect(screen.queryByText(/households/)).not.toBeInTheDocument();
  });

  it("gives the average plays per game when ten games were reached later", () => {
    renderInStory(
      <DistinctGamesCard
        totals={{ ...totals(42, 12), householdReached: "2026-07-01" }}
      />,
    );
    expect(
      screen.getByText("On average, you played each game 3.5 times."),
    ).toBeInTheDocument();
  });

  it("gives the average plays per game below ten games", () => {
    renderInStory(<DistinctGamesCard totals={totals(20, 8)} />);
    expect(
      screen.getByText("On average, you played each game 2.5 times."),
    ).toBeInTheDocument();
  });

  it.each([
    { name: "a single game", plays: 5, distinctGames: 1 },
    { name: "games played only once", plays: 8, distinctGames: 8 },
    { name: "an average that rounds to 1", plays: 31, distinctGames: 30 },
  ])("has no note for $name", ({ plays, distinctGames }) => {
    renderInStory(<DistinctGamesCard totals={totals(plays, distinctGames)} />);
    expect(screen.queryByText(/On average/)).not.toBeInTheDocument();
  });
});

describe("PlaysCard", () => {
  const totals = (plays: number, previousYearPlays: number) => ({
    plays,
    distinctGames: 1,
    newToMe: 0,
    repeatedNewGames: 0,
    daysPlayed: 1,
    periodDays: 365,
    previousYearPlays,
    isPartial: false,
  });

  it("notes a record instead of the comparison", () => {
    renderInStory(
      <PlaysCard
        totals={{
          ...totals(400, 350),
          beatenPlays: { year: 2025, count: 350 },
        }}
      />,
    );
    expect(
      screen.getByText("You beat your old record from 2025 by 50 plays."),
    ).toBeInTheDocument();
    expect(screen.queryByText(/You logged/)).not.toBeInTheDocument();
  });

  it("says about as many when the change is below 0.5%", () => {
    renderInStory(<PlaysCard totals={totals(1001, 1000)} />);
    expect(
      screen.getByText("You logged about as many plays as in 2025."),
    ).toBeInTheDocument();
  });

  it("gives the difference in plays otherwise", () => {
    renderInStory(<PlaysCard totals={totals(1010, 1000)} />);
    expect(
      screen.getByText("You logged 10 more plays than in 2025."),
    ).toBeInTheDocument();
  });
});

describe("MoneySpentCard", () => {
  it("averages only the prices in the primary currency", () => {
    renderInStory(
      <MoneySpentCard
        money={{
          primary: { currency: "EUR", amount: 120 },
          primaryCount: 4,
          others: [{ currency: "USD", amount: 45 }],
          pricedAcquisitions: 5,
          acquisitions: 7,
          mostExpensive: { gameId: 10, amount: 60 },
        }}
      />,
    );
    expect(
      screen.getByText(
        "They averaged €30 each, and «Quizzle» was the priciest at €60.",
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        /Plus \$45\. The price is missing for 2 of 7 new games\./,
      ),
    ).toBeInTheDocument();
  });
});

describe("ShelfOfShameCard", () => {
  it.each([
    [2, true, "You've already played 2 of your 5 new games."],
    [0, true, "You haven't played any of your 5 new games yet."],
    [2, false, "By the end of 2026, you had played 2 of your 5 new games."],
    [0, false, "By the end of 2026, you had played none of your 5 new games."],
  ])(
    "notes how many new games were played (%i, partial year: %s)",
    (playedCount, isPartial, note) => {
      renderInStory(
        <ShelfOfShameCard
          shame={{
            games: [
              { gameId: 10, days: 300 },
              { gameId: 11, days: 12 },
            ],
            acquiredCount: 5,
            playedCount,
            isPartial,
          }}
        />,
      );
      expect(screen.getByText(note)).toBeInTheDocument();
      expect(screen.getByText("months").previousSibling).toHaveTextContent("9");
      expect(screen.getByText("days").previousSibling).toHaveTextContent("12");
    },
  );
});

describe("ShelfUtilizationCard", () => {
  it.each([
    [8, "At one game a week, you'd get through the rest in 12\u00a0weeks."],
    [20, "Not a single game gathered dust on the shelf. Respect!"],
  ])("notes how long the rest would last (%i of 20 played)", (played, note) => {
    renderInStory(
      <ShelfUtilizationCard
        shelf={{ owned: 20, played, share: played / 20 }}
      />,
    );
    expect(
      screen.getByText(note, { normalizer: (text) => text }),
    ).toBeInTheDocument();
  });
});

describe("PhotoFinishCard", () => {
  it.each([
    { losses: 0, note: "You didn't lose a single tiebreaker in 2026." },
    { losses: 3, note: "You won 4 of 7 tiebreakers." },
    { losses: 6, count: 5, note: /^You lost 6 tiebreakers, 5 of them to / },
    { losses: 3, count: 3, note: /^You lost 3 tiebreakers, all to / },
    { losses: 2, count: 2, note: /^You lost 2 tiebreakers, both to / },
  ])("notes the lost tiebreakers ($losses, $count)", (testCase) => {
    const { losses, count, note } = testCase;
    renderInStory(
      <PhotoFinishCard
        photoFinish={{
          tiebreakerWins: 4,
          isAwarded: true,
          latest: [],
          tiebreakerLosses: losses,
          ...(count && { lostMostTo: { playerId: 2, count } }),
        }}
      />,
    );
    expect(screen.getByText(note)).toBeInTheDocument();
  });
});

describe("PointsCard", () => {
  it.each([
    {
      main: 300,
      note: "The biggest share came from «Quizzle», 300 in total.",
    },
    {
      main: 900,
      note: "Without «Quizzle», it would have been only 100 points.",
    },
    {
      main: 1000,
      note: "Without «Quizzle», it would have been no points at all.",
    },
  ])("notes the main source ($main of 1000)", ({ main, note }) => {
    renderInStory(
      <PointsCard
        points={{
          rawTotal: 1000,
          mainSource: { gameId: 10, points: main },
          plays: 20,
        }}
      />,
    );
    expect(screen.getByText(note)).toBeInTheDocument();
  });
});

describe("RivalryCard", () => {
  it("shows the user's win rate against every player", () => {
    renderInStory(
      <RivalryCard
        rivalry={{
          beats: [{ playerId: 4, wins: 6, losses: 4, winRate: 0.6 }],
          losesTo: [{ playerId: 2, wins: 4, losses: 12, winRate: 0.25 }],
        }}
      />,
    );
    expect(screen.getByText("60% wins")).toBeInTheDocument();
    expect(screen.getByText("25% wins")).toBeInTheDocument();
  });

  it.each([
    {
      kind: PreviousYearKind.LostGround,
      wins: 13,
      losses: 7,
      note: /^Losing your touch\? In 2025, you still won 65% of your plays against /,
    },
    {
      kind: PreviousYearKind.GainedGround,
      wins: 4,
      losses: 12,
      note: /^The tables have turned\. In 2025, you won only 25% of your plays against /,
    },
  ])("notes last year's win rate ($kind)", ({ note, ...previousYear }) => {
    renderInStory(
      <RivalryCard
        rivalry={{
          beats: [],
          losesTo: [],
          previousYear: { ...previousYear, year: 2025, playerId: 2 },
        }}
      />,
    );
    expect(screen.getByText(note)).toBeInTheDocument();
  });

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
        `${ds.players.get(ME)!.name} was already your nemesis in 2025. Time for a rematch.`,
      ),
    ).toBeInTheDocument();
  });
});
