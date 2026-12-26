# wrapped-presentation Specification

## Purpose

Presents the computed year in review as a Spotify-Wrapped-style story: full-screen cards shown one at a time, ending with a summary card.

## Requirements

### Requirement: Story card sequence
After the user selects a year and player, the system SHALL show the review as a sequence of full-screen cards, each focused on one headline stat or badge. Cards SHALL be grouped into chapters in this order: Plays, Games, Social, Competition, Collection, Wrap-up. Plays covers how much, when and where the user played; Games covers which games; Wrap-up holds the personality and the summary. Each chapter SHALL start with a chapter intro card showing the chapter number, its name and a one-line tagline, plus chips for the review's chapters marking the current one. Chapters without cards, such as Collection in a co-player's review, are left out of the numbering and the chips.

#### Scenario: Navigate forward
- **WHEN** the user taps the right two thirds of the card, swipes left (more than 40 px) or presses the right arrow key
- **THEN** the next card is shown

#### Scenario: Navigate back
- **WHEN** the user taps the left third of the card, swipes right or presses the left arrow key
- **THEN** the previous card is shown

#### Scenario: Toggle play/pause
- **WHEN** the user clicks the play/pause button at the top right, or presses the space bar
- **THEN** auto-advance pauses, or resumes if it was paused, with a large play/pause icon flashing in the center; the button shows the play icon while paused; navigating to another card resumes it

#### Scenario: Close
- **WHEN** the user clicks the close (×) button at the top right
- **THEN** the story closes and the start screen is shown

#### Scenario: Chapter intro
- **WHEN** the story reaches the first card of the Social chapter
- **THEN** a chapter intro card "03 Social" with its tagline is shown before it

### Requirement: Card transition
When the card changes, a growing liquid shape SHALL reveal the next card. A pale tint of the next card's chapter color SHALL run ahead of the card, so the change shows right away, even between cards with the same background color.
- Within a chapter, the shape SHALL be a softly wobbling blob that grows from the tap point, or from the center of the card when there is none (swipe, arrow key or button, auto-advance). Its tint SHALL fade out as it spreads.
- When the chapter changes, the shape SHALL be a wave that comes in from the right, or from the left when going back, and bulges at the height of the tap point or center.

When the user prefers reduced motion, the next card SHALL fade in instead.

#### Scenario: Tap within a chapter
- **WHEN** the user taps an empty area of a Plays card and the next card is also a Plays card
- **THEN** a tinted blob appears at the tap point right away and grows until the next card is fully revealed

#### Scenario: Next chapter
- **WHEN** the story goes from the last Plays card to the Games intro
- **THEN** a wave in the Games color comes in from the right and reveals the intro

#### Scenario: Back to the previous chapter
- **WHEN** the user goes back from the Games intro
- **THEN** a wave in the Plays color comes in from the left and reveals the last Plays card

#### Scenario: Transition with reduced motion
- **WHEN** the operating system's reduced-motion setting is on and the card changes
- **THEN** the next card fades in without a blob or wave

### Requirement: Entrance animations
Every element on a card SHALL enter with at least a slight animation, staggered by short delays, including the kicker, headlines, subtitles and panels. A panel whose content has its own animation, such as rising bars or popping tiles, SHALL enter first, so it doesn't hide that animation. On the summary, the summary card SHALL enter as a whole, and the shared image SHALL NOT be affected.

When the user prefers reduced motion, all elements SHALL be in place right away.

#### Scenario: Big number card
- **WHEN** a card with a big number, a headline and a subtitle appears
- **THEN** the number, the headline and the subtitle enter one after the other

#### Scenario: Panel with animated content
- **WHEN** the busiest month card appears
- **THEN** the chart panel enters first and its bars rise visibly in it

#### Scenario: Entrance with reduced motion
- **WHEN** the operating system's reduced-motion setting is on and a card appears
- **THEN** its elements don't move or fade in one by one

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

### Requirement: Auto-advance and pause
Each card SHALL advance automatically after its display duration, and the story SHALL stop on the summary card. The display duration SHALL be picked per card from a fixed set, so that cards of the same density stay on screen equally long: 4 seconds for chapter intros, 8 seconds for short cards, 15 seconds for medium ones and 20 seconds for long ones (see Card catalog). Pressing and holding anywhere on the card for more than about 0.2 s SHALL pause the timer until released. The play/pause button at the top right or pressing the space bar SHALL toggle play/pause; the button SHALL show the play icon while paused, and navigating to another card SHALL resume playing. A short tap SHALL always navigate. When the user prefers reduced motion, auto-advance SHALL be off and cards change only on user input.

