# data-import Specification

## Purpose

Lets the user load their full BGStats JSON export locally in the browser, turns it into a consistent model the stats rely on, and selects the calendar year to review.

## Requirements

### Requirement: Local file loading
The system SHALL let the user load a BGStats export file (`.json`) by file picker or drag and drop. The start screen SHALL explain in three numbered steps how to export the file from BG Stats and choose it, and SHALL mention drag and drop only on devices with a mouse or trackpad. The file contents SHALL be processed only in the browser and SHALL NOT be sent to any server. The only external requests SHALL be game cover images from the URLs in the export, sent once the user starts a review, which reveal to the BoardGameGeek image CDN which covers the review contains.

#### Scenario: Valid export loaded
- **WHEN** the user selects a valid BGStats export file
- **THEN** the system parses it and offers the year and player selection without any network request carrying the file contents

#### Scenario: Invalid file
- **WHEN** the user selects a file that is not valid JSON or lacks the `plays`, `games` or `players` collections
- **THEN** the system shows an error message explaining that a BGStats JSON export is expected and stays on the load screen

### Requirement: Maximum file size
Files larger than 100 MB SHALL be rejected before they are read, with an error that the file is too large for this device. The limit is a fixed constant.

#### Scenario: Too large
- **WHEN** the user selects a 140 MB file
- **THEN** the file is not read and the "too large for this device" error is shown

### Requirement: Export owner
The export owner SHALL be the player whose id equals `userInfo.meRefId`. The owner is optional: if `userInfo.meRefId` is absent or matches no player, the export has no identified owner.

#### Scenario: Owner resolved
- **WHEN** the export has `userInfo.meRefId = 3`
- **THEN** player 3 is the export owner

#### Scenario: Owner missing
- **WHEN** `userInfo.meRefId` is absent or does not match any player
- **THEN** the export is still accepted, without an export owner

### Requirement: Player selection
After selecting a year, the user SHALL be able to choose the player the review is generated for (the "subject player"). The choice SHALL list the 5 non-anonymous players with the most included plays in the selected year, ordered by play count, each with their play count. The export owner SHALL be preselected and always listed, even when outside the top 5, as long as they have at least one play in the year. Without an export owner, or when the owner has no play in the year, the player with the most plays SHALL be preselected.

#### Scenario: Owner preselected
- **WHEN** the export owner Hugo has the most plays in 2026
- **THEN** the list shows Hugo 400, Nora 210, Emil 130, Ida 45 and Oskar 30, and Hugo is preselected

#### Scenario: Owner outside top 5
- **WHEN** the export owner has plays in the year but is not among the 5 players with the most plays
- **THEN** the owner is listed in addition to the top 5 (6 entries) and preselected

#### Scenario: No owner
- **WHEN** the export has no owner
- **THEN** the player with the most plays in the year is preselected

#### Scenario: Year changed
- **WHEN** the user selects another year
- **THEN** the player list is recomputed for that year

### Requirement: Subject perspective
All "you" stats in the play, social, competition and gamer-profile specs SHALL refer to the subject player, and "the user" in those specs means the subject player. Only plays the subject player took part in SHALL count for them. This includes "new to me", first plays, streaks and gaps, which use the subject player's plays across all years.

#### Scenario: Review for a co-player
- **WHEN** the subject player is Nora
- **THEN** play totals, top games, co-players, wins and streaks are computed from the plays Nora took part in, and Hugo appears as one of Nora's co-players

### Requirement: Previously played amount
A game's `previouslyPlayedAmount` (plays before logging started) belongs to the export owner. Wherever a spec counts a game as played because `previouslyPlayedAmount` is greater than 0, this SHALL only apply when the subject player is the export owner.

#### Scenario: Co-player review
- **WHEN** the subject player is Nora and a game has `previouslyPlayedAmount` 3 but no logged play with Nora before the year
- **THEN** the game can still qualify as Late to the party for Nora

### Requirement: Owner-only stats
Stats that depend on the export owner's collection or ratings SHALL only be shown when the subject player is the export owner:
- the whole collection chapter (collection-stats), including Freeloader (social-stats), which is shown there
- the favorite game of the year (personal ratings)
- badges derived from the collection, such as Marie Kondo

For any other subject player, or when the export has no owner, these stats SHALL be omitted, like any stat without enough data.

#### Scenario: Collection omitted for co-player
- **WHEN** the subject player is Nora and the export owner is Hugo
- **THEN** no collection cards, no favorite game card and no Marie Kondo badge are shown

