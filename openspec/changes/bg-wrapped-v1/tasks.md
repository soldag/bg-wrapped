## 1. Project setup

- [x] 1.1 Scaffold the Vite + React + TypeScript app with Tailwind CSS and Vitest (no component, routing or state libraries), and the tooling from design.md: `.nvmrc` and `devEngines`, `tsconfig.json` with the `@/` alias, `vite.config.ts`, the npm scripts, and `src/utils/invariant.ts`. Verify that `npm start`, `npm run build`, `npm run type-check` and `npm test` succeed, that a Tailwind class renders in the dev page, and that an `@/` import resolves in both TypeScript and Vite.
- [x] 1.2 Set up ESLint (flat config with the presets and rules from design.md), Prettier with import sorting, `.prettierignore`, `.editorconfig` and `.vscode/settings.json`. Verify that `npm run lint` passes on the scaffold, fails on a warning (`--max-warnings=0`) and on a naming-convention violation, and that `npm run format` sorts imports into the configured groups.
- [x] 1.3 Add `BGStatsExport.json` and `*.bgsplay`/export files to `.gitignore`. Thresholds are not collected in a shared file; each is a local constant in its stat, card or parser file, as listed in design.md. Verify that `git check-ignore BGStatsExport.json` matches.
- [x] 1.4 Set up i18n with react-intl:
  - `IntlProvider`, the `Locale` enum and browser-language detection
  - the component folder structure (`common/`, `views/<Name>View/`) and the id naming rule from design.md
  - `src/translations/{en,de}.json`, `index.ts` and `messages/` for shared `defineMessages` groups
  - `npm run i18n:extract` (`formatjs extract` + `formatjs compile` into `en.json`)
  - `npm run i18n:check` via `scripts/checkTranslations.ts` (missing-id, unused-id, empty-message, wrong-order, `--fix`)
  - `eslint-plugin-formatjs` enforcing ids and default messages
  - the possessive helper in `src/utils/i18n.ts`

  Verify with a unit test for detection (`de-DE` → German, `fr-FR, de` → German, `fr-FR, es` → English), a lint error for a message without `defaultMessage`, `i18n:check` failing on a missing German id and passing after filling it in, and unit tests for the possessive helper in both languages.
- [x] 1.5 Add the Block Party tokens from design.md (ink, paper, neutrals, chapter colors, Bricolage Grotesque + Figtree type scale, radii) to the Tailwind theme, with self-hosted fonts via `@fontsource`. Verify that a sample card uses only theme values and matches the design, and that no request to Google Fonts is made.

## 2. Data layer

- [x] 2.1 Implement `parse` with the 100 MB size check before reading, top-level validation (`userInfo` optional) and one-time decoding of nested `metaData` strings. Verify with unit tests for a valid file, a file over the size limit, invalid JSON, a missing collection, a missing `userInfo` and malformed `metaData`.
- [x] 2.2 Implement the date helpers on `YYYY-MM-DD` strings (diff in days, add days, weekday, month). Verify with unit tests that cover leap years and year boundaries.
- [x] 2.3 Implement the `Dataset` model:
  - export owner resolution (optional)
  - ignored-play exclusion
  - (date, entryDate) ordering
  - anonymous-player flag
  - play-date index, including plays as an expansion
  - trimmed game, player and location names
  - owner-only use of `previouslyPlayedAmount`
  - alphabetical tie-breaking helper (locale collation)

  Verify with unit tests for each data-import scenario, including the case of an expansion logged only with its base game.
- [x] 2.4 Implement `CollectionHistory` decoding (`% 1000` flags, priority), transitions, ownership intervals and the `AcquisitionDate` precedence. Verify with unit tests for the `3002` case, the departure case and the three acquisition-date scenarios, including attribution to the `AcquisitionDate` year.
- [x] 2.5 Implement play classification (co-op / competitive / undecided) and numeric score parsing. Verify with unit tests for a no-winner party game, a full-table tie in a non-cooperative game (undecided), a co-op loss without any winner, a shared win and non-numeric scores.
- [x] 2.6 Implement available-year detection (years with plays only) and the partial-year label. Verify with unit tests that a 2026 export dated Sep 14 yields "2026 (until Sep 14)", that a year with only collection changes is not offered, and that a missing export date yields no partial label.
- [x] 2.7 Implement the player list per year (top 5 by plays, owner always listed and preselected, fallback to the most active player) and filtering of plays to the subject player. Verify with unit tests for each player selection scenario.

## 3. Play stats

