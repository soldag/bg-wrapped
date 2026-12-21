## Context

This is a greenfield project. The input is a BGStats JSON export of up to about 10 MB, containing `plays` (thousands), `games` (hundreds or more, with nested `copies`), `players`, `locations`, `tags`, `challenges`, `deletedObjects` and `userInfo`. Several fields are JSON encoded as strings inside the JSON, such as `metaData` on games, copies, plays and player scores. Everything runs in the browser (see proposal.md). The required behavior is in `specs/*/spec.md`.

Data quirks found while analysing real exports, which shape the design:
- `playDate` times are placeholders or logging times. Only the date is meaningful.
- `CollectionHistory` codes combine a wishlist priority (thousands digit) with status bit flags.
- Expansions are often logged only in `expansionPlays` of the base game.
- Some co-op games (e.g. escape-room games) are not flagged `cooperative`. The app does not guess: co-op is taken from the flag only, because "everyone won" can also be a tie. Party games are often logged without a winner.
- Some names contain trailing whitespace or newlines (e.g. a player name ending in `\n\n`). Names are trimmed in the model.
- Prices exist for only part of the collection and can be in several currencies (EUR, USD).
- `games[].rating` appears to be a stale snapshot of the BGG average. The app does not use it.
- Scores are strings and may be empty, non-numeric, negative or huge (High Rollers money).

## Goals / Non-Goals

**Goals:**
- A pure, deterministic stats engine that is independent of the UI and unit-testable against fixtures.
- Load and compute a 10 MB export in under 2 s on a mid-range phone.
- Every threshold and comparison price is a named local constant in the file that uses it. There is no shared config file.

**Non-Goals:**
- Accessibility beyond native HTML element semantics (v1): no screen-reader announcements, labelled tap zones or focus management.
- Cover images in the shared summary image: BGG cover images have no CORS headers and would block rendering the image, so the summary shows no covers.
- Persisting data between sessions (v1 re-loads the file every time).
- Translating user content. Game, player and location names are shown as exported.
- Languages other than English and German.
- Any BGG API access.
- Editing or re-exporting data.

## Decisions

### Stack: Vite + React + TypeScript, Vitest, static hosting
This is the simplest toolchain for a static SPA. Next.js and similar frameworks were rejected because no server features are needed. The build output is plain static files that can be hosted anywhere, for example GitHub Pages.

### Tooling
- **Node and npm:** the Node version is pinned in `.nvmrc` (Node 26) and in `package.json` `devEngines` (Node `^26`, npm `^11 || ^12`). Packages allowed to run install scripts are listed explicitly in `package.json` `allowScripts`.
- **TypeScript:** `strict`, `noUnusedLocals`, `noUnusedParameters`, `noFallthroughCasesInSwitch`, `moduleResolution: "bundler"`, `jsx: "react-jsx"`, `noEmit`, and the path alias `@/*` → `src/*`. Imports across folders use the alias, not relative paths.
- **Vite:** `@vitejs/plugin-react`, the same `@` alias, build output to `build/` with source maps, dev server on `127.0.0.1`.
- **ESLint** (flat config, `eslint.config.js`):
  - presets: `@eslint/js` recommended, `typescript-eslint` recommended, `@eslint-react/eslint-plugin` recommended-typescript, `eslint-plugin-import-x` (recommended + react, with `eslint-import-resolver-typescript`), `eslint-plugin-react-refresh`, `eslint-plugin-formatjs`
  - rules: `comma-dangle` always-multiline, `no-empty` (empty catch allowed), `no-duplicate-imports` including exports, `import-x/no-relative-packages`
  - `@typescript-eslint/naming-convention`: camelCase by default; imports, parameters and variables camelCase or PascalCase; exported constants PascalCase or UPPER_CASE; types and enum members PascalCase; object properties unrestricted; no leading or trailing underscores
  - Node globals for config files and `scripts/` outside `src/`
  - `npm run lint` runs `eslint --max-warnings=0 --fix .`, so warnings fail