#### Scenario: Auto-advance
- **WHEN** the user doesn't interact with a card for its display duration and it is not the summary
- **THEN** the next card is shown

#### Scenario: Longer duration for dense cards
- **WHEN** the rivalry report card has the medium duration of 15 seconds
- **THEN** it advances after 15 seconds, and its progress segment fills over 15 seconds

#### Scenario: Hold to pause
- **WHEN** the user presses and holds on a card
- **THEN** the timer stops without the device vibrating, the play/pause button shows the play icon, and the timer resumes on release

#### Scenario: Reduced motion
- **WHEN** the operating system's reduced-motion setting is on
- **THEN** cards don't advance automatically

### Requirement: Progress bar
Every story card SHALL show a segmented progress bar at the top with one segment per card in the sequence. Past segments are full, the current one fills over the card's display duration, and future ones are empty. There SHALL be an extra gap between segments where the chapter changes, so the grouping stays visible when cards are skipped. The bar SHALL use the current chapter's color.

#### Scenario: Chapter gap
- **WHEN** the sequence goes from the last Plays card to the Social intro
- **THEN** the progress bar shows a wider gap between those two segments

### Requirement: Loading screen
The same loading screen SHALL be used at two moments:
1. **Parsing**, after the user picks a file and before the year selection.
2. **Preparing the review**, after the user starts it on the selection screen: computing the review and loading its covers, as one continuous step.

At both moments it shows the same indeterminate animation, with a label for the step: "Counting your plays…" / "Partien werden gezählt …" while parsing, and "Crunching your year…" / "Dein Jahr wird ausgewertet …" while preparing the review.

At both moments, the loading screen SHALL only appear if the work takes longer than 150 ms, and once shown it SHALL stay for at least 600 ms, so it never flashes. It SHALL fade in, unless the user prefers reduced motion.

#### Scenario: Fast load
- **WHEN** parsing takes 80 ms
- **THEN** no loading screen is shown and the year selection follows right away

#### Scenario: Slow parsing
- **WHEN** parsing takes 300 ms
- **THEN** the loading screen appears and stays for at least 600 ms in total

#### Scenario: Slow computation
- **WHEN** computing Hugo's 2026 review takes 200 ms
- **THEN** the loading screen appears and stays for at least 600 ms in total

#### Scenario: Slow covers
- **WHEN** computing Hugo's 2026 review takes 50 ms and loading its covers takes 2 seconds
- **THEN** the loading screen appears once, with the label "Crunching your year…", and stays until the covers have loaded

#### Scenario: Covers already cached
- **WHEN** Hugo's review is computed and its covers come from the browser cache within 150 ms in total
- **THEN** no loading screen is shown and the story opens right away

### Requirement: Opening the story
When the review is ready, the story SHALL open in the same softly wobbling blob as within a chapter (see Card transition), without a tint and growing from the center, over the loading screen, or over the selection screen when no loading screen is shown. When the user prefers reduced motion, it SHALL fade in instead. In browsers without view transitions, it SHALL appear directly.

#### Scenario: Story opens after loading
- **WHEN** the loading screen is shown and the review is ready
- **THEN** the first card is revealed in a growing blob, with the loading screen visible around it until it is covered

#### Scenario: Opening with reduced motion
- **WHEN** the operating system's reduced-motion setting is on and the review is ready
- **THEN** the story fades in without a blob

### Requirement: Covers loaded before the story
The system SHALL load every game cover the review's cards can show, in the size each card uses, before the story opens. Games a card only counts in its "+ N more" remainder MAY be included, because how many fit can depend on the screen size. Games on none of the review's cards SHALL NOT be loaded.

#### Scenario: Covers are ready
- **WHEN** Nora starts a review whose cards show 24 covers and all of them load within 3 seconds
- **THEN** the story opens after the last cover has loaded, and no card requests a cover from the network

#### Scenario: Same game in two sizes
- **WHEN** Weltstadt is in the top games list and is also the favorite game
- **THEN** both its thumbnail and its full image are loaded before the story opens

#### Scenario: Skipped card
- **WHEN** a co-player's review has no collection cards
- **THEN** no covers are loaded for collection cards