Each statistic and badge in sections 3–7 goes in its own file under `src/stats/<capability>/`, with its thresholds as local constants. Stats that share private helpers may share a file (e.g. `weekdays` and `months` in `distribution.ts`); a shared topic alone is no reason.

- [x] 3.1 Implement totals, new-to-me games, top games and favorite game of the year (rating, then plays, then play time). Verify with play-stats spec scenario tests.
- [x] 3.2 Implement the longest day, and weekday and month distribution. Verify with unit tests, including months without plays.
- [x] 3.3 Implement the longest play streak and the longest gap. Verify with unit tests for a 10-day streak and for a gap that spans a month boundary.
- [x] 3.4 Implement locations, and player-count distribution. Verify with unit tests.
- [x] 3.5 Implement played vs. advertised time (median ratio, fastest and slowest games with ≥3 plays). Verify with unit tests, including exclusion of zero-duration plays and games with too few plays.
- [x] 3.6 Implement the online play stat (plays and hours with shares, top online games, platform; flag only). Verify with unit tests for each online play scenario.
- [x] 3.7 Decide first plays by the `newPlayer` flag, overridden by an earlier play (including as an expansion) or the owner's `previouslyPlayedAmount`, in one helper shared by totals, One-Hit Wonder, the Explorer/Loyalist axis, Late to the party and Discovery partner. Verify with unit tests for flagged, unflagged and contradicted first plays.

## 4. Social stats

- [x] 4.1 Implement top co-players and new people, excluding anonymous players. Verify with unit tests.
- [x] 4.2 Implement the discovery partner (replacing Teacher), new acquaintance, busiest day and most social game. Verify with unit tests.
- [x] 4.3 ~~Connector~~ (removed).
- [x] 4.4 Implement the rivalry report card with the minimum threshold, nemesis and favorite victim. Verify with unit tests for the nemesis and below-threshold scenarios.
- [x] 4.5 Implement Freeloader (in-person plays of games not owned, top games). Verify with a unit test.
- [x] 4.6 Implement the Comeback badge (more than 365 days since the last shared play, longest gap featured). Verify with unit tests for the longest-reunion, exactly-365-days and new-person scenarios.

## 5. Competition stats

- [x] 5.1 Implement separate competitive and co-op win rates. Verify with a unit test showing that no combined rate is produced.
- [x] 5.2 Implement streaks: overall win and loss (competitive and co-op), limited to the year. Verify with unit tests, including undecided plays that neither break nor extend a streak.
- [x] 5.3 Implement Photo finish (tiebreaker win count, latest wins, tiebreaker losses). Verify with unit tests for each scenario.
- [x] 5.4 Implement victory-point metrics (raw total and main source), new personal bests. Verify with unit tests, including `noPoints` games and negative scores.

## 6. Collection stats

- [x] 6.1 Implement acquisitions and departures (base/expansion split, net). Verify with unit tests.
- [x] 6.2 Implement money spent per currency with price coverage. Verify with unit tests.
- [x] 6.3 Implement Patience award and Try before you buy, including days from first play to acquisition (Love at first play, Slow burner, test plays and wins), counting base and standalone games only. Verify with unit tests for each scenario, including first play on the acquisition day.
- [x] 6.4 Implement Shortest relationship, counting plays as an expansion. Verify with unit tests.
- [x] 6.5 Implement shelf utilization and shelf of shame, owned at year end or at the export date. Verify with unit tests for each scenario.
- [x] 6.6 Implement Sore loser. Verify with unit tests.
- [x] 6.7 Implement the Finally played badge (first play in the year, at least the configured minimum after acquisition, owned at first play). Verify with unit tests for the long-wait, below-minimum and played-before scenarios.

## 7. Gamer profile

- [x] 7.1 Implement the personality axes, axis positions and the title from the most extreme axis. Verify with a unit test of the type assignment scenario.
- [x] 7.2 Implement gaming age and Late to the party (first play in the year only, older release wins ties). Verify with unit tests for each Late to the party scenario.
- [x] 7.3 Implement the outlier badges: One-Hit Wonder, Revival, Time Traveler, Marathon, Loyal, Duelist, Digital Nomad and Marie Kondo. Verify with unit tests for each badge, including the "not awarded" case.
- [x] 7.4 Implement `computeYearStats(dataset, year, subjectPlayerId)` that assembles all modules, with owner-only stats returning `null` for other subjects. Add a smoke test on a made-up dataset for the owner and for a co-player, and verify that no module throws and that the co-player review has no collection stats.

## 8. Presentation

