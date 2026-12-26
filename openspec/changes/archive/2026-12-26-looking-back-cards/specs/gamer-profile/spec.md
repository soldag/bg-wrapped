# Spec Delta

## MODIFIED Requirements

### Requirement: Outlier stats and badges
The system SHALL compute these outlier stats when their data exists. Each has its own card but no badge:
- **Revival**: the game with the longest gap between a play before the year and its first play in the year, only if at least 2 years (730 days, a tunable constant)
- **Time Traveler**: the oldest release among games played, as whole years from its release year to the selected year, only if at least 10 (a tunable constant)
- **Marathon**: the longest single play by duration; omitted when durations aren't tracked
- **Loyal**: the game played in the most distinct months of the year, only if at least 6 (a tunable constant)

The system SHALL award these badges:
- **Duelist**: awarded if more than 50% of plays had exactly 2 players
- **Digital Nomad**: awarded if online plays are at least 20% of plays
- **Marie Kondo**: awarded if more games left the collection than were acquired
- **Shopping spree**: awarded if the collection grew by at least 15% (a tunable constant) of its size at the start of the year; base and standalone games only. It SHALL NOT be awarded when the collection was empty at the start of the year, because that usually means collection tracking began in the year; the In and out card is still shown.
- **Penny pincher**: awarded if at most 3 base and standalone games were acquired and the collection held at least 50 at the start of the year (both tunable constants)
- **Clingy**: awarded if the collection held at least 50 base and standalone games (a tunable constant) at the start of the year and none left

Penny pincher and Clingy reward the absence of changes, so they SHALL only be awarded when the collection was tracked since before the year, the export was made in December or later, and at least one game came in or left: a year without any change can't be told from a collection that isn't maintained.

#### Scenario: Revival
- **WHEN** a game was last played in 2021 and played again in March 2026
- **THEN** it is the Revival candidate with the gap in days

#### Scenario: Short break
- **WHEN** no game played in 2026 had a break of 2 years or more before its first play of the year
- **THEN** there is no Revival

#### Scenario: Marie Kondo
- **WHEN** 38 games left and 26 were acquired
- **THEN** the Marie Kondo badge is awarded

#### Scenario: Penny pincher
- **WHEN** the collection held 97 games at the start of the year, 2 were acquired and none left
- **THEN** the Penny pincher badge is awarded

#### Scenario: Clingy
- **WHEN** the collection held 200 games at the start of the year, 5 were acquired and none left
- **THEN** the Clingy badge is awarded

#### Scenario: Year not over
- **WHEN** the export was made in March and so far 1 game was acquired
- **THEN** neither Penny pincher nor Clingy is awarded for that year

#### Scenario: Shopping spree
- **WHEN** the collection held 200 base and standalone games at the start of the year, 45 were acquired and 15 left
- **THEN** the Shopping spree badge is awarded, as the collection grew by 15%
