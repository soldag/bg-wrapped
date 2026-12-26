# Spec Delta

## MODIFIED Requirements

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