- **Prettier**, run through ESLint (`eslint-plugin-prettier`, `eslint-config-prettier`), configured in `.prettierrc.cjs`: print width 80, 2 spaces, semicolons, double quotes, trailing commas everywhere, arrow parentheses always, and `@trivago/prettier-plugin-sort-imports` with the groups third-party → CSS → `@/` → relative, separated by blank lines and with sorted specifiers. `.prettierignore` excludes `build/` and the generated `src/translations/en.json`. `npm run format` formats all files.
- **`.editorconfig`:** 2-space indentation, LF, UTF-8, final newline, trimmed trailing whitespace; no final newline for the generated `src/translations/*.json`.
- **VS Code:** `.vscode/settings.json` sets Prettier as default formatter and non-relative import specifiers.
- **npm scripts:** `start` (`vite dev`), `build` (`tsc && vite build`), `type-check` (`tsc --noEmit`), `lint`, `format`, `test` (Vitest), `i18n:extract`, `i18n:check`. Scripts in `scripts/*.ts` run with `tsx`.
- **Utilities:** `src/utils/invariant.ts` provides `invariant(condition, message)`, an assertion that throws with the message in development and a generic message in production. The data layer uses it for "can't happen" states.
- **Not used:** no CI pipeline in v1, no error tracking service (it would send data off the device), no container or web-server setup (hosting is still open, and a static host needs none).

### Styling: Tailwind CSS
All styling uses Tailwind CSS. Design tokens from the chosen design (colors including chapter colors, type scale, spacing, radii) are defined once in the Tailwind theme, and components use only theme values, so the design can be implemented 1:1. Arbitrary values are avoided except where the design requires them, such as fluid headline sizes. CSS Modules and plain CSS were considered; Tailwind was chosen because it maps directly to design tokens and to typical design-tool output.

### No component library
UI is built from standard HTML elements (`button`, `input type="file"`, `label`, `ul`, …) with custom Tailwind styles. A component library (MUI, shadcn/ui, Headless UI, …) SHALL only be added if it brings a meaningful benefit that would be costly to build by hand, for example complex accessible widgets. The app is mostly custom full-screen cards, so none is expected for v1. Using native elements also gives keyboard and screen-reader support for free.

### No router, no state library
There are only a few screens (load → year and player selection → loading → story), so the current screen is plain React state in the app root, with no URL routing. A routing library and a state management library were rejected as unnecessary. App state is small: the loaded dataset, the selected year, the selected subject player, the computed review and the current card index. It lives in React state and context. Reloading the page returns to the load screen, which is expected since nothing is persisted.

### Three layers: `parse` → `model` → `stats` → UI
1. **parse** (`src/data/parse.ts`): validates the top-level shape and JSON-decodes every nested `metaData` string once. It produces typed raw records. Validation is hand-written and checks only the fields that are used, which avoids a schema library for a single file format.
2. **model** (`src/data/model.ts`): builds a normalized, indexed `Dataset`:
   - games by id, players by id
   - included plays sorted by (date, entryDate)
   - the export owner, if any
   - per game: decoded `CollectionHistory` as `{date, flags, priority}[]` and derived ownership intervals
   - a per-game index of play dates covering both plays of the game itself and `expansionPlays`
   - a per-play classification (co-op / competitive / undecided) and parsed numeric scores

   Every quirk is handled here, once.
3. **stats** (`src/stats/<capability>/<statistic>.ts`, e.g. `src/stats/social/rivalry.ts`): one file per statistic or badge, grouped in one folder per capability (play, social, competition, collection, profile). Each file exports a pure function `(dataset, year, subject) => Result | null`, where `null` means "not enough data", and declares its thresholds as local constants at the top of the file. `computeYearStats(dataset, year, subjectPlayerId)` assembles them into one `YearStats` object, calling each stats function in a `try`/`catch` so a throwing function yields `null` and a console error instead of breaking the review. Each stats function takes the subject player instead of reading `me`; owner-only stats return `null` unless the subject is the export owner. Results are memoized per (year, subject).

Duration-based stats check one shared rule, `tracksDuration(dataset, year, subject)` in `src/stats/context.ts`: at least `MIN_TIMED_SHARE` (75%) of the subject's plays in the year have a duration. Without it they return `null` or leave their time fields `undefined`, so cards skip or trim themselves through the usual skip rules. A single shared rule was chosen over per-stat checks so a file with a few timed plays never shows hours on one card and hides them on another.
4. **UI** (`src/components`): maps a `YearStats` object to an ordered list of card descriptors, skipping `null`s, and renders them.

This keeps every spec requirement testable as a unit test on the stats layer. Computing stats directly in components was rejected because it can't be tested and duplicates quirk handling.