#### Scenario: Collection shown for owner
- **WHEN** the subject player is the export owner
- **THEN** the collection chapter is shown as specified

### Requirement: Play inclusion rules
The system SHALL exclude plays marked `ignored` from all stats. A play SHALL belong to the year in which its `playDate` date falls. Only the date part of `playDate` SHALL be used. The time of day SHALL NOT be used for any stat. Plays on the same date SHALL be ordered by `playDate` and then `entryDate`.

#### Scenario: Ignored play
- **WHEN** a play has `ignored: true`
- **THEN** it does not count toward any total, streak or comparison

#### Scenario: Same-day ordering
- **WHEN** two plays share the same date
- **THEN** they are ordered by `playDate`, then by `entryDate`, for streak computation

### Requirement: Playing a game as an expansion counts as playing it
An expansion listed in a play's `expansionPlays` SHALL count as played in that play. This applies wherever the system asks whether a game or expansion was ever played, or played before a date. It does not apply to play counts of the base game.

#### Scenario: Expansion played only as expansion
- **WHEN** "Grotto: Dig vs Dig – Phase II" appears only in the `expansionPlays` of plays of "Grotto: Dig vs Dig"
- **THEN** the system treats Phase II as played

### Requirement: Collection history decoding
The system SHALL decode each game's `metaData.CollectionHistory`, a map from `YYYYMMDD` dates to status codes, into a dated sequence of collection statuses. For each code, the flags are `code % 1000` and the wishlist priority is `floor(code / 1000)`. The flags are: 1 owned, 2 wishlist, 4 want to play, 8 want to buy, 16 preordered, 32 want in trade, 64 for trade, 128 previously owned. A transition SHALL be detected when a flag differs from the status at the previous history date. A game with no earlier entry starts with no flags.

BG Stats sometimes adds an owned game to the history without the owned flag, for example as code `0`. If a copy has `statusOwned` set, the owned flag SHALL therefore count as set in the game's last history entry.

#### Scenario: Priority not mistaken for flags
- **WHEN** a history entry has code `3002`
- **THEN** it is decoded as wishlist with priority 3, and not as preordered

#### Scenario: Departure detected
- **WHEN** a game's history goes from code `1` on 2022-08-01 to code `128` on 2026-05-23
- **THEN** the system records that the game left the collection on 2026-05-23

#### Scenario: Owned flag missing from the history
- **WHEN** a game's only history entry is code `0` on 2026-04-12 and its copy has `statusOwned` set
- **THEN** the game counts as owned since 2026-04-12

### Requirement: Anonymous players
Players flagged `isAnonymous` SHALL be excluded from person-based stats: top co-players, standing date, new people, rivalries, discovery partner, new acquaintance, busiest day and most social game. They SHALL still count toward player-count and play stats.

#### Scenario: Anonymous excluded from top co-players
- **WHEN** the anonymous player appears in 40 plays of the year
- **THEN** it is not listed among the top co-players

### Requirement: Year selection
The system SHALL offer every calendar year that contains at least one included play. Years with only collection changes SHALL NOT be offered. It SHALL preselect the most recent year. A year that is still in progress at the export date SHALL be labeled as partial, for example "2026 (until Sep 14)".

The export date is `userInfo.exportDate`. If `userInfo` or the export date is missing, no year is labeled as partial.

#### Scenario: Partial year
- **WHEN** the export date is 2026-09-14 and the user selects 2026
- **THEN** the review is labeled as covering 2026 until Sep 14

#### Scenario: No export date
- **WHEN** the export has no `userInfo`
- **THEN** the file is accepted, without an export owner, and 2026 is shown without "until …"

#### Scenario: Year with only collection changes
- **WHEN** 2019 has collection changes but no plays
- **THEN** 2019 is not offered

### Requirement: Tie-breaking
Unless a requirement defines its own tie-breaker, ties in any ranking or "most/least" pick SHALL be broken alphabetically by name (games, players, locations), using the active locale's collation. This applies, among others, to the player list, top co-players, top games, nemesis and favorite victim.

#### Scenario: Tied players
- **WHEN** two players, Vera and Tilda, both have 20 plays and compete for the last place in the player list
- **THEN** Tilda is listed

### Requirement: Insufficient data handling
Each stat SHALL define when it has enough data. When a stat lacks the data it needs, the system SHALL omit it rather than show an empty or misleading value. Examples are no prices, no scores and too few plays.

#### Scenario: No prices recorded
- **WHEN** no game acquired in the selected year has a price
- **THEN** the money-spent stat is omitted
