# competition-stats Specification

## Purpose

Computes how the user performed: win rates, streaks, close wins and victory-point metrics, with competitive and cooperative play kept apart.

## Requirements

### Requirement: Play classification
Each of the year's plays SHALL be classified for competition stats:
- **co-op**: the game is flagged `cooperative` and the play has at least 1 player, unless the game can't be won: it is flagged `noPoints` and no play of it in the export has a winner. The co-op flag is checked first. A co-op play is a win when the user is flagged as winner, and a loss otherwise, including when no player is flagged as winner. Winner flags SHALL NOT be used to infer co-op, because a play where every player is a winner can be a tie.
- **competitive**: the play has at least 2 players, the game is not flagged `cooperative`, and at least one player is a winner but not all players are
- **undecided**: everything else, including plays of cooperative games that can't be won, solo plays of non-cooperative games, plays with no winner, and plays of non-cooperative games where all players are winners (a full-table tie). Undecided plays SHALL be excluded from win, loss and streak stats, except as noted for the overall win streak.

A shared win SHALL count as a win for the user in competitive plays.

#### Scenario: Party game without winner
- **WHEN** a play of "Letzte Karte weg" has no player flagged as winner
- **THEN** it is undecided and not counted as a loss

#### Scenario: Co-op loss without winner
- **WHEN** a play of a game flagged cooperative has no player flagged as winner
- **THEN** it counts as a co-op loss, not as undecided

#### Scenario: Co-op game that can't be won
- **WHEN** a game is flagged cooperative and `noPoints`, and none of its 10 plays has a winner
- **THEN** its plays are undecided and not counted as losses

#### Scenario: Co-op game without points
- **WHEN** a game is flagged cooperative and `noPoints`, and one of its 10 plays has a winner
- **THEN** the other 9 plays count as co-op losses

#### Scenario: Full-table tie
- **WHEN** a play of a game not flagged cooperative has all players marked as winners
- **THEN** the play is undecided, not a co-op win, and does not count toward win rates or streaks

#### Scenario: Unflagged co-op game
- **WHEN** an escape-room game is not flagged cooperative in the export
- **THEN** its plays are classified like any other non-cooperative game

### Requirement: Win rates
The system SHALL report the user's competitive win rate and co-op success rate separately, each with counts, and an overall win rate across all competitive and co-op plays. Undecided plays count toward none of them. It SHALL also report the best month: the one with the highest overall win rate, with its wins and plays, among the months with at least 10 competitive and co-op plays. Ties SHALL go to the month with more of these plays, then to the earlier one. There SHALL be no best month when fewer than 3 months have that many (both tunable constants).

#### Scenario: Separate rates
- **WHEN** the user won 180 of 300 competitive plays and 20 of 50 co-op plays
- **THEN** the system reports 60% competitive, 40% co-op, and 200 of 350 (about 57%) overall

#### Scenario: Standout games
- **WHEN** the user won 8 of 9 competitive plays of The Towers of Avalora, the best rate among games with at least 5 (a tunable constant) decided plays, and 1 of 12 co-op plays of Drift, the worst such co-op rate
- **THEN** The Towers of Avalora is reported with the competitive rate and Drift with the co-op rate; ties go to the game with more plays, then by name, and only a competitive rate above 50% or a co-op rate below 50% is reported

#### Scenario: Best month
- **WHEN** the user won 24 of 30 competitive and co-op plays in May, a higher rate than in the 7 other months with at least 10 such plays
- **THEN** May is reported as the best month with 24 of 30 plays won

#### Scenario: Month with few plays
- **WHEN** the user won all 4 competitive and co-op plays in August
- **THEN** August is not the best month

#### Scenario: Too few months to compare
- **WHEN** only January and February have at least 10 competitive and co-op plays
- **THEN** there is no best month

### Requirement: Streaks
In chronological order (see data-import), the system SHALL report the longest win streak over competitive and co-op plays alike, with dates; plays of several players that all players won (mostly co-op games without the co-op flag) count as wins here, though they stay undecided elsewhere. The win streak SHALL include the play that ended it, if one followed within the year: its game, whether it was a co-op play with other players, and its non-anonymous winners other than the user.

