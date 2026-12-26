# social-stats Specification

## Purpose

Computes the people side of the year in review: who the user played with, who they met and taught, who they compete with, and whose games they borrowed.

## Requirements

### Requirement: Top co-players
The system SHALL rank other non-anonymous players by the tracked play time shared with the user in the year, and report the number of distinct co-players and how many of them shared plays with the user on at least 10 days (a tunable constant). When the user doesn't usually track durations (see the duration-tracking requirement in play-stats), it SHALL rank them by the number of shared plays instead. It SHALL also report the game played most often with the top co-player, but only with at least 3 (a tunable constant) shared plays of it.

#### Scenario: Top co-player by time
- **WHEN** Vera shares 20 plays and 50 hours with the user, and Ida 45 plays and 30 hours
- **THEN** Vera ranks above Ida

#### Scenario: Top co-player without durations
- **WHEN** durations aren't tracked and Nora appears in 210 of the year's plays, more than anyone else
- **THEN** Nora is reported as the top co-player with 210 plays

### Requirement: New people
The system SHALL count non-anonymous co-players whose first shared play with the user falls in the selected year. It SHALL also report how many of them played with the user again later in the year. Plays on consecutive days SHALL count as one meeting, because a game night can end after midnight. Without plays before the selected year, there SHALL be no result, because everyone would count as new.

#### Scenario: New person
- **WHEN** a player first appears in the user's plays on 2026-08-15
- **THEN** that player counts as a new person for 2026 and not for 2025

#### Scenario: Game night past midnight
- **WHEN** the user's only shared plays with a new person are on 2026-08-15 and 2026-08-16
- **THEN** that person did not play with the user again

#### Scenario: First year of logging
- **WHEN** the user's first logged play is on 2026-02-01
- **THEN** there are no new people and no new acquaintance for 2026

### Requirement: New acquaintance
Of the non-anonymous co-players whose first shared play with the user falls in the selected year, the system SHALL feature the one with the most shared plays in the year, but only with more than 10 (a tunable constant) shared plays and if they played together again later in the year (see New people). Ties SHALL be broken by name. It SHALL report the date of the first shared play. Without plays before the selected year, there SHALL be no new acquaintance.

#### Scenario: Not enough plays
- **WHEN** the person met this year with the most shared plays has 5
- **THEN** there is no new acquaintance

#### Scenario: A single weekend
- **WHEN** all 12 shared plays with a person met this year are on a Saturday and the Sunday after it
- **THEN** that person is not the new acquaintance

### Requirement: Discovery partner
The system SHALL feature the non-anonymous co-player with the most distinct games that were new to both them and the user in the selected year, first played together in the same play (see play-stats, New-to-me games). Ties SHALL be broken by name. Fewer than 5 (a tunable constant) such games, or less than 25% (a tunable constant) of the user's new-to-me games in the year, SHALL yield no discovery partner. A discovery partner SHALL award the "Discovery duo" badge.

#### Scenario: Discovering games together
- **WHEN** Nora and the user were both new to 15 games in shared plays, more than with anyone else
- **THEN** Nora is the discovery partner with 15 games

### Requirement: Busiest day
The system SHALL report the day of the selected year on which the user played with the most distinct non-anonymous co-players, with that number and the day's play count. Ties SHALL go to the earlier day. Fewer than 3 (a tunable constant) people SHALL yield no busiest day. It SHALL also report how many of the people the user first played with on that day; without plays before the selected year, this SHALL be 0, because everyone would count as new.

#### Scenario: Busiest day
- **WHEN** the user played 6 plays with 12 different people on 2026-06-20, more than on any other day
- **THEN** 2026-06-20 is the busiest day with 12 people and 6 plays

### Requirement: Most social game
Among the games with at least 5 (a tunable constant) plays in the selected year, the system SHALL report the one the user played with the most distinct non-anonymous co-players, with that number and its plays. Ties SHALL be broken by name. Fewer than 3 (a tunable constant) people SHALL yield no most social game.

#### Scenario: Most social game
- **WHEN** the user played Echo with 11 different people, more than any other game
- **THEN** Echo is the most social game with 11 people

### Requirement: Rivalry report card
For each non-anonymous co-player, the system SHALL compute a head-to-head record over the year's competitive plays (as defined in competition-stats) in which exactly one of the user and that player is a winner. Only players with at least 10 such plays SHALL be shown.

The report card SHALL show two separate lists instead of mixing them: up to 2 players the user usually beats (win rate above 50%, best first) and up to 2 players the user usually loses to (below 50%, worst first). Players at exactly 50% are in neither list. The system SHALL highlight the head of each list:
- the **nemesis**: the first player the user usually loses to, i.e. the lowest user win rate below 50%
- the **favorite victim**: the first player the user usually beats, i.e. the highest user win rate above 50%

There is no nemesis when the user beats everyone, and no favorite victim when the user loses to everyone.

The system SHALL compare the lists with the previous year's eligible records (same threshold) and report the first of:
1. the nemesis had a user win rate above 50% the year before
2. the favorite victim had a user win rate below 50% the year before
3. another listed player switched sides in the same way
4. the nemesis was also the nemesis the year before

