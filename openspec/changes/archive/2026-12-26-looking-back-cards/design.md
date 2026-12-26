# Design

## Context

- Each stat is a pure `StatFn` of dataset, year and subject in `src/stats/`, registered in `computeYearStats.ts`. Each card is a component plus a `CardDescriptor` in `catalog.tsx`, which holds the skip rules and covers.
- The dataset holds all years, so looking back needs no import changes. `context.ts` already memoizes a subject's plays, their plays per year, their shared plays and the new games of any year.
- A card has one note at the bottom, and by convention one fact per note. L1 and the figure variant of L5 also take a sentence (`subtitle`) under the headline.
- Lists show only as many rows as fit the screen, so a note about a listed game has to be chosen from the rows shown.

## Goals / Non-Goals

**Goals:**
- No new layouts, badges or shared components.
- No card says the same thing twice after an addition.

**Non-Goals:**
- Milestones other than play counts, such as hours or wins.
- Explaining why a game cooled off, e.g. because it was sold.

## Decisions

### Minimums that hold for any user

Every new card and note has a minimum that is checked per user and year, so nobody gets a card about next to nothing:

- A drop only means something from a regular game, so Cooled off needs 10 plays in the year before. People who log little don't get the card.
- A share of last year's new games needs a base (5 games), and a game counts as kept from 3 days, as 3 plays on one evening are no habit.
- 4 weeks in a row is the shortest run that can't come from a holiday or a few visits.
- A best month needs 3 months to compare, each with as many decided plays as the Win rates card itself needs (10).
- A record needs 2 earlier years. With one, it only repeats the comparison with the previous year.
- Exports without `newPlayer` flags have no Keepers card, like the other cards about new games.

### Card names and IDs

New cards get unused numbers (P12, G12, G13, S7); no existing ID changes. The idea "Here to stay" is called **Keepers**, because "Here to stay" is already the headline of New acquaintance (S2a).

### Position in the story

- Milestone follows Hours, so the first three cards are the big totals.
- Keepers follows New to you: this year's new games, then what became of last year's.
- Cooled off takes One-Hit Wonder's place after Rediscovered, as its counterpart.
- Standing date follows Top co-players, before the cards about new people.

### Play milestones: 100, 250, 500, then every 500

Steps of 1,000 would leave most years without the card. Steps of 100 would show it every year, but nobody celebrates their 1,700th play. The early steps at 100 and 250 give people who log little or have just started a milestone, too. In years without one, the card is skipped.

A game's own milestone (50, 100, every further 100) was planned as the note, but dropped when the texts were reviewed.

`previouslyPlayedAmount` doesn't count: the card says "logged" plays, and these plays have no date.

### Compare the same period for Cooled off, full years for records

In a partial year, most games would seem to cool off when compared with a full year, so both years count up to the same date, as on the Plays card. The date calculation moves from `totals.ts` to a helper in `context.ts` that both use. A record is the other way round: beating a full year with a partial one is still true, and more impressive.

### Notes: replace or add

| Card | Addition | Where | Reason |
| --- | --- | --- | --- |
| P1, G1 | record | replaces the note | a stronger version of the same comparison; it still names the difference |
| G2 | played at least 3 times | sentence under the headline | the pace note stays |
| G4 | most plays on a single day | replaces the note from 8 plays | below that, the share of the top 5 says more |
| C1 | best month | sentence under the headline | only with both kinds of play; otherwise the sentence is taken by the record |
| C4 | losing streak | replaces the note when at least as long as the win streak | a shorter one is no story |

### Losing streaks reuse the win streak's sequence

`findLongestRun` already takes any run condition. The losses at the end of the sequence are cut off first, so an unfinished losing streak can't hide an earlier one that ended.

### Weeks start on Monday in both languages

A locale-dependent week start would give the same export different streaks in English and German. A helper in `src/utils/date.ts` returns the Monday of a date's week. A week across New Year only counts with its plays in the selected year.

### Draft texts

`{…}` are values; plural forms and non-breaking spaces are left out here.

| Card | Part | English | German |
| --- | --- | --- | --- |
| P12 | kicker | Play milestone | Partien-Meilenstein |
| P12 | headline | A play worth celebrating | Eine Partie zum Feiern |
| P12 | fact label | plays logged in total by {March 14} | Partien hattest du am {14. März} insgesamt erfasst |
| G12 | kicker | Cooled off | Abgekühlt |
| G12 | headline | This used to be a regular | Das war mal ein Dauerbrenner |
| G12 | fact label | plays the year before, only {1} in {2026} | Partien im Vorjahr, {2026} nur noch {eine} |
| G12 | fact label, none | plays the year before, none in {2026} | Partien im Vorjahr, {2026} keine einzige |
| G12 | fact label, partial year | plays by this time the year before, only {1} in {2026} | Partien im Vorjahr um diese Zeit, {2026} nur noch {eine} |
| G13 | kicker | Class of {2025} | Jahrgang {2025} |
| G13 | headline | of your {40} new games from {2025} stayed in rotation | deiner {40} neuen Spiele aus {2025} haben sich gehalten |
| G13 | note | «{game}» led the way with {18} plays in {2026}. | Vorne lag {2026} »{game}« mit {18} Partien. |
| S7 | kicker | Week after week | Woche für Woche |
| S7 | headline | You two played every week | Ihr habt jede Woche gespielt |
| S7 | timeline label | {18} weeks in a row with at least one play | {18} Wochen in Folge mit mindestens einer Partie |
| S7 | note | In that time, you played together {41} times. | In dieser Zeit habt ihr {41} Partien zusammen gespielt. |
| P1 | note, record | You beat your old record from {2025} by {50} plays. | Deinen alten Rekord von {2025} hast du um {50} Partien geschlagen. |
| G1 | note, record | You beat your old record from {2025} by {10} games. | Deinen alten Rekord von {2025} hast du um {10} Spiele geschlagen. |
| G2 | sentence | You played {12} of them at least {3} times. | {12} davon hast du mindestens {3} Mal gespielt. |
| G4 | note | One more round? On {February 7}, you played «{game}» {9} times. | Noch eine Runde? Am {7. Februar} hast du »{game}« {9} Mal gespielt. |
| C1 | sentence | {May} was your month, with {24} wins in {30} plays. | Der {Mai} war dein Monat: {24} Siege in {30} Partien. |
| C4 | note | There was also a streak of {9} losses. It ended with a win. | Es gab auch eine Serie von {9} Niederlagen. Sie endete mit einem Sieg. |

## Risks / Trade-offs

- [The same person or game can fill several cards, e.g. the standing date and the top co-player are often the same] → Accepted: the cards say different things about them. The name tag looks different from the ranking.
- [Milestones and records depend on when logging started and on imported plays] → The texts say "logged", or compare only with the user's own years.
- [For co-players, only plays in the owner's export count, so their milestones and records are those of the shared plays] → Accepted, as for all their stats.
- [The added sentence on Win rates makes a dense card taller] → Checked at 360×740 in task 5.2.
