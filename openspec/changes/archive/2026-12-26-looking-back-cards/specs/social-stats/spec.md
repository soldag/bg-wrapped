# Spec Delta

## ADDED Requirements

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
