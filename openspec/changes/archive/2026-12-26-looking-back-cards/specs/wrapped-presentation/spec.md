# Spec Delta

## MODIFIED Requirements

### Requirement: Card catalog
The story SHALL consist of the cards below, in this order. Each card uses one layout type from the design (L1 Big number, L2 Ranking, L3 Featured game, L4 Featured person, L5 Head-to-head, L6 Streak, L7 Distribution, L9 Collection flow) or a one-of-a-kind layout. "Kicker" is the small caps line in the story header: a plain description of what the card measures, never a joke and never a repeat of the badge shown on the card. "Badge" lists the badge shown on top of the card when awarded. "Duration" is the display duration, picked per card from a fixed set: 4 s for chapter intros, 8 s (short), 15 s (medium, for lists and other dense cards) and 20 s (long).

General skip rules, in addition to the "Skip when" column:
- A card is skipped when its stat is omitted (see Insufficient data handling).
- An L1 card whose headline number is 0 is skipped, except Gaming age (G10): an age of 0 means the games are typically brand new.
- The play streak card (P5) is skipped when the streak is shorter than 3 days, the win streak card (C4) when it is shorter than 5 wins.
- A chapter intro is skipped when all cards of its chapter are skipped.
- Cards marked "owner" are only shown when the subject player is the export owner (see Owner-only stats).

A card with a list of games, people, locations or plays SHALL show up to 5 of them, but only as many as fit the screen height together with its other content. The note SHALL never be cut off, and a note about the listed games SHALL refer only to those shown. Where the "Content" column mentions "+ N more games", all games not shown SHALL be counted in that row. On the rivalries card (C3), both lists get the same limit of at most 2 players. The summary keeps its fixed list.

**01 Plays**