### Dates are plain `YYYY-MM-DD` strings
All day-level logic (streaks, gaps, ownership durations) uses calendar-date strings and a small day-arithmetic helper on UTC dates. Converting through local-time `Date` objects was rejected because DST and timezones cause off-by-one errors, and time of day is unused anyway.

### Collection timeline derivation
For each game, walk the sorted history:
- record transitions of the owned, wishlist and preordered flags (wishlist and preorder only feed Patience award)
- build ownership intervals `[acquired, left?]`
- if the copy has an `AcquisitionDate`, it always replaces the start of the most recent ownership interval (see collection-stats spec)

Multiple copies per game are rare. v1 uses the game-level history and the first owned copy's metadata (price, acquisition date).

### Money and currencies
Sum spending per currency. The primary currency is the one used by the most priced copies in the entire dataset, not just the selected year. If two currencies have the same count, choose the one whose code comes first alphabetically. Present the primary currency's amount prominently and list the others in small print. Choosing by largest total was rejected because amounts in different currencies cannot be compared: 20,000 JPY would beat 300 EUR. Exchange-rate conversion was rejected because it needs network data or stale constants.

### Thresholds and constants
There is no shared config file. Every threshold, cutoff and price is a named local `const` at the top of the file that uses it, and only that file reads it:
- the rivalry minimum (10) → `src/stats/social/rivalry.ts`
- the Late-to-the-party minimum age (5 years) → `src/stats/profile/lateToTheParty.ts`
- the Finally-played minimum (180 days) → `src/stats/collection/finallyPlayed.ts`
- the Sore-loser rule (2 plays, ≤25%) → `src/stats/collection/soreLoser.ts`
- the Digital Nomad (20%) and Duelist (50%) cutoffs → their badge files in `src/stats/profile/`
- the personality axis thresholds → `src/stats/profile/personality.ts`
- the badge award thresholds (point badges 100,000 / 1,000,000 points, Photo finisher 3 tiebreaker wins, Freeloader 30%) → their badge files
- the maximum file size (100 MB) → `src/data/parse.ts`
- the display durations → a fixed set in `src/components/views/StoryView/utils/durations.ts` (intro 4 s, short 8 s, medium 12 s, long 15 s). Each row of the card catalog (`cards/catalog.tsx`) picks one, so cards of the same density stay on screen equally long, and the pacing of the whole story can be read in one file.

Cost per play and per hour (best and worst value, Paid off, Big spender) were dropped, as they didn't fit the story of the Collection chapter. The comparison of the collection with leisure activities was dropped earlier, as an all-time collection average says little about the reviewed year.

### i18n with react-intl
- The app uses react-intl (FormatJS). `IntlProvider` wraps the app with the detected locale and `translations[locale]`. A `Locale` enum (`En = "en"`, `De = "de"`) lives in `src/types/i18n.ts`.
- **English lives in the code.** Every text is a `<FormattedMessage>` with an explicit `id` and the English text as `defaultMessage`, in ICU message syntax, e.g. `{count, plural, one {# play} other {# plays}}`. A `description` is added where the context isn't obvious to a translator.
- **Message id naming:** the id is prefixed with the component path of the file that defines it, followed by a camelCase key:
  - Structural folders (`components/`, `common/`, `views/`, `containers/`) and `index.tsx` are not part of the id.
  - A shared component in `components/common/` uses its own name: `common/CoverImage.tsx` → `CoverImage.fallbackLabel`. A component in its own folder includes the folder: `common/Badge/BadgeIcon.tsx` → `Badge.BadgeIcon.label`.
  - A view uses its name: `views/ImportView/index.tsx` → `ImportView.title`. A subtitle-component of a view is prefixed with the view: `views/ImportView/components/DropZone.tsx` → `ImportView.DropZone.hint`.
  - Story cards are subtitle-components of the story view: `views/StoryView/cards/competition/RivalryCard.tsx` → `StoryView.RivalryCard.nemesis`.
  - The key can be grouped with dots and end in a variant: `StoryView.RivalryCard.record.label`, `StoryView.CollectionFlowCard.description.netNegative`.
  - Shared message groups in `src/translations/messages/<Group>.ts` use `<Group>.<key>`, e.g. `Badges.marieKondo.name`.
  - When a component moves, its ids are renamed to match its new path.
