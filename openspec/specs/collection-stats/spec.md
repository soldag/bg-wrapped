# collection-stats Specification

## Purpose

Computes what happened to the user's collection during the year: what came in, what went out, what was spent, how well it was used, and the buying habits behind it.

## Requirements

### Requirement: Acquisitions and departures
Using decoded collection history (see data-import), the system SHALL report, counting base and standalone games only (expansions are not counted):
- the number of games acquired in the year, i.e. whose acquisition date (see Acquisition date) falls in the year
- the number of games that left (owned flag cleared)
- the net change
- the collection size at the end of the previous year and after the year's changes

Wishlist and preorder data SHALL NOT be shown as stats of their own (no counts of wishlist additions or preorders). It SHALL only be used to derive buying behavior, i.e. Patience award.

#### Scenario: Net change
- **WHEN** 26 games were acquired and 38 left in the year
- **THEN** the net change is reported as −12

### Requirement: Money spent
The system SHALL sum `PricePaid` of copies of games acquired in the year, grouped by currency. It SHALL show how many acquisitions have no price, if any, and, in the primary currency, the average price per priced acquisition and the most expensive acquisition (ties go to the earlier acquisition).

The primary currency SHALL be the currency used by the most priced copies in the entire dataset, regardless of acquisition date. Ties SHALL be broken by currency code in alphabetical order. The amount in the primary currency SHALL be shown prominently, and amounts in other currencies SHALL be listed secondarily.

#### Scenario: Primary currency by usage
- **WHEN** the dataset has 210 copies priced in EUR and 5 priced in USD, and the year's acquisitions total €120 and $45
- **THEN** EUR is the primary currency, €120 is shown prominently and $45 is listed secondarily

#### Scenario: Partial price coverage
- **WHEN** 20 of 26 acquisitions have an EUR price totalling 612.40
- **THEN** the system shows €612 spent, that the price is missing for 6 of 26 games, and an average of €31 per game

### Requirement: Acquisition date
If a copy has an `AcquisitionDate`, it SHALL always be the acquisition date, taking precedence over the date the owned flag was set in collection history. If there is no `AcquisitionDate`, the date the owned flag was set SHALL be used. If a game was owned several times, `AcquisitionDate` SHALL replace the start of the most recent ownership interval, and earlier intervals keep their history dates. A game that is back in the collection within 7 days (a tunable constant) of leaving it SHALL count as owned throughout, as the departure was undone, e.g. a sale that fell through.

An ownership that ended at most 7 days (a tunable constant) after the acquisition date, with no status left in the collection history (neither previously owned nor any other), was entered by mistake. It SHALL NOT count as owned, as an acquisition or as a departure in any stat.

A game whose first history entry is the owned flag on the date of the first collection-history entry of all games, without an `AcquisitionDate`, was already owned when tracking started. As nobody knows since when, it SHALL NOT count as an acquisition of that year in any stat, but as owned at the start of that year.

#### Scenario: Shelf added when tracking started
- **WHEN** 54 games without `AcquisitionDate` were added on 2026-02-01, the day of the first history entry, and 3 more in March
- **THEN** 2026 has 3 acquisitions, and the collection grew from 54 to 57 games

#### Scenario: AcquisitionDate before tracking start
- **WHEN** a game's first history entry is the owned flag on 2021-02-14 and its copy has `AcquisitionDate` 2018-09-08
- **THEN** the acquisition date is 2018-09-08

#### Scenario: AcquisitionDate differs from sync date
- **WHEN** the owned flag was set on 2026-01-09 and the copy has `AcquisitionDate` 2025-12-18
- **THEN** the acquisition date is 2025-12-18 and the game counts as acquired in 2025, not 2026

#### Scenario: Undone departure
- **WHEN** Tundra Flights was marked as gone on 2026-03-05, owned again on 2026-03-06 and gone again on 2026-08-21
- **THEN** it counts as owned until 2026-08-21 and as one departure in 2026, not as an acquisition

#### Scenario: Owned by mistake
- **WHEN** Moor Mill was marked as owned on 2026-03-10 and has no status since 2026-03-12
- **THEN** it counts neither as an acquisition nor as a departure in 2026

#### Scenario: Short ownership
- **WHEN** Moor Mill was marked as owned on 2026-03-10 and as previously owned on 2026-03-12
- **THEN** it counts as an acquisition and as a departure in 2026

#### Scenario: No AcquisitionDate
- **WHEN** the owned flag was set on 2026-05-23 and the copy has no `AcquisitionDate`
- **THEN** the acquisition date is 2026-05-23

### Requirement: Patience award
For the year's acquisitions of base and standalone games that were previously wishlisted, the system SHALL report the game with the longest time from first wishlist date to acquisition. Time before the game's release SHALL NOT count: as only the release year is known, the wait SHALL start no earlier than December 31 of the release year. Waits shorter than 180 days SHALL NOT count; without a wait of at least 180 days, there is no Patience award.