#### Scenario: No covers
- **WHEN** none of the review's games has an image URL
- **THEN** the story opens as soon as the review is computed

### Requirement: Cover loading never blocks the story
A cover that fails to load SHALL count as finished. The system SHALL wait for covers for at most 10 seconds (a tunable constant) after the review is computed, then open the story. Covers still loading at that point SHALL continue in the background and appear on their card once loaded.

#### Scenario: One cover fails
- **WHEN** one cover URL returns an error and all others load
- **THEN** the story opens once the others have loaded, and the failed cover's card shows the cover placeholder

#### Scenario: Offline
- **WHEN** the device is offline and every cover request fails immediately
- **THEN** the story opens without waiting for the time limit

#### Scenario: Slow connection
- **WHEN** 5 of 24 covers are still loading 10 seconds after the review was computed
- **THEN** the story opens, and those 5 covers continue loading

### Requirement: No input while the review is prepared
While the loading screen is shown over the selection screen, the selection screen SHALL ignore all input, including the arrow keys.

#### Scenario: Arrow keys while loading
- **WHEN** the user presses the left or right arrow key while the loading screen is shown over the selection screen
- **THEN** nothing happens, and the story opens once it is ready

### Requirement: Omit unsupported cards
A card whose stat is omitted for lack of data SHALL be skipped from the sequence without leaving a gap. If computing a stat throws an error, the stat SHALL be treated as omitted: its card is skipped, the error is logged to the browser console, and the rest of the story is shown.

#### Scenario: Failing stat
- **WHEN** computing the Points stat throws an error for an unexpected score format
- **THEN** card C10 is skipped, the error appears in the console, and all other cards are shown

#### Scenario: No rivalries
- **WHEN** no co-player has 10 decisive plays with the user
- **THEN** the rivalry report card is not part of the sequence

### Requirement: Readable on phones
Cards SHALL be legible and fully usable on a phone screen in portrait orientation (width 360 px and up) and on desktop.

On larger screens, the story SHALL keep the same portrait column (at most 420 × 860 px), centered on a dark backdrop, with previous/next arrow buttons beside it.

#### Scenario: Small screen
- **WHEN** the app is opened at 360×740 px
- **THEN** every card fits without horizontal scrolling

#### Scenario: Desktop
- **WHEN** the app is opened at 1440×900 px
- **THEN** the story is shown as a centered portrait column with arrow buttons, not stretched to the window width

### Requirement: Landscape overlay on phones
While a phone is held in landscape, the system SHALL cover the whole screen with an overlay reading "Rotate your phone" / "Dreh dein Handy", in every view, with a hint that the app only works in portrait mode. The content below SHALL NOT be reachable by touch or screen reader. The overlay SHALL disappear by itself when the phone is back in portrait, with the view below in the state the user left it. Tablets and desktop devices SHALL NOT show the overlay.

#### Scenario: Phone rotated to landscape
- **WHEN** the user turns a phone from portrait (390×844 px) to landscape (844×390 px) on the start screen, a selection step, the loading screen or a story card
- **THEN** the overlay covers the whole screen

#### Scenario: Phone rotated back
- **WHEN** the user has chosen a year, turns the phone to landscape on the player step and then back to portrait
- **THEN** the overlay disappears and the player step is shown with the same year and selected player

#### Scenario: App opened in landscape
- **WHEN** the app is opened on a phone that is already in landscape
- **THEN** the overlay is shown right away

#### Scenario: Tablet in landscape
- **WHEN** the app is used on a tablet in landscape (1024×768 px)
- **THEN** no overlay is shown

#### Scenario: Low desktop window
- **WHEN** a desktop browser window operated with a mouse is resized to 900×400 px
- **THEN** no overlay is shown

### Requirement: Story paused by the landscape overlay
The story SHALL be paused while the landscape overlay is visible. When the overlay disappears, the story SHALL return to the play/pause state it had before, on the same card and with the card's remaining display time. Pausing and resuming this way SHALL NOT flash the play/pause icon.

#### Scenario: Playing story
- **WHEN** a card with a display duration of 8 seconds has played for 3 seconds and the phone is turned to landscape for 20 seconds and then back
- **THEN** the same card is shown and advances after another 5 seconds

#### Scenario: Paused story
- **WHEN** the user has paused the story, turns the phone to landscape and then back
- **THEN** the story is still paused on the same card