- **Component folders:** `src/components/common/` for shared components, `src/components/views/<Name>View/index.tsx` for the screens (`ImportView`, `SelectionView`, `StoryView`), their subtitle-components in `components/` next to `index.tsx`, and the story cards in `views/StoryView/cards/`. Component files and folders use PascalCase and are named after their default export.
- **Prefer `<FormattedMessage>` over `formatMessage`.** `useIntl().formatMessage` is used only where a plain string is required, e.g. `aria-label`, `alt`, `title` or `document.title`. Messages shared by several components, or not tied to one (error messages, badge and personality names), are declared with `defineMessages` in `src/translations/messages/<Group>.ts` (e.g. `Badges.ts`, `Personalities.ts`, `ImportErrors.ts`) with ids `<Group>.<key>`.
- **Files:** `src/translations/en.json` and `src/translations/de.json` are flat `id → message` maps. `src/translations/index.ts` imports both and exports `{ en, de }`, so both languages are bundled; they are small enough that lazy loading isn't worth it.
- **`npm run i18n:extract`:** `formatjs extract 'src/**/*.{ts,tsx}' --out-file messages.json && formatjs compile messages.json --out-file src/translations/en.json && rm messages.json`. `en.json` is generated and never edited by hand.
- **`npm run i18n:check`** runs `scripts/checkTranslations.ts` with `tsx`. It compares every other locale file with `en.json` and reports:
  - `missing-id` (error): an id from `en.json` is missing
  - `unused-id` (error): an id no longer exists in `en.json`
  - `empty-message` (warning): a message is empty
  - `wrong-order` (warning): ids are not in the same order as in `en.json`

  It exits with a non-zero code on errors. With `--fix`, it rewrites the file in `en.json` order, adds missing ids with empty messages to fill in, and drops unused ids.
- **Lint:** `eslint-plugin-formatjs` is configured to enforce an explicit `id` and a `defaultMessage` on every message and to validate the ICU syntax.
- Before committing, `npm run i18n:extract && npm run i18n:check` is run, so German matches the messages in the code.
- At runtime, a missing German message would fall back to the English default; running the check prevents that from shipping.
- Language-specific grammar that ICU can't express, such as possessives of names ("Nora's" vs. "Noras", "Klaus'"), is handled by small helpers in `src/utils/i18n.ts` (e.g. `getPossessiveForm(name, locale)`).
- Numbers, currency, dates, weekday and month names use `<FormattedNumber>`, `<FormattedDate>` and related components (or the `useIntl()` equivalents where a string is required). No hand-written `Intl` wrappers are needed.
- The language is detected from `navigator.languages` at startup (first `en*`/`de*` entry, fallback English). Nothing is stored, and there is no switcher.
- The stats engine returns only data, never text, so it is language-independent. Personality titles and badges are returned as ids and translated in the UI.

react-intl was chosen over a hand-written catalog because ICU plurals, interpolation and locale-aware number and date formatting come built in and well tested. react-i18next was the other candidate; react-intl is closer to the platform `Intl` APIs and its ICU syntax handles German and English plurals and selects cleanly.