#### Scenario: Longest wait
- **WHEN** Starhollow was wishlisted 500 days before it was acquired, longer than any other game
- **THEN** Starhollow receives the Patience award with 500 days

#### Scenario: Only short waits
- **WHEN** every wishlisted game acquired in the year was wishlisted less than 180 days before its acquisition
- **THEN** there is no Patience award

#### Scenario: Wishlisted before release
- **WHEN** a game released in 2025 was wishlisted on its announcement in 2024 and acquired on 2026-04-28
- **THEN** its wait counts from 2025-12-31, 118 days, and it does not receive the Patience award

### Requirement: Try before you buy
The system SHALL report how many of the year's acquisitions of base and standalone games were played, including as an expansion, before the acquisition date, out of all of the year's base and standalone acquisitions. Expansions SHALL NOT be counted.

For each of these acquisitions, the system SHALL compute the number of days from the first play to the acquisition date. It SHALL report:
- these games, shortest time first
- the test plays: the number of the user's plays of these games before each was acquired, summed over all of them, and how many of the competitive ones the user won

#### Scenario: Played before buying
- **WHEN** a game was played at a friend's place in 2025 and acquired in 2026
- **THEN** it counts as try-before-you-buy for 2026

#### Scenario: Shortest time first
- **WHEN** Bumpville was first played on 2026-09-11 and acquired on 2026-09-12, and Starhollow was first played on 2024-08-08 and acquired on 2026-04-28
- **THEN** Bumpville is listed first with 1 day, and Starhollow after it with 628 days

#### Scenario: Test plays
- **WHEN** Muntere Matten was played 5 times and Starhollow once before they were acquired, and the user won 2 of these plays, all competitive
- **THEN** the system reports 6 test plays with 2 wins out of 6 competitive ones

#### Scenario: Expansion played before buying
- **WHEN** an expansion was played as an expansion in January and acquired in March
- **THEN** it neither counts as try-before-you-buy nor towards the year's acquisitions

#### Scenario: First play on acquisition day
- **WHEN** a game's first play is on the same date as its acquisition date
- **THEN** it does not count as try-before-you-buy

### Requirement: Shelf of shame and shelf utilization
Considering base and standalone games owned at the end of the selected year, or at the export date for a partial year, the system SHALL report:
- shelf utilization: the share of those games played at least once in the year
- the shelf of shame: those games acquired in the year that have no play by the end of the year, with the days since their acquisition, longest first
- how many base and standalone games were acquired in the year, including those that left again, and how many of them were played by the end of the year

A game counts as played if it was played, including as an expansion, or has `previouslyPlayedAmount` greater than 0. When an acquisition date comes from the first collection-history entry and no `AcquisitionDate` is set, the system SHALL present the duration as a minimum ("2.9 years or more"), because that entry may be the date tracking started.

#### Scenario: Utilization
- **WHEN** 90 of 150 owned base and standalone games were played in the year
- **THEN** shelf utilization is reported as 60%

#### Scenario: Duration from tracking start
- **WHEN** a game's acquisition date is its first history entry and it has no `AcquisitionDate`
- **THEN** durations since its acquisition are shown as minimums ("or more")

### Requirement: Finally played
The system SHALL award "Finally played" to each base or standalone game whose first play ever falls in the selected year and is at least a configurable minimum time after its acquisition date (default 365 days). The game must have been owned at the time of its first play. The badge SHALL feature the game with the longest time from acquisition to first play, shown as a time span (see wrapped-presentation, Time spans). The minimum rule from Shelf of shame applies.

#### Scenario: Long wait
- **WHEN** The Lantern in the Fog was acquired on 2023-06-04 and first played on 2026-04-12
- **THEN** it is featured as Finally played after 1,043 days, shown as "2.9 years"

#### Scenario: Below minimum
- **WHEN** a game was acquired 200 days before its first play in the year
- **THEN** it does not receive the Finally played badge

#### Scenario: Played elsewhere before
- **WHEN** a game had been played before it was acquired
- **THEN** it does not receive the Finally played badge, because its first play was not made as an owned game

### Requirement: Sore loser
The system SHALL award the "Sore loser" badge for each non-cooperative game that left the collection in the year with at least 2 decided competitive plays by the user before the departure date, a user win rate of 25% or less in those plays, and losses in the user's last 2 decided plays before the departure.

#### Scenario: Won the last play
- **WHEN** the user won 1 of 5 plays before the game left, and that win was the last play
- **THEN** the game does not get the Sore loser badge

#### Scenario: Sold after losing
- **WHEN** a game left the collection in 2026 after the user lost both competitive plays of it
- **THEN** the game is shown with the Sore loser badge
