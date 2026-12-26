# Tasks

## 1. Base

- [x] 1.1 Rebuild the `## MODIFIED Requirements` from the main specs of 2026-12-26 and adapt the plan to the merged changes. Verify that the diff between main spec and delta shows only this change's edits, and that `npm test` passes before any code is written.
- [x] 1.2 Remove One-Hit Wonder: stat, card, catalog entry with `MIN_ONE_HIT_WONDERS`, messages in both languages, and tests. Verify that a case-insensitive search for "one-hit" and "oneHit" in `src/` and `test/` finds nothing, and that type check and tests pass.

## 2. Plays and Games cards

- [x] 2.1 Move the calculation of the previous year's matching end date from `totals.ts` to a helper in `src/stats/context.ts`. Verify that the existing totals tests, including the partial year ones, pass unchanged.
- [x] 2.2 Add the play milestone stat and the Milestone card (P12) after Hours, with its cover declared in `getCovers`. Verify with stat tests for all scenarios of "Play milestones", a card test, and P12 in the catalog's cover test.
- [x] 2.3 Add the Cooled off stat and card (G12) after Rediscovered, with its cover declared in `getCovers`. Verify with stat tests for all scenarios of "Cooled off", card tests for some plays, no plays and a partial year, and G12 in the catalog's cover test.
- [x] 2.4 Add the Keepers stat and card (G13) after New to you. Verify with stat tests for all scenarios of "Keepers", a card test, and a catalog test that it is skipped without `newPlayer` flags.

## 3. Social card

- [x] 3.1 Add a helper for the Monday of a date's week to `src/utils/date.ts`. Verify with unit tests for a Monday, a Sunday and a week across New Year.
- [x] 3.2 Add the standing date stat and card (S7) after Top co-players. Verify with stat tests for all scenarios of "Standing date", plus an anonymous player, a tie and a run that began in the previous year, and with a card test.

## 4. Additions to existing cards

- [x] 4.1 Add the records to the totals and show them as the note on Plays (P1) and Different games (G1), before the existing notes. Verify with stat tests for the three record scenarios and card tests that the record replaces the comparison, and that the old notes appear without one.
- [x] 4.2 Add the number of new games played at least 3 times to the totals and show it as a sentence on New to you (G2). Verify with a stat test, and card tests for the sentence next to the pace note and for its limits (5 new games, 2 of them repeated).
- [x] 4.3 Report the day with the most plays for each top game, and show the highest one of the listed games as the note on Top games (G4) from 8 plays. Verify with stat tests for the new scenario and the tie, and card tests for 7 and 8 plays, a tie and a hidden row.
- [x] 4.4 Add the best month to the win rates and show it as a sentence on Win rates (C1) when there are both kinds of play. Verify with stat tests for the three best month scenarios, and card tests with both kinds and with one kind.
- [x] 4.5 Add the longest ended losing streak to the streaks and show it as the note on Win streak (C4) when it is at least as long as the win streak. Verify with stat tests for both losing streak scenarios, and card tests for a shorter, an equal and no losing streak.

## 5. Integration check

- [x] 5.1 Run `npm run type-check`, `npm run lint`, `npm run format:check`, `npm test`, `npm run build` and `npm run i18n:check`. Verify that all pass.
- [x] 5.2 Step through a full review in the browser at 360×740 and 1440×900, in English and German, for the export owner and a co-player. Verify that the new cards appear in the order of the card catalog, all covers are there, and no text is cut off or overlaps, on Win rates and New to you in particular.