### Visual design: "Block Party"
The UI implements the "Block Party" direction from the Claude Design project "BGStats Wrapped design directions" (the app's former name) (https://claude.ai/design/p/28ad3b7a-2b58-4d9e-b0e8-866eeb52da72, file `BGStats Wrapped.dc.html`, components in `WrappedKit.dc.html`). The full export is in [`assets/`](assets/): `WrappedKit.dc.html` defines every turn 3 screen (sizes, type, colors, animations) and is the source for the implementation. Its turn 3, "layout system, one-of-a-kind screens, stress tests", is the reference. The earlier full-story turn 2 is superseded where they differ, e.g. its "Save image" button and "Your crew" card. The design's "No owner player in this export" error screen is ignored: exports without an owner are accepted (see data-import).

**Tokens** (go into the Tailwind theme):
- Ink `#15120F` (text, dark rows, desktop backdrop), paper `#FFF4E6` (light surfaces), neutrals `#F2E2CC`, `#EBDAC3`, `#D9C3A5`, `#2B2622`
- Chapter colors: Plays `#FF6A3D`, Games `#5ED1C1`, Social `#FF9BD2`, Competition `#7D95FF`, Collection `#C8F25A`, Wrap-up `#FFD23F`. A card fills with its chapter color, and the progress bar uses it.
- Type: Bricolage Grotesque (display: numbers, headlines; weight 800) and Figtree (UI and body; 400–800). Small labels are 10–13 px, weight 800, uppercase with letter spacing.
- Type scale (`--text-*`): body sizes `micro` 10, `caption` 11, `detail` 12, `chip` 13, `note` 14, `body` 15, `lead` 18 (the sentence under a headline), `tagline` 20 px; display sizes `display-2xs` 22, `display-xs` 28, `display-sm` 32, `display-md` 40, `display-lg` 46, `display-xl` 52, `display-2xl` 64, `display-3xl` 84 px; and `fluid-*` sizes that follow the container width. Each sets a default line height; `leading-*` (`number`, `display`, `heading`, `snug`, `normal`, `relaxed`) and `tracking-*` (`number`, `display`, `caps`, `kicker`) cover the rest.
- Radii: `segment` 3, `chip` 6, `cell` 10, `tile` 14, `row` 18, `panel` 22, `card` 26, `sheet` 32 px, and pills.
- Components use only these tokens and the spacing scale, no arbitrary sizes. Arbitrary values are left for what is specific to one element: rotations, shadows, percentages, grid templates and sizes computed from text length (big numbers, name tags).

**Fonts are self-hosted** via `@fontsource-variable/bricolage-grotesque` and `@fontsource/figtree`, not loaded from Google Fonts as in the prototype. That keeps the "no requests except BGG images" promise and works offline.

**Layout types → components** (`views/StoryView/layouts/`). Which card uses which layout is defined by the Card catalog in the wrapped-presentation spec:
- **L1 Big number** (`BigNumberLayout`): number size computed from its length; headline steps down 40 → 32 → 28 px; an optional sentence, list panel and note chip.
- **L2 Ranking** (`RankingLayout`): a kicker, a display headline, then 2–5 rows, row #1 always dark; games show their cover thumbnail (or initials), people and places none; a grey "+ N more" row for the rest, which takes the place of the 5th row so a list never has more than 5 rows; optional note.
- **L3 Featured game** (`FeaturedGameLayout`): structured like L4: kicker, a display headline saying what the card is about (e.g. "No game got a better rating from you"), the tilted cover filling the free space at its real aspect ratio (a designed placeholder when missing), the game name, then the optional note and an optional ink box with the big fact or a paper panel. The headline was added because the small kicker alone didn't make clear what a cover-dominated card is about.
- **L4 Featured person** (`FeaturedPersonLayout`): kicker, a display headline saying what the card is about, a tilted "Hello, I'm" name tag (ink header, paper body with the name, yellow strip), then the optional note and an optional ink box with the big fact in the chapter color + label, or a paper panel.
- **L5 Head-to-head** (`HeadToHeadLayout`): record rows of wins vs. losses with a bar. Either a title and labeled lists (rivalry: nemesis = worst record, favorite victim = best, with the win rate next to each bar), or a centered figure with the records behind it in one paper box (win rates: the overall rate as figure, and a row with record, bar and rate for competitive and co-op plays).
- **L6 Streak** (`StreakLayout`): the number and headline centered in the free space as in L1, then a paper box at the bottom with the date range as a line of text and the streak's cells. Day streaks are laid out as a calendar (Monday to Sunday, with weekday headers, the first day on its weekday), each cell showing the number of plays that day. Win streaks form a chain of cells, each showing the game's cover (or initials). Up to three weeks, the calendar shows every week; a longer streak shows its first week, a row of dots, and its last week, so the end day keeps its weekday. Chains are a grid of 7 columns, or 10 smaller columns above 14 units, so rows are full on any screen width; at most 6 rows (60 cells) are drawn, the last one a grey tile summarizing the rest as "+N".
- **L7 Distribution** (`DistributionLayout`): SVG bars; the peak bar in ink, the rest in the chapter color.
- **L9 Collection flow** (`CollectionFlowLayout`): one tile per game showing its cover (departed games greyed out). The column count (3–8, shared by both sides) is the fewest whose tiles fit the measured free height, so the tiles come out as large as possible on every screen. When even 8 columns don't fit all games, the covers fill the space and a grey "+N" tile of 2 × 2 cells in the bottom-right corner stands for the rest.
- One-of-a-kind: `ChapterIntroCard`, `PersonalityCard` (4 axis sliders + title), `SummaryCard`.
- Shared: `Badge` (a starburst plus name sticker, with a slot for a custom icon per badge), `CoverImage` (each caller passes its own placeholder as `fallback`), `ProgressBar`.
- Shared card parts (`layouts/CardShell.tsx`), so every layout places them the same way: `CardHeader` (an awarded badge directly above the card title), `CenteredFigure` (the badge directly above a big figure centered in the free space), `Kicker`, `Headline`, `Subtitle`, `CardFooter` (the note chip, then the box at the bottom: a fact box, a paper panel, record rows or a chart; or the note last when there is no box), `Note`, `FactBox` and `PaperPanel` (the paper box at the bottom). The key number of a sentence under a headline can be set as an inline ink chip in the chapter color (`highlight` in `layouts/richText.tsx`). An awarded badge always sits directly above the card's headline: the title at the top, or the centered figure. List rows are built with `toGameEntry` for games.

Values the prototype made up (the year list, the personality "The Arena Scout" and its axis positions, restaurant/escape room/streaming costs, streak dates) are placeholders. The real values come from the stats and the constants in the stats files.

### Presentation
- Cards are React components that take a typed props slice and pick one of the layout components above. The card sequence is built from the Card catalog: one descriptor per catalog row, filtered by the skip rules. A `Story` component handles navigation (tap thirds, swipe, arrow keys; hold to pause; a play/pause button and space to toggle play/pause; a close button back to the start screen), the auto-advance timer using each card's `durationMs`, the progress bar with chapter gaps, the chapter intro cards, and the summary with "Share" (or "Save") and "Replay". There is no menu; changing year or player means loading the file again.
- Animations use CSS transitions and the Web Animations API (`element.animate`), with no animation library:
  - **Card transition:** the new card is revealed with a circular `clip-path` growing from the tap point (about 560 ms, `cubic-bezier(.7,0,.2,1)`).
  - **Elements on a card:** they grow in with short staggered delays.
  - **Loading screen:** five chapter-colored blocks hop in a wave.

  With `prefers-reduced-motion`, transitions become a plain cross-fade and auto-advance is off.
- The loading screen is the generic `LoadingOverlay` component (animation plus a label passed in by the view), laid over the import view while parsing and over the selection view while computing the review, so neither loses its state. Each time it is shown only after 150 ms, and once visible it stays for at least 600 ms.
- Charts (e.g. the weekday chart) are hand-written SVG. They are small and fixed, so a chart library would cost more bundle size than it saves.

### Testing
- Vitest unit tests per stats module use small hand-built fixtures that cover each spec scenario.
- Tests live in a top-level `test/` directory that mirrors `src/` (e.g. `test/stats/play/play.test.ts` for `src/stats/play/`), not next to the code. Shared helpers are in `test/helpers/` (imported as `@test/helpers/...`), the Vitest setup in `test/setup.ts`.
- One smoke test runs `computeYearStats` on a made-up dataset for the owner and a co-player. No test reads a real export, and no name or value from one is used in tests, specs or mockups.
- `BGStatsExport.json` is added to `.gitignore`.

## Risks / Trade-offs

- [Format changes in BGStats exports] → Parsing is tolerant: unknown fields are ignored, and a missing optional field disables the stats that need it instead of failing the load.
- [Collection history only reflects syncs, so dates can lag the real purchase date by days] → Accepted. Copy `AcquisitionDate` always takes precedence when set.
- [German strings are about 30% longer and may break card layouts] → Test every card at 360 px in German. Titles, headlines, game names, name tags and big numbers are sized by `useFitText` (`src/hooks/`): the largest size between a minimum and a maximum at which the text fits its width in a set number of lines, measured in the browser instead of estimated from the character count.
- [Large exports on slow phones] → Files above 100 MB are rejected before reading. Each nested `metaData` is parsed once. Stats are computed for the selected year only and memoized. If computation exceeds about 500 ms, move it to a Web Worker (not planned for v1).
- [Thresholds feel wrong for other users' data] → All thresholds are named constants next to the logic that uses them, and cards are omitted rather than shown with weak data.
- [Personal data in the fixture] → Gitignored. Tests use synthetic fixtures.

## Migration Plan

Not applicable (new app). Deploy by publishing the static build.

## Open Questions

- Final badge captions in English and German (wording only). The personality titles are defined in gamer-profile.
- Custom icons for each badge (the design leaves a slot per badge).
- Hosting target (GitHub Pages vs. another static host).
