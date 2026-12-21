## Why

BGStats records years of board game activity (plays, players, collection changes, purchases), but only offers static stats screens and a full-dataset export. There is no fun "year in review" like Spotify Wrapped. A frontend-only app that reads the export and filters it to one year can tell that story without any backend or account, and without the user's data ever leaving their device.

## What Changes

- New single-page React app (no backend) that loads a BGStats JSON export from the user's device, parses and normalizes it in the browser, and lets the user pick a calendar year and the player to review: the export owner by default, or any of the year's 5 most active players.
- A stats engine that computes a year-in-review from the full dataset. The full history is needed for "new to me" and "first time" comparisons.
  - **Plays**: totals, hours, distinct games, new-to-me games, top games, favorite game of the year (by personal rating, then plays), longest day, busiest weekday and month, longest play streak and longest gap, locations, online play (plays, hours, top game), player-count distribution.
  - **Social**: top co-players, new people met, new acquaintance, discovery partner (games discovered together), busiest day, most social game, Rivalry report card (head-to-head records, nemesis, favorite victim), Freeloader (in-person plays of games not owned), Comeback (reunion with someone not played with for over a year).
  - **Competition**: competitive and co-op win rates and the overall win rate across both, win streak, Photo finish (tiebreaker wins, Photo finisher badge from 3), point total with badges (hunter, millionaire), new personal bests.
  - **Collection**: games acquired and games that left (from collection history), money spent, Patience award, Try before you buy, Shelf of shame, Shelf utilization, Finally played, Sore loser (sold after losing).
  - **Gamer profile**: gamer personality, gaming age, the outlier stats One-Hit Wonder, Revival, Time Traveler, Marathon and Loyal, and the badges Late to the party, Duelist, Digital Nomad, Marie Kondo and Shopping spree.
- UI in English and German. The language follows the browser's language settings; there is no switcher. Numbers, currencies and dates are formatted for the active language.
- A story-style presentation following the "Block Party" design from Claude Design: a fixed card catalog of chapter-colored full-screen cards built from 8 layout types, chapter intro cards, a segmented progress bar, auto-advance with a duration per card from a fixed set and hold to pause, and a final summary card that can be shared or saved as an image in the Instagram story format and replayed. A card is skipped when the data doesn't support it.
- **Design reference**: the Claude Design export is in [`assets/`](assets/). Open [`assets/BGStats Wrapped.dc.html`](assets/BGStats%20Wrapped.dc.html) for the canvas: turn 3 ("layout system, one-of-a-kind screens, stress tests") is the reference, turn 2 ("full story") is superseded. The screens themselves are defined in `assets/WrappedKit.dc.html` (turn 3) and `assets/WrappedBlockStory.dc.html` (turn 2); `assets/support.js` is the design tool's runtime.
- **Out of scope**: accessibility beyond what native HTML elements provide (screen-reader announcements, labelled tap zones, keyboard focus handling); changing year or player without loading the file again; time-of-day stats (the app only stores dates, so times are placeholders or logging time) and complexity/weight stats (not in the export; would need the BGG API and a proxy).

## Capabilities

### New Capabilities
- `data-import`: Loading a BGStats export file locally, validating it, normalizing it (decoding collection history, resolving the optional export owner, excluding ignored plays), and selecting the year and the player to review.
- `play-stats`: Activity statistics derived from plays in the selected year.
- `social-stats`: Statistics about the people the user played with.
- `competition-stats`: Win, loss, streak and score statistics.
- `collection-stats`: Statistics about acquisitions, departures, spending and use of the collection.
- `gamer-profile`: Derived profile metrics and fun badges that combine several data points (personality, outlier badges).
- `wrapped-presentation`: The story-card user experience, including the summary card and English/German localization.

### Modified Capabilities
<!-- none: no existing specs -->

## Impact

- New codebase: Vite + React + TypeScript static app styled with Tailwind CSS, localized with react-intl, with self-hosted fonts (Bricolage Grotesque, Figtree), with Vitest for tests of the stats engine. No component, routing or state management libraries.
- No server, no accounts, no network calls with user data. The only external requests are game images loaded from the BoardGameGeek image CDN by URLs already in the export. Loading them reveals the user's IP address and which games' covers are shown to BGG's CDN; no other data is sent.
- A real export (`BGStatsExport.json`, gitignored) is only used for manual checks. It contains personal data: neither the file nor any name or value from it may appear in tests, specs, docs or mockups, which use made-up data.