It SHALL report the player and the previous year's record, or nothing if none applies.

#### Scenario: Nemesis
- **WHEN** the record against Oskar is 4–12 and Oskar has the lowest user win rate among eligible players
- **THEN** Oskar is reported as the nemesis with 4–12

#### Scenario: Nemesis turned around
- **WHEN** Oskar is the nemesis with 4–12 and the user's record against him the year before was 13–7
- **THEN** the report card notes that the user still won 65% of the plays against Oskar the year before

#### Scenario: Below threshold
- **WHEN** the user has only 6 decisive plays against a player
- **THEN** that player is not shown on the report card

### Requirement: Freeloader
For the export owner only, the system SHALL count the year's in-person plays (not flagged online) of other people's games, report their share of all in-person plays and the number of those games, and rank them by plays. Online plays SHALL be left out, as their games are rarely owned. Co-player reviews SHALL get no result, since only the owner's collection is known. A game counts as owned on the day it left the collection, as it is often played one last time before it goes.

BG Stats lets the user enter whose copy was played: `metaData.playUsedGameCopy` of a play is 1 for the user's own copy and 2 for someone else's, and `metaData.playGameOwnerUuid` names its owner. A play SHALL count as one of someone else's game if the game was not in the owner's collection on the play date, the owner's own copy is not entered, and either

- someone else's copy or another person as its owner is entered, or
- nothing is entered, the owner had games in the collection in the year, and the game cannot have been owned before tracking started. It may have been if the play predates the first collection-history entry of all games and the game's first entry is the owned flag without an `AcquisitionDate`.

For the counted plays, the system SHALL report the entered owners of each listed game, by plays of their copies. It SHALL report the person with the most plays as the top owner only if more than half of the counted plays have an owner entered and that person has at least 3 of them; ties go to the most recent play. The export owner and anonymous players SHALL NOT count as entered owners.

#### Scenario: Owners entered for most plays
- **WHEN** 5 in-person plays of games not owned have Nora entered as the owner for 3 of them and nobody for the other 2
- **THEN** Nora is the top owner with 3 plays

#### Scenario: Owners rarely entered
- **WHEN** 6 in-person plays of games not owned have Nora entered as the owner for 3 of them and nobody for the other 3
- **THEN** there is no top owner, but Nora is still listed as the owner of the games

#### Scenario: Game bought later
- **WHEN** the collection is tracked since 2025, and the owner played Amberfield on 2026-02-01 and added it to the collection on 2026-03-01
- **THEN** the February play counts as a play of a game not owned

#### Scenario: No collection
- **WHEN** the owner has never entered a collection and no play has someone else's copy entered
- **THEN** there is no result

#### Scenario: Own copy entered
- **WHEN** a game is not in the collection, but a play of it has the owner's own copy entered
- **THEN** the play does not count as a play of someone else's game

#### Scenario: Played on the day it left
- **WHEN** the owner played an escape-room game on 2026-07-11 and removed it from the collection the same day
- **THEN** the play counts as a play of an owned game

### Requirement: Comeback
The system SHALL award "Comeback" when the user's first shared play of the year with a non-anonymous co-player comes more than 365 days after their previous shared play. If several co-players qualify, the badge SHALL feature the one with the longest gap, showing the gap, the date of the previous shared play, the date of the reunion and the game of the first play back together.

#### Scenario: Longest reunion
- **WHEN** the user last played with Konstantin on 2021-04-10 and again on 2026-06-19, and with Gustav on 2021-09-05 and again on 2026-03-14
- **THEN** Konstantin is featured with a gap of 1,896 days (about 5.2 years)

#### Scenario: Gap of exactly one year
- **WHEN** the previous shared play was exactly 365 days before the first shared play of the year
- **THEN** that co-player does not qualify

#### Scenario: New person
- **WHEN** a co-player has no shared play before the year
- **THEN** that co-player counts as a new person, not as a Comeback

### Requirement: Standing date
The system SHALL report the longest run of consecutive calendar weeks (Monday to Sunday) of the selected year with at least one shared play per week with the same non-anonymous co-player. It SHALL report the player, the number of weeks, the dates of the first and last shared play in the run, and the shared plays in it. Only plays of the selected year SHALL count. Ties SHALL go to the run with more shared plays, then by name. Fewer than 4 weeks (a tunable constant) SHALL yield no result.

#### Scenario: Weekly run
- **WHEN** the user played with Nora in each of the 18 weeks from 2026-01-05 to 2026-05-10, 41 plays in total, and with nobody else for that many weeks in a row
- **THEN** Nora is reported with 18 weeks and 41 plays

#### Scenario: Different weekdays
- **WHEN** the user played with Emil on Monday 2026-03-02 and on Sunday 2026-03-15
- **THEN** both weeks count as consecutive, although 13 days lie between the plays

#### Scenario: Missed week
- **WHEN** the user played with Ida in 5 weeks in a row, skipped a week and then played with her in 6 more weeks in a row
- **THEN** Ida's longest run is 6 weeks

#### Scenario: Run too short
- **WHEN** the longest run with any co-player is 3 weeks
- **THEN** there is no standing date
