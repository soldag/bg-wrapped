# Spec Delta

## ADDED Requirements

### Requirement: Play milestones
The system SHALL report the highest milestone the user's logged plays reached in the selected year, counting all their included plays since logging began: 100, 250, 500 and every further 500 plays. It SHALL report the game and date of the play that reached it. Without a milestone in the year, there SHALL be no result.

#### Scenario: Milestone reached
- **WHEN** the user had 1,430 logged plays before 2026, and their 70th play of 2026 was Foundry on 2026-03-14
- **THEN** the milestone is 1,500 plays, reached with Foundry on 2026-03-14

#### Scenario: Several milestones in a year
- **WHEN** the user went from 80 to 520 logged plays in 2026
- **THEN** the milestone is 500 plays

#### Scenario: No milestone
- **WHEN** the user went from 1,510 to 1,900 logged plays in 2026
- **THEN** there is no milestone, and the Milestone card is skipped

### Requirement: Cooled off
The system SHALL report the game whose plays dropped most from the previous year to the selected year, with both numbers. A game qualifies with at least 10 plays in the previous year and at most 20% of them in the selected year (tunable constants). For a partial year, the previous year SHALL only count up to the same date. Ties SHALL be broken by name. Without a qualifying game, there SHALL be no result.

#### Scenario: Faded favorite
- **WHEN** the user played Gemfield 25 times in 2025 and once in 2026, the largest drop of all games
- **THEN** Gemfield is reported with 25 plays in 2025 and 1 in 2026

#### Scenario: Not played at all
- **WHEN** the user played Bumpville 14 times in 2025 and never in 2026
- **THEN** Bumpville qualifies with 0 plays in 2026

#### Scenario: Still played regularly
- **WHEN** the user played Echo 60 times in 2025 and 20 times in 2026
- **THEN** Echo doesn't qualify, because 20 plays are a third of the previous year's

#### Scenario: Partial year
- **WHEN** the export date is 2026-04-01, and the user played Drift 12 times in 2025, 3 of them by April 1, and never in 2026
- **THEN** Drift doesn't qualify, because it only had 3 plays by the same date in 2025

### Requirement: Keepers
The system SHALL report how many of the games that were new to the user in the previous year (see New-to-me games) the user played on at least 3 days (a tunable constant) of the selected year, out of all games new to them in the previous year. It SHALL also report the keeper with the most plays in the selected year; ties go by name. There SHALL be no result without a keeper, or with fewer than 5 (a tunable constant) new games in the previous year.

#### Scenario: Games that stayed
- **WHEN** 40 games were new to the user in 2025, and they played 9 of them on 3 or more days in 2026, Pine Valley most often with 18 plays
- **THEN** 9 of 40 games are reported as keepers, with Pine Valley and 18 plays as the most played one

#### Scenario: Many plays on one day
- **WHEN** a game new in 2025 was played 6 times in 2026, all on the same day
- **THEN** it is not a keeper

#### Scenario: Few new games the year before
- **WHEN** only 3 games were new to the user in 2025
- **THEN** there is no result, and the Keepers card is skipped

## MODIFIED Requirements

### Requirement: Play totals
The system SHALL report, for the selected year:
- the number of plays
- the total play time (sum of `durationMin`, shown in hours), when durations are tracked (see Duration tracking)
- the number of distinct games played
- the number of new-to-me games (see New-to-me games)
- the number of days with at least one play, out of the days in the period (the year, or up to the export date for a partial year)
- the date the year's 10th different game was first played, compared on the card with the number of games most households own (only one household in three owns more than ten)
- the number of plays in the previous year, when there were any, for comparison; for a partial year only up to the same date in the previous year, so both periods have the same length
- whether the number of plays is a record, i.e. higher than in every earlier year, with the best earlier year and its number of plays; the same for the number of distinct games. Earlier years count in full, also for a partial year. There is no record with fewer than 2 (a tunable constant) earlier years with plays, because it would only repeat the comparison with the previous year
- how many of the new-to-me games the user played at least 3 times (a tunable constant) in the year

#### Scenario: Totals for a year
- **WHEN** the year has 400 plays totalling 18,000 minutes over 120 games, 50 of which are new to the user
- **THEN** the system reports 400 plays, 300 hours, 120 distinct games and 50 new-to-me games

#### Scenario: Record number of plays
- **WHEN** the user logged 300 plays in 2024, 350 in 2025 and 400 in 2026
- **THEN** 400 plays is a record for 2026, and the best earlier year is 2025 with 350

#### Scenario: Second year of logging
- **WHEN** the user logged 100 plays in 2025, their first year, and 400 in 2026
- **THEN** no record is reported for 2026

#### Scenario: Record in a partial year
- **WHEN** the export date is 2026-10-01, and the user played 130 distinct games in 2026 so far, 120 in all of 2025 and 90 in all of 2024
- **THEN** 130 distinct games is a record, and the best earlier year is 2025 with 120

#### Scenario: New games played again
- **WHEN** 50 games are new to the user in the year, and the user played 12 of them 3 times or more
- **THEN** the system reports that 12 of the new games were played at least 3 times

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
- **THEN** no game is new, the New to you, Keepers, Late to the party and Discovery partner cards are skipped, and the Explorer/Loyalist axis measures a first-play share of 0

### Requirement: Top games
The system SHALL rank games by number of plays in the year and show at least the top 5 with play counts and images. For each of them, it SHALL also report the day with the most plays of it, with their number; ties go to the earlier day.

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

#### Scenario: Most plays on a single day
- **WHEN** Quizzle is in the top 5 and was played 9 times on 2026-02-07 and at most 4 times on any other day
- **THEN** 2026-02-07 with 9 plays is reported for Quizzle
