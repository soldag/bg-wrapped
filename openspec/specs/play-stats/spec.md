# play-stats Specification

## Purpose

Computes the activity side of the year in review: how much, what, where and on which days the user played.

## Requirements

### Requirement: Duration tracking
Many users don't log play durations. Durations SHALL only be used when the user usually tracks them: at least 75% (a tunable constant) of the user's plays in the selected year have a duration greater than 0. Otherwise every stat and detail based on durations SHALL be omitted: total play time, the time ranking, the co-player and location rankings by time, the longest day, the online play time, and the longest single play (Marathon). Where a card has other content, only the time-based part is left out; the summary card then shows the number of game days instead of the hours. The personality's Snacker/Feaster axis SHALL use the advertised box time instead (see gamer-profile).

#### Scenario: Durations tracked
- **WHEN** 340 of the year's 400 plays (85%) have a duration
- **THEN** the duration-based stats are shown, computed from the plays with a duration

#### Scenario: Durations not tracked
- **WHEN** only 80 of the year's 400 plays (20%) have a duration
- **THEN** the Hours, Longest day and Marathon cards and the time ranking are skipped, the online card shows only the number of online plays, and the summary shows game days instead of hours

### Requirement: Play totals
The system SHALL report, for the selected year:
- the number of plays
- the total play time (sum of `durationMin`, shown in hours), when durations are tracked (see Duration tracking)
- the number of distinct games played
- the number of new-to-me games (see New-to-me games)
- the number of days with at least one play, out of the days in the period (the year, or up to the export date for a partial year)
- the date the year's 10th different game was first played, compared on the card with the number of games most households own (only one household in three owns more than ten)
- the number of plays in the previous year, when there were any, for comparison; for a partial year only up to the same date in the previous year, so both periods have the same length

#### Scenario: Totals for a year
- **WHEN** the year has 400 plays totalling 18,000 minutes over 120 games, 50 of which are new to the user
- **THEN** the system reports 400 plays, 300 hours, 120 distinct games and 50 new-to-me games

### Requirement: New-to-me games
A play SHALL be a player's first play of a game when the player's score in it is flagged `newPlayer`, unless the player has an earlier included play of the game, including as an expansion, or the game has a `previouslyPlayedAmount` greater than 0 and the player is the export owner (see data-import). The flag is trusted when it is not set: an unflagged play is never a first play, as the player may know the game from before logging. A game SHALL be new to the user in the selected year when the user's first play of it falls in the year. The same definition SHALL be used wherever a spec counts new-to-me games or first plays.

An export without any `newPlayer` flag has no new games. Cards that show new games are then skipped (see wrapped-presentation), and the personality counts no first plays.

#### Scenario: Flagged first play
- **WHEN** the user's first logged play of Foundry is in the year and flagged `newPlayer`
- **THEN** Foundry is new to the user

#### Scenario: Unflagged first play
- **WHEN** Nora's first logged play of Foundry is in the year but not flagged `newPlayer`
- **THEN** Foundry is not new to Nora, because she knew it from before logging

#### Scenario: Flag contradicted by an earlier play
- **WHEN** a play in the year is flagged `newPlayer`, but the user played the game in an earlier year, or as an expansion of another game
- **THEN** the game is not new to the user

#### Scenario: Previously played despite the flag
- **WHEN** the owner's first play of Pine Valley is flagged `newPlayer` but Pine Valley has `previouslyPlayedAmount` 2
- **THEN** Pine Valley is not new to the owner

#### Scenario: Flags never used
- **WHEN** no score in the export is flagged `newPlayer`
- **THEN** no game is new, the New to you, Late to the party and Discovery partner cards are skipped, One-Hit Wonder shows no new-to-you note, and the Explorer/Loyalist axis measures a first-play share of 0

### Requirement: Top games
The system SHALL rank games by number of plays in the year and show at least the top 5 with play counts and images.

When durations are tracked, the system SHALL also rank games by total play time in the year, counting only plays with a duration, and show the top 5 with their hours (one decimal below 10 hours) and images. The time ranking SHALL be skipped when fewer than 2 (a tunable constant) of its games are missing from the ranking by plays, because it would mostly repeat it.

#### Scenario: Share of the top games
- **WHEN** the top 5 games have 100 of the year's 400 plays
- **THEN** the card notes that the top 5 make up 25% of all plays

#### Scenario: Time ranking repeats the ranking by plays
- **WHEN** 4 of the top 5 games by play time are also in the top 5 by plays
- **THEN** the time ranking is skipped

#### Scenario: Longest average play
- **WHEN** Galactic Throne is in the time ranking with 3 plays totalling 18 hours, the longest average of the listed games
- **THEN** the card notes that Galactic Throne took 6 hours per play on average

#### Scenario: Time ranking differs
- **WHEN** Quizzle has 20 short plays and Storm Island 5 plays of 3 hours each
- **THEN** Quizzle ranks above Storm Island by plays, and Storm Island ranks above Quizzle by play time