- [x] 8.1 Build `ImportView` (file picker, drag and drop with drag-over state, error screens for "not a BGStats export" and "too large for this device" (size limit)), `SelectionView` (year step with play counts, player step with play counts, "you" marker and collection hint) and `LoadingOverlay` (used for parsing and for computing; 150 ms delay, 600 ms minimum, block animation). Verify manually in both languages with a real export and with an invalid file, and with unit tests for the loading-screen timing at both moments.
- [x] 8.2 Build the `Story` component and the card sequence from the Card catalog (one descriptor per row, general and per-card skip rules, owner-only cards): tap thirds, swipe, arrow keys, auto-advance with each card's `durationMs`, stopping on the summary, hold to pause, a play/pause button and space to toggle play/pause, a close button, reduced-motion handling, the progress bar with chapter gaps, chapter intro cards, skipping `null` cards, the clip-path card transition, and the desktop column with arrow buttons. Verify with component tests for navigation, per-card auto-advance durations, pause, the catalog skip scenarios and "Start over".
- [x] 8.3 Build the shared components `Badge`, `CoverImage` (real aspect ratio, placeholder) and the layout components L1–L9 from design.md. Verify each against the design's stress tests (long German headline, long name, missing cover, 2-row ranking, long player name).
- [x] 8.4 Build the Plays and Games chapter cards P0–P11 and G0–G11 from the Card catalog. Verify visually at 360×740 and on desktop, in English and German.
- [x] 8.5 Build the Social and Competition chapter cards S0–S6 and C0–C12 from the Card catalog. Verify visually at 360×740 and on desktop, in English and German.
- [x] 8.6 Build the Collection and Wrap-up chapter cards K0–K10 and R0–R1 from the Card catalog. Verify visually at 360×740 and on desktop, in English and German.
- [x] 8.7 Build the summary card (R2) with badge selection by priority and the "Start over" button below the content. Verify with a unit test for the badge priority scenario, and visually at 360×740 and on desktop, in English and German.
- [x] 8.8 Show the subject player's name in the story title and summary card (possessive helper). Verify in English and German, and that no menu for changing year or player exists.
- [x] 8.9 Only use durations when the user usually tracks them (at least 75% of the year's plays have one): hide or trim every duration-based card and detail otherwise, fall back to the box time for the Snacker/Feaster axis, and add the Top games by time card (G5), skipped when it repeats G4. Verify with unit tests for the threshold, the time ranking and each gated stat.

## 9. Wrap-up

- [x] 9.1 Run a full walkthrough with a real export for 2025 and 2026. Check that the numbers are plausible, tune the personality thresholds, and review the badge copy in English and German.
- [x] 9.2 Check that the production build makes no network requests other than BGG image URLs, in particular no font requests (browser devtools network tab).

## 10. Slide review

- [x] 10.1 Pass each card's own display duration to the story (the catalog passed the short duration for every card), and pick durations from the fixed set in `cards/durations.ts`. Verify with a catalog test.
- [x] 10.2 Remove stats and fields no card shows: played vs. advertised time with the Box time card and the Speedster and Ponderer badges, the loss streak, the online platform, unused badge captions, and candidate lists, shares and counts no card reads. Verify with the updated stats tests.
- [x] 10.3 Merge the competitive and co-op win rate cards into one card (C1), replace the Online card's bars with an L1 sentence, merge the months and weekdays cards into one component, and drop the L8 layout.
- [x] 10.4 Consolidate shared card parts (`CardHeader`, `CardTitle`, `PaperPanel`, `Subtitle`, `getTileDelayStyle`, `toGameEntry`, shared unit messages, month and weekday names, hour formatters) and place every awarded badge directly above the card's headline.
- [x] 10.5 Replace arbitrary sizes, line heights, letter spacing and radii with theme tokens, merging close sizes into one scale.
- [x] 10.6 Unify card texts: plain kickers, notes as full sentences ending with a period, × instead of x, no dashes as punctuation, "games" for games and "plays" for plays. Update English and German.
- [x] 10.7 Render the note chip and the bottom box through one `CardFooter` in every layout, show the overall win rate with the competitive and co-op records, bars and rates in one shared box (also on the summary tile), and keep the real share of a most common player count above 8. Verify with component tests.
- [x] 10.8 Check every card visually at 360×740 and on desktop (1440×900), in English and German, with a real export: no card overflows or scrolls horizontally. Fixed on the way: the Pile of Shame list (a "+ N more" row now takes the place of the 5th entry), the personality pills at 360 px, "your table" in the Different games headline and the Social tagline, and a doubled period after a game name ending in "!" on Player counts.