The streak SHALL include the game of each of its plays, in order. Only plays within the selected year SHALL count toward a streak.

The system SHALL also report the length of the longest losing streak in the same sequence of plays that ended with a win within the year. A losing streak still running at the end of the year SHALL NOT count.

#### Scenario: Overall win streak
- **WHEN** the user won 11 consecutive competitive plays between 2026-04-11 and 2026-04-14
- **THEN** an 11-play win streak with those dates is reported

#### Scenario: Losing streak ended
- **WHEN** the user lost 13 plays in a row in 2026, then won, and had no longer losing streak
- **THEN** a losing streak of 13 plays is reported

#### Scenario: Losing streak at the end of the year
- **WHEN** the user lost their last 8 plays of 2026 and had an earlier losing streak of 5 plays that ended with a win
- **THEN** a losing streak of 5 plays is reported

### Requirement: Photo finish
Considering only competitive plays where all players have numeric scores, the system SHALL report the number of **tiebreaker wins**: plays where the user is a winner and a non-winning player has the same score. The stat SHALL be omitted when there are no tiebreaker wins in the year. It SHALL also report:
- the 5 most recent tiebreaker wins, most recent first, each with game, date, score and the tied non-anonymous players who lost
- the number of **tiebreaker losses**: plays where the user is not a winner and a winner has the same score as the user
- the non-anonymous player who won the most tiebreaker losses against the user, if they won at least 2; ties go by name

#### Scenario: Tiebreaker win
- **WHEN** the user won with 74 points and an opponent also had 74 points but was not a winner
- **THEN** the play counts as a tiebreaker win

#### Scenario: Narrow win without tie
- **WHEN** the user won with 74 points and the best non-winning score was 71
- **THEN** the play does not count as a tiebreaker win

#### Scenario: Tiebreaker losses
- **WHEN** the user won 4 tiebreakers and lost 7, 4 of them to Nora
- **THEN** 7 tiebreaker losses are reported, with Nora and 4 as the player who won most of them

### Requirement: Victory point metrics
For plays with numeric scores in games that are not flagged `noPoints`, the system SHALL report:
- the **raw point total** of the user's scores, with negative scores subtracted, and the game that contributed most points

#### Scenario: Point millionaire
- **WHEN** the user's raw scores sum to 1,250,480 and High Rollers contributed the most points
- **THEN** the raw total is shown together with High Rollers as its main source

### Requirement: Personal bests
The system SHALL report the user's **new personal bests**: games where the user's best numeric score in the selected year beats their best score in all earlier years, with at least 3 (a tunable constant) earlier scored plays. Games first played in the year SHALL NOT count, as there is no earlier score to beat. The system SHALL report the number of these games, the number of **broken records** in them (every play that beat the record standing at the time, so one game can count several times) and up to 5 of the games with the new best and the date it was first reached, the previous best with the year it was first reached and the number of earlier scored plays, most earlier plays first; ties go by name. For each, it SHALL also report how many plays it took to break the record: the scored plays from the last one that reached the previous best up to the first one that beat it, that one included.

#### Scenario: Record after many plays
- **WHEN** the user scored 118 in Silk Caravan in 2026 after 12 earlier scored plays with a best of 104
- **THEN** Silk Caravan is reported as a new personal best with 118, previously 104, ranked above records in games with fewer earlier plays

#### Scenario: Plays to break the record
- **WHEN** the user last scored their old best of 50 in Amberfield in the 4th of 5 earlier plays, then scored 45, 55 and 70 in 2026
- **THEN** the new best is 70, 2 records were broken (55 and 70), and it took 3 plays to break the first: the 5th earlier play, the 45 and the 55

#### Scenario: Too few earlier plays
- **WHEN** the user's only earlier play of Hidden Bar scored 90 and they scored 240 in 2026
- **THEN** Hidden Bar is not reported as a new personal best