#### Scenario: Top game
- **WHEN** "Der Bund der Wandernden Krämer" has the most plays in the year (40)
- **THEN** it is shown as the top game with 40 plays

### Requirement: Favorite game of the year
Among games played in the selected year that have a personal rating (copy `Rating`, the highest if several copies are rated), the system SHALL pick as favorite the game with the highest rating. Ties SHALL be broken by more plays in the year, then by more play time in the year. The card SHALL show the game with its rating in a note ("Of all the games you played in 2026, you rated it highest, with 10 out of 10 stars."); the number of plays and runners-up are not shown. Ratings have no date, so it is the user's current rating, but the card doesn't call it out. The stat SHALL be omitted when the user doesn't usually rate their games: less than 75% (a tunable constant) of the year's plays are of games with a personal rating.

#### Scenario: Tie on rating
- **WHEN** Evolvia (rated 10, 9 plays) and The Towers of Avalora (rated 10, 5 plays) are the highest-rated games played in 2026
- **THEN** Evolvia is the favorite game

#### Scenario: No ratings
- **WHEN** none of the games played in the year has a personal rating
- **THEN** the favorite game stat is omitted

#### Scenario: Few ratings
- **WHEN** 200 of the year's 400 plays (50%) are of games with a personal rating
- **THEN** the favorite game stat is omitted

### Requirement: Longest day
When durations are tracked, the system SHALL report the date with the most total play time, with its play time, the play time per game that day (longest first), and the average play time of all days with tracked play time. Ties go to the earlier date. The date with the most plays is not reported.

#### Scenario: Longest day
- **WHEN** 360 minutes were logged on 2026-05-16 in 2 plays (300 minutes of one game, 60 of another), more than on any other date
- **THEN** 2026-05-16 is reported as the longest day with 360 minutes and the games' times, even if another date has more plays

#### Scenario: Durations not tracked
- **WHEN** the user doesn't usually track durations
- **THEN** the longest day is omitted

### Requirement: Weekday and month distribution
The system SHALL report the play time per weekday and per month when durations are tracked, otherwise the number of plays, and highlight the busiest weekday and the busiest month.

#### Scenario: Busiest weekday by play time
- **WHEN** durations are tracked and Monday has the most play time in the year, while Saturday has the most plays
- **THEN** Monday is highlighted as the busiest weekday with its play time

#### Scenario: Busiest weekday without tracked durations
- **WHEN** durations aren't tracked and Saturday has the most plays in the year
- **THEN** Saturday is highlighted as the busiest weekday with its play count

### Requirement: Play streak and gap
The system SHALL report:
- the longest run of consecutive calendar days with at least one play, with start and end dates and the number of plays on each day
- the longest run of days without any play, measured between consecutive play days within the year

#### Scenario: Streak
- **WHEN** the user played on every day from 2026-02-03 to 2026-02-12
- **THEN** a 10-day streak is reported with those dates

### Requirement: Locations
The system SHALL rank locations by the tracked play time there in the year, and report for each location the number of plays and the number of distinct days with a play there. When the user doesn't usually track durations (see Duration tracking), it SHALL rank them by the number of plays instead.

#### Scenario: Top location by time
- **WHEN** durations are tracked, and the year has 90 hours of play at "Spielkeller" and 60 hours at "Café", but more plays at "Café"
- **THEN** "Spielkeller" is reported as the top location with 90 hours, its plays and the number of days they were played on

#### Scenario: Top location without durations
- **WHEN** the user doesn't usually track durations, and 150 of the year's plays took place at "Spielkeller", more than at any other location
- **THEN** "Spielkeller" is reported as the top location with 150 plays and the number of days they were played on

### Requirement: Online play
A play SHALL count as online when its `metaData.isOnlinePlay` flag is set (the "digital" flag in BGStats). Location names SHALL NOT be used to infer online play. For the selected year, the system SHALL report:
- the number of online plays and their share of all plays
- the online play time in hours and its share of total play time, when durations are tracked
- the most played online game

The stat SHALL be omitted when the year has no online plays.

#### Scenario: Online share
- **WHEN** 80 of 400 plays are flagged online, totalling 1,800 of 18,000 minutes
- **THEN** the system reports 80 online plays (20%) and 30 hours (10% of play time)

#### Scenario: Top online game
- **WHEN** 25 of the online plays are "Der Bund der Wandernden Krämer"
- **THEN** "Der Bund der Wandernden Krämer" is the top online game

#### Scenario: Location without flag
- **WHEN** a play has the location "Tabletop Online" but no online flag
- **THEN** it does not count as online

#### Scenario: No online plays
- **WHEN** no play of the year is flagged online
- **THEN** the online play stat is omitted

### Requirement: Player-count distribution
The system SHALL report the number of plays per player count, including the user, and the largest player count of the year with its game.

#### Scenario: Two-player dominance
- **WHEN** 220 of 400 plays had exactly 2 players
- **THEN** the distribution shows 2 players as the most common count