#### Scenario: Story opened in landscape
- **WHEN** the review finishes computing while the phone is in landscape
- **THEN** the story waits on its first card and starts playing once the phone is upright

### Requirement: Summary card
The sequence SHALL end with a summary card showing the year's key numbers:
- the brand above the year
- up to six tiles in their chapter's color, so that every chapter is represented: plays and hours (game days when durations aren't tracked), distinct games, distinct co-players, the overall win rate, and base and standalone games acquired in the year (owner only; game days for co-player reviews when hours are shown)
- the personality title
- the top 5 games, ranked and without covers: by play time with hours when durations are tracked, otherwise by plays with play counts
- a bar chart tile in the plays color: play time per month (plays when durations aren't tracked), the busiest month highlighted
- the app's address as a footnote, so that viewers of the shared image know where to make their own

A row without data, e.g. no personality, SHALL be left out. The summary is not one of the story's cards: it has no progress bar, and shows its content in an ink box on the paper background of the start screen, with its two buttons below the box.

The summary card SHALL have two buttons below the summary content: "Share" on the left and "Replay" on the right. "Replay" restarts the story at its first card for the same year and player. "Share" renders the content of the page shown as a PNG in the browser, in the Instagram story format (9:16, 1080 × 1920 px) regardless of the screen size, and opens the system share sheet with it; where files can't be shared, it downloads the image instead. On devices with a mouse or trackpad, whose share sheets rarely offer social apps, the button reads "Save" and downloads the image directly. The summary content itself SHALL contain no buttons, story controls or cover images, so the image can be rendered without loading anything from other sites. Like every card, the summary SHALL have the close button, which returns to the start screen.

#### Scenario: Summary shown
- **WHEN** the user reaches the end of the story
- **THEN** the summary card shows the tiles, the personality title, the top 5 games and the months chart

#### Scenario: Replay
- **WHEN** the user taps "Replay" on the summary card
- **THEN** the story restarts at its first card with the same year and player

### Requirement: Year and player selection screens
Before the story, the selection SHALL happen in two steps: first the year, listing each available year with its total number of included plays of all players (partial years labeled), then the player, listing the candidates from the data-import Player selection requirement with play count and a "you" marker on the export owner. When a player other than the export owner is selected, the screen SHALL explain that their review won't include collection stats, naming the owner. The start button SHALL read "Let's go" / "Los geht's"; a back button next to it returns to the year step, and the same back button on the year step returns to the start screen. The left and right arrow keys SHALL act as the back button and the main button (next / start) of the current step.

When a step appears, including the year step after the file has loaded, its heading, explanation and list SHALL slide in slightly, from the right going forward and from the left going back, while the buttons stay in place. When the user prefers reduced motion, they SHALL appear directly.

#### Scenario: Arrow keys
- **WHEN** the user presses the right arrow key on the year step, then the left arrow key on the player step
- **THEN** the player step is shown, then the year step again

#### Scenario: File loaded
- **WHEN** the user has picked a file and the year step appears
- **THEN** the year list slides in from the right

#### Scenario: Step change
- **WHEN** the user goes from the year step to the player step and back
- **THEN** the player list slides in from the right, then the year list from the left

#### Scenario: Other player selected
- **WHEN** the user selects Nora while Hugo is the export owner
- **THEN** the screen shows "Nora's review won't include collection stats, because the collection belongs to Hugo." and the button "Start Nora's 2026"

### Requirement: Game images
Games SHALL be shown with the cover of the user's own edition when the copy has an image (`copies[].urlThumb` / `copies[].urlImage`), otherwise with the game's cover (`games[].urlThumb` / `games[].urlImage`). Ranking lists (L2) SHALL use the thumbnail; featured-game cards (L3) and the summary card SHALL use the full image. Because the export sometimes stores only a BGG thumbnail (`__small` / `fit-in/200x150`) in a copy's `urlImage`, the full image SHALL be the copy's image when it is full size, otherwise the game's image when it is full size, otherwise whichever image exists (copy first). Images SHALL keep their real aspect ratio. When no image URL exists or the image fails to load, the designed cover placeholder SHALL be shown.

#### Scenario: Own edition
- **WHEN** Weltstadt's copy has a German-edition image that differs from the game image
- **THEN** the German-edition cover is shown

#### Scenario: Copy image is only a thumbnail
- **WHEN** the Marathon card features Galactic Throne, whose copy's `urlImage` is a 200×150 thumbnail and whose game `urlImage` is the full-size original
- **THEN** the game's full-size cover is shown

#### Scenario: Image fails to load
- **WHEN** a cover URL returns an error
- **THEN** the cover placeholder is shown in its place

### Requirement: No player avatars
Players SHALL be shown by name only. Lists and tables (rankings, head-to-head rows, the player selection, the summary) SHALL NOT show avatars. The featured-person layout (L4) SHALL show the player's name on a tilted "Hello, I'm" name tag instead of a picture.

#### Scenario: Name tag
- **WHEN** the Comeback card features Konstantin Beispielmann
- **THEN** her name is shown on a "Hello, I'm" name tag, wrapping to at most two lines and cut off with an ellipsis beyond that

### Requirement: Subject player named
The selection screen SHALL name the subject player on its start button (see Year and player selection screens), and the story SHALL carry the title "Nora's 2026" / "Noras 2026" as its accessible name. The summary card SHALL NOT name the player: it shows the brand above the year only, so the shared image reads as the viewer's own year. The browser tab title SHALL stay the static "BG Wrapped". The story header SHALL show the current card's kicker instead of a title. There SHALL be no in-app menu to change year or player: to review another year or player, the user loads the file again (e.g. by reloading the page).

#### Scenario: Subject named
- **WHEN** the subject player is Nora and the language is German
- **THEN** the story's accessible name is "Noras 2026", and the summary shows "BG Wrapped" above "2026" without her name

#### Scenario: No menu
- **WHEN** the user is in the story
- **THEN** there is no control to change year or player

### Requirement: Language selection
The UI SHALL be available in English and German. The language SHALL be determined only by the browser's preferred languages: the first entry that is English or German (`en*` or `de*`) wins, and English is the fallback. The app SHALL NOT offer a language switcher and SHALL NOT store a language preference.

#### Scenario: German browser
- **WHEN** the browser's preferred languages are `de-DE, en`
- **THEN** the app is shown in German

#### Scenario: German as second preference
- **WHEN** the browser's preferred languages are `fr-FR, de`
- **THEN** the app is shown in German

#### Scenario: Unsupported language
- **WHEN** the browser's preferred languages are `fr-FR, es`
- **THEN** the app is shown in English

#### Scenario: No switcher
- **WHEN** the user views any screen
- **THEN** no language switcher is shown

### Requirement: Complete translation
All UI text SHALL be available in both languages. That includes cards, badge names and conditions, personality titles and descriptions, error messages and the summary card. Names from the export (games, players, locations, expansions) SHALL be shown unchanged.

#### Scenario: Badge in German
- **WHEN** the language is German and the Marie Kondo badge is shown
- **THEN** the badge name and condition are German, and the game names stay as exported

### Requirement: Locale-aware formatting
Numbers, currency amounts, dates, weekday and month names, and plural forms SHALL follow the active language.

#### Scenario: German formatting
- **WHEN** the language is German and the money spent is 1234 EUR on a Saturday-heavy year
- **THEN** the amount is shown as "1.234 €" and the busiest weekday as "Samstag"

#### Scenario: English formatting
- **WHEN** the language is English with the same data
- **THEN** the amount is shown as "€1,234" and the busiest weekday as "Saturday"

### Requirement: Counts stay with their word
In all UI texts, a count and the word or unit after it SHALL be joined by a non-breaking space, so a line never ends between them. Years and dates are not counts.

#### Scenario: Count at the end of a line
- **WHEN** the note "Bei »Quizzle« hast du deinen Rekord erst nach 14 Partien geknackt." wraps right after the number
- **THEN** "14 Partien" moves to the next line together

### Requirement: Time spans
Spans between two dates, such as wishlist to purchase, purchase to first play or ownership, SHALL be shown in days when shorter than a year, and in years with one decimal otherwise ("2,9 Jahre", "2.9 years"), with the unit next to the number in fact boxes, list values and sentences alike. The shelf of shame (K6) shows its spans, which are always shorter than a year, in whole months, and in days below one month. Counts of days that are not a span between two dates, such as streaks or days with plays, SHALL stay in days.

#### Scenario: Under a year
- **WHEN** a game was owned for 25 days
- **THEN** the span is shown as "25 days"

#### Scenario: A year or more
- **WHEN** a game was on the wishlist for 500 days
- **THEN** the span is shown as "1.4 years"
