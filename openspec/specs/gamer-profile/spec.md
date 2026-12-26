# gamer-profile Specification

## Purpose

Derives profile-style metrics and fun badges that combine several data points: a gamer personality, gaming age, and outlier badges.

## Requirements

### Requirement: Gamer personality
The system SHALL compute up to four axes. The personality SHALL be omitted when the user has fewer than 10 plays (a tunable constant) in the year. Each axis compares one measure of the user's plays in the year with a threshold, and picks one of two poles. The thresholds are constants that can be tuned; initial values:

| Axis  | Measure                                                               | First pole if …           | Otherwise            |
| ----- | --------------------------------------------------------------------- | ------------------------- | -------------------- |
| E / L | share of the year's plays that are the user's first play of a new-to-me game (see play-stats) | **Explorer** (E): ≥ 25%   | **Loyalist** (L)     |
| D / P | median player count of the year's plays                               | **Duelist** (D): ≤ 3.5     | **Party animal** (P) |
| R / T | share of competitive plays among decided plays (competitive + co-op)  | **Rival** (R): ≥ 50%      | **Team player** (T)  |
| S / F | median play duration                                                  | **Snacker** (S): ≤ 45 min | **Feaster** (F)      |

When durations aren't tracked (see play-stats, Duration tracking), the S / F axis SHALL use the median advertised box time of the year's plays instead.

An axis without data SHALL be left out, both as a slider and as a candidate for the title, since it would otherwise count as an extreme value:
- E / L when none of the user's plays in any year marks them as a new player
- R / T when fewer than half of the year's plays (a tunable constant) are decided, i.e. competitive or co-op
- S / F when durations aren't tracked and no played game has a box time

The card SHALL show one slider per axis with the user's value and the threshold marked. The threshold sits in the middle of each slider, and each side is scaled linearly between the threshold and that end of the scale; values beyond the end are shown at the end, labeled with "+":

| Axis  | Slider scale         | Threshold |
| ----- | -------------------- | --------- |
| E / L | 0 – 50+% first plays | 25%       |
| D / P | 1 – 6+ players       | 3.5       |
| R / T | 0 – 100% competitive | 50%       |
| S / F | 0 – 90+ min          | 45 min    |

On the card, the axis poles SHALL be labeled by how the user plays, not by a person noun, so German needs no gendered forms:

| Axis  | English labels                | German labels                       |
| ----- | ----------------------------- | ----------------------------------- |
| E / L | Discoveries / Favorites       | Entdeckungen / Favoriten            |
| D / P | Small tables / Big tables     | Kleine Runde / Große Runde          |
| R / T | Against each other / Together | Gegeneinander / Miteinander         |
| S / F | Short games / Long games      | Kurze Spiele / Lange Spiele         |

The value label SHALL say what the value measures where the unit alone doesn't: "20% first plays" / "20 % Erstpartien", "80% competitive" / "80 % kompetitiv", "1 player", "2 players", "36 min".

The personality's title SHALL be the title of the pole on the user's most extreme axis. An axis's extremity is the slider position's distance from the middle, as a share of half the slider: `|position − 0.5| × 2`, with the position as a fraction of the slider (values beyond the scale count as its end). Ties SHALL go to the first axis in the order above. The card SHALL show the title with a one-sentence description of the pole below it, and SHALL highlight the slider of the axis the title comes from. When the title comes from the D / P axis and the median player count is 1, the **Soloist** title and description SHALL replace the Duelist's.

| Pole | English | German | Description (English) | Description (German) |
| --- | --- | --- | --- | --- |
| Explorer | The Explorer | Der Entdecker | At least one in four plays was a game you'd never played before. | Mindestens jede vierte Partie war ein Spiel, das du noch nicht kanntest. |
| Loyalist | The Loyalist | Der Treue | You'd rather play what you already know. | Du spielst am liebsten, was du schon kennst. |
| Soloist | The Soloist | Der Solist | You don't need anyone else to play. | Zum Spielen brauchst du niemanden außer dir. |
| Duelist | The Duelist | Der Duellant | You don't need a big group to have fun. | Du brauchst keine große Runde, um Spaß zu haben. |
| Party animal | The Party Animal | Das Partytier | You like a full table. | Du hast den Tisch gern voll. |
| Rival | The Rival | Der Rivale | There are no friends at the game table. | Beim Spielen gibt es keine Freunde. |
| Team player | The Team Player | Der Teamplayer | Most of the time, you won together or lost together. | Meistens habt ihr zusammen gewonnen oder zusammen verloren. |
| Snacker | The Snacker | Der Snacker | You'd rather play three short games than one long one. | Du spielst lieber drei kurze Spiele als ein langes. |
| Feaster | The Feaster | Der Genießer | You don't mind when a good game takes its time. | Ein gutes Spiel darf bei dir ruhig länger dauern. |