| #   | Card | Kicker | Layout | Content | Badge | Skip when | Duration |
| --- | --- | --- | --- | --- | --- | --- | --- |
| P0 | Chapter intro | | intro | "01 Plays" + tagline | | | 4 s |
| P1 | Plays | Games played | L1 | play count; note: the lead over the best earlier year when it is a record, else the number of plays more or fewer than in the previous year, "about as many" when the change is below 0.5%, or days played if the previous year had no plays |  |  | 8 s |
| P2 | Hours | Total play time | L1 | total hours; note: whole days, with a playful comparison that fits at least once |  | durations not tracked | 8 s |
| P12 | Milestone | Play milestone | L3 | game of the milestone play, with the milestone as fact and its date in the label |  | no milestone reached in the year | 8 s |
| P3 | Months | Busiest month | L7 | hours per month (plays if durations aren't tracked), busiest highlighted; bar values in whole hours, any play time at least 1 |  |  | 8 s |
| P4 | Weekdays | Busiest weekday | L7 | hours per weekday (plays if durations aren't tracked), busiest highlighted; bar values as on P3 |  |  | 8 s |
| P5 | Play streak | Longest play streak | L6 | longest streak of play days, longest gap as note |  |  | 8 s |
| P6 | Longest day | Longest day | L1 | hours on the day with the most play time ("hours made up your longest game day, May 16"); note: the single game played that day, else the game with more than half of the day's time, else a quip from 8 h on (overtime, from 10 h a whole weekend, from 12 h half a day), else, below 1.5× the average game day, that it was almost a normal game day, else the length of the average game day |  | durations not tracked | 8 s |
| P7 | Marathon | Longest play | L3 | longest single play, as hours and minutes ("5 h 12 min", "5 h" on the hour) |  | durations not tracked | 8 s |
| P8 | Player counts | Most common player count | L7 | plays per player count, counts above 8 in one "8+" bar; the most common count as head, and its own share of all plays in the sentence (when it is above 8, the "8+" bar is highlighted, but the sentence keeps the count's own share); largest table as note | Duelist |  | 15 s |
| P10 | Locations | Top locations | L2 | top locations with hours, plays and play days (plays and play days if durations aren't tracked) |  | fewer than 2 locations | 15 s |
| P11 | Online | Online plays | L1 | online share of plays; sentence: the online plays with their hours and share of play time, the share highlighted as an ink chip in the chapter color (only the number of plays if durations aren't tracked); top online game as note | Digital Nomad | no online plays | 15 s |

**02 Games**

| #   | Card | Kicker | Layout | Content | Badge | Skip when | Duration |
| --- | --- | --- | --- | --- | --- | --- | --- |
| G0 | Chapter intro | | intro | "02 Games" + tagline | | | 4 s |
| G1 | Different games | Different games | L1 | number of distinct games played; note: the lead over the best earlier year when it is a record, else the date of the 10th different game vs. games most households own when it was reached by June 30, else the average plays per game (none for a single game or when the average rounds to 1) |  |  | 8 s |
| G2 | New to you | New to you | L1 | new-to-me games; sentence from 5 new games: how many of them were played at least 3 times, when at least 2 were; note from 5 new games: the pace in weeks up to 25, in days above, and a joke above one per day |  |  | 8 s |
| G13 | Keepers | Class of 2025 | L1 | number of last year's new games still being played, out of all of them; the most played one as note |  | no keeper, or fewer than 5 new games the year before | 8 s |
| G3 | Late to the party | Late discovery | L3 | featured late discovery, years since its release as fact | Late to the party | not awarded | 8 s |
| G4 | Top games | Top games by plays | L2 thumb | top 5 games by plays; note: the most plays of one of them on a single day, from 8 plays (the higher ranked game on a tie), else their share of all plays, unless it rounds to 100% |  | fewer than 2 games | 15 s |
| G5 | Top games by time | Top games by time | L2 thumb | top 5 games by play time, in hours, with their timed plays; the listed game with the longest average play as note (minutes below 1 hour, otherwise hours with one decimal) |  | durations not tracked, or fewer than 2 games that aren't on G4 | 15 s |
| G6 | Favorite game (owner) | Favorite game | L3 | highest-rated game, its rating in stars out of 10 as note |  | less than 75% of plays are of rated games | 8 s |
| G7 | Loyal | Evergreen | L3 | game played in the most months |  | no game played in at least 6 months | 8 s |
| G8 | Revival | Rediscovered | L3 | game with the longest break ("Played again after a long time"), timeline of both dates; number of other games played in between as note |  | no break of at least 2 years | 15 s |
| G12 | Cooled off | Cooled off | L3 | game with the largest drop in plays; last year's plays as fact, this year's in the label, with its own text for none; for a partial year, the label says that last year only counts up to the same date |  | no game qualifies | 8 s |
| G10 | Gaming age | Typical game age | L1 | gaming age in years (described as brand new at 0), share of plays of releases from the year and the year before as note ("less than 1%" when it rounds to 0, a no-hype note without any) |  | fewer than 10 plays of games with a release year | 8 s |
| G11 | Time Traveler | Oldest game | L3 | oldest game played, years since its release |  | no release years, or oldest game under 10 years | 8 s |

**03 Social**

| #   | Card | Kicker | Layout | Content | Badge | Skip when | Duration |
| --- | --- | --- | --- | --- | --- | --- | --- |
| S0  | Chapter intro | | intro | "03 Social" + tagline | | | 4 s |
| S6  | Co-players | Co-players | L1 | number of distinct co-players; how many of them played with the user on at least 10 days as note, unless none or all did | | fewer than 2 co-players | 8 s |
| S1  | Top co-players | Top co-players | L2 | top 5 co-players by hours (by plays when durations aren't tracked), without a "+ N more" row; note: the places the top co-player outweighs together by time, else the game played most often with them, if any | | fewer than 2 co-players | 15 s |
| S7  | Standing date | Week after week | L4 | co-player with the longest run of weeks in a row, timeline from the first to the last shared play of the run labeled with the number of weeks; the plays in the run as note | | no run of at least 4 weeks | 15 s |
| S2  | New people | Table debuts | L1 | people first played with in the year; how many of them played with the user again later as note, with its own text when all did (none when nobody did) | | no plays before the year | 8 s |
| S2a | New acquaintance | New acquaintance | L4 | person met this year with the most shared plays ("Here to stay"), date of the first one | | no one with more than 10 shared plays who played with the user again later, or no plays before the year | 8 s |
| S5a | Busiest day | Busiest day | L1 | most people on one day, the date and plays as sentence; note: first meetings that day (from 3), else the shared location, else the only game or the number of different games | | fewer than 3 people | 8 s |
| S3  | Comeback | Reunion | L4 | longest reunion, timeline of both dates, reunion game as note | Comeback | no one qualifies | 15 s |
| S5b | Most social game | Most social game | L3 | game played with the most people, their number and its plays | | no game with at least 5 plays and 3 people | 8 s |
| S4  | Discovery partner | Discovery partner | L4 | co-player who discovered the most games with the user, their number out of all new games | Discovery duo | fewer than 5 shared discoveries or below 25% of the user's new games | 8 s |

**04 Competition**

| #   | Card | Kicker | Layout | Content | Badge | Skip when | Duration |
| --- | --- | --- | --- | --- | --- | --- | --- |
| C0  | Chapter intro | | intro | "04 Competition" + tagline | | | 4 s |
| C1  | Win rates | Win rate | L5 | the overall win rate across competitive and co-op plays as figure; with both kinds of play, one paper box with a row each for competitive and co-op plays: the win rate ("60% wins") and a bar; with only one kind, no box but a sentence naming the kind with its record ("You won 180 competitive plays and lost 120."); with both kinds, a sentence with the best month, if any; as note one standout game: the one whose win rate is further from 50% (the competitive one on a tie), called hard to beat from a 70% win rate | | fewer than 10 competitive and co-op plays | 15 s |
| C3  | Rivalry report card | Rivalries | L5 | for each listed player, the user's win rate ("25% wins") and a bar; nemesis, favorite victim | | fewer than 2 listed players | 15 s |
| C4  | Win streak | Longest win streak | L6 | longest win streak (competitive and co-op); as note the longest losing streak when it was at least as long, else who or what ended the win streak | | | 8 s |
| C8  | Photo finish | Closest wins | L1 | tiebreaker wins, the latest listed without a "+ N more" row; as note the tiebreaker losses with the player who won most of them, without such a player the wins out of all tiebreakers, or that none was lost | Photo finisher | fewer than 2 tiebreaker wins | 15 s |
| C10 | Points | Total points | L1 | raw point total; as note the main source with its points, or the total without it when it makes up at least 50% | Point hunter or millionaire | no numeric scores | 8 s |
| C12 | Personal bests | Personal bests | L1 | number of broken records; the games with the most earlier plays listed without positions, and "+ N more games", with the new best, its date and the previous best with its year; as note, for the game with the most earlier plays, how many plays it took to break the record since it was last reached | | fewer than 3 broken records | 15 s |

**05 Collection** (all cards owner)

| #   | Card | Kicker | Layout | Content | Badge | Skip when | Duration |
| --- | --- | --- | --- | --- | --- | --- | --- |
| K0  | Chapter intro | | intro | "05 Collection" + tagline | | | 4 s |
| K1  | In and out | In and out | L9 | headline "How your shelf changed", acquisitions vs. departures as cover tiles, as large as the space allows; a side without games is left out, the other one takes the full width, and the note says that no game left or joined; collection size before and after as note | the first awarded of Marie Kondo, Shopping spree, Penny pincher and Clingy | no acquisitions and no departures | 15 s |
| K2  | Patience award | Longest wait | L3 | longest wishlist-to-acquisition wait | Test of patience | no wishlisted acquisition after a wait of at least 180 days | 8 s |
| K3  | Try before you buy | Played before buying | L1 | acquisitions played before; listed by time from first play to acquisition, shortest first, and "+ N more games"; note: wins in competitive test plays if at least one, otherwise the total number of test plays | | fewer than 2 such games, or all of the acquisitions | 15 s |
| K4  | Money spent | Money spent | L1 | money spent; under the headline, how many new games have no price, if any, and amounts in other currencies; note: average price per game and the most expensive one, both in the primary currency | | fewer than 3 games priced in the primary currency | 8 s |
| K10 | Sore loser | Sold after losing | L3 | departed game with the worst user record | Sore loser | not awarded | 8 s |
| K5  | Stocktaking | Shelf utilization | L1 | share of owned base and standalone games played; note: how many weeks the unplayed ones would last at one game a week, or that every game was played | | fewer than 10 games owned, or none of them played | 8 s |
| K5a | Freeloader | Other people's games | L2 thumb | other people's games (in person) by plays, each with its entered owners, and "+ N more games"; note: their share of in-person plays ("less than 1%" when it rounds to 0) and, if there is a top owner, the plays of that person's games | Freeloader | fewer than 3 such games | 15 s |
| K6  | Shelf of shame | Shelf of shame | L2 thumb | acquisitions without a play, longest on the shelf first, with that time in months, and "+ N more games"; note: how many of the year's acquisitions were played, for a past year by its end | | fewer than 3 such games | 15 s |
| K7  | Finally played | Long unplayed | L3 | longest wait from acquisition to first play, from a year | Finally played | not awarded | 8 s |

**06 Wrap-up**

| #   | Card | Kicker | Layout | Content | Badge | Skip when | Duration |
| --- | --- | --- | --- | --- | --- | --- | --- |
| R0 | Chapter intro | | intro | "06 Wrap-up" + tagline | | | 4 s |
| R1 | Personality | Your gamer personality | personality | up to 4 axes + title |  | fewer than 10 plays | 20 s |
| R1a | Badges | Your badges | badges | headline: how many badges the user earned, or a sentence that it wasn't enough for one; every badge the review can award (no Collection badges for co-players), earned ones in their chapter color, the rest faded; tapping a badge pauses the story and shows its name and what it takes to earn it |  | no personality, which skips the whole chapter; the summary is still shown | 20 s |
| R2 | Summary | | summary | see Summary card |  |  | – |

Badges that are not defined elsewhere SHALL be awarded with these configurable rules: the point badges by the raw point total: Point hunter from 100,000, Point millionaire from 1,000,000, where a millionaire earns both and card C10 shows only the highest tier reached; Photo finisher when the user won at least 3 tiebreakers in the year; Freeloader when at least 30% of the year's in-person plays were of games not owned.

#### Scenario: Co-player story
- **WHEN** the subject player is Nora and the export owner is Hugo
- **THEN** G6 and all Collection cards, including the Collection chapter intro, are skipped

#### Scenario: Zero headline
- **WHEN** no new people were met in the year
- **THEN** card S2 is skipped

#### Scenario: Short streak
- **WHEN** the longest win streak is 4
- **THEN** card C4 is skipped

#### Scenario: Badge on card
- **WHEN** more than 50% of the year's plays had exactly 2 players
- **THEN** card P8 shows the Duelist badge

#### Scenario: Record year
- **WHEN** the year's 400 plays beat the best earlier year, 2025 with 350 plays
- **THEN** card P1 notes a new record with 50 plays more than in 2025, instead of the comparison with the previous year

#### Scenario: Many plays on a single day
- **WHEN** Quizzle, one of the top 5 games, was played 9 times on February 7
- **THEN** card G4 notes these 9 plays instead of the top 5's share of all plays

#### Scenario: Losing streak longer than the win streak
- **WHEN** the longest win streak is 6 plays and the longest losing streak 9
- **THEN** card C4 notes the 9 losses in a row instead of what ended the win streak

#### Scenario: Best month with one kind of play
- **WHEN** the user has a best month but no co-op play in the year
- **THEN** card C1 shows the sentence with the competitive record, and no best month

#### Scenario: Busy day of a hidden row
- **WHEN** only 4 of the top 5 games fit the screen, and the fifth one was played 10 times on one day
- **THEN** card G4 doesn't mention these 10 plays