#### Scenario: Title
- **WHEN** in 2026 the user's first-play share is 20%, the median player count is 2, the competitive share is 85% and the median duration is 36 min
- **THEN** the axes are Loyalist (extremity 20%), Duelist (60%), Rival (70%) and Snacker (20%), and the user is shown as "The Rival" / "Der Rivale" with its description, the competitive slider highlighted

#### Scenario: Mostly solo plays
- **WHEN** D / P is the most extreme axis and the median player count is 1
- **THEN** the user is shown as "The Soloist" / "Der Solist"

#### Scenario: New games never marked
- **WHEN** no play marks the user as a new player
- **THEN** the card shows no Discoveries / Favorites slider, and the user isn't shown as "The Loyalist"

#### Scenario: Too few plays
- **WHEN** the user has 9 plays in the year
- **THEN** the personality is omitted

#### Scenario: Slider beyond scale
- **WHEN** the user's median play duration is 120 min
- **THEN** the duration slider shows the value at the "90+ min" end

### Requirement: Gaming age
The system SHALL report the gaming age: the selected year minus the median BGG release year of the year's plays, at least 0 because games can be played before their release. It SHALL be omitted when fewer than 10 plays (a tunable constant) are of games with a release year. It SHALL also report the share of plays of games released in the selected year or the year before. The oldest game played is reported by Time Traveler (see Outlier stats and badges).

#### Scenario: Gaming age
- **WHEN** the median release year of plays in 2026 is 2022
- **THEN** the system reports a gaming age of 4 years

#### Scenario: Unreleased games
- **WHEN** the median release year of plays in 2026 is 2027
- **THEN** the system reports a gaming age of 0 years

#### Scenario: Too few plays
- **WHEN** only 9 plays in 2026 are of games with a release year
- **THEN** there is no gaming age

### Requirement: Late to the party
The system SHALL award "Late to the party" for games that meet all of these conditions:
- the game is new to the user in the selected year (see play-stats, New-to-me games). A single play is enough.
- the release year is at least 5 years (a tunable constant) before the selected year
- the game is not the one featured by Time Traveler, so the two cards don't show the same game

The badge SHALL feature the oldest such release. Ties SHALL go to the game with more plays in the year, then by name.

#### Scenario: New discovery of an older game
- **WHEN** Quizzle (2017), played once, and Gemfield (2018), played 8 times, were both first played in 2026
- **THEN** Quizzle is featured as Late to the party, because it is the older release

#### Scenario: Same release year
- **WHEN** Quizzle and Gemfield were both released in 2017 and first played in 2026, Quizzle once and Gemfield 8 times
- **THEN** Gemfield is featured, because it was played more often

#### Scenario: Oldest game is the Time Traveler
- **WHEN** Stage 12 (1990) and The Curator (2012) were both first played in 2026, and Stage 12 is the oldest game played in 2026
- **THEN** Stage 12 is featured by Time Traveler, and The Curator as Late to the party

#### Scenario: Old favorite played before
- **WHEN** Bazaar Duel (2008) was played 6 times in 2026 but first played in 2022
- **THEN** Bazaar Duel does not qualify

#### Scenario: Too recent
- **WHEN** a game released in 2022 was first played in 2026 and played 10 times
- **THEN** it does not qualify, because it is less than 5 years old

### Requirement: Outlier stats and badges
The system SHALL compute these outlier stats when their data exists. Each has its own card but no badge:
- **One-Hit Wonder**: number of games played exactly once in the year, and how many of them were new to the subject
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
