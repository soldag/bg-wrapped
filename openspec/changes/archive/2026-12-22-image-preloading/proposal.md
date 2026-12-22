# Proposal

## Why

Game covers only start loading when their card appears, so on a slow connection a card's entrance animation plays with an empty space and the cover pops in late, or after the card has already advanced. Loading all covers before the story starts makes every card complete from its first frame.

## What Changes

- After the user starts the review, the app loads every cover the review's cards can show, and only then opens the story.
- The existing loading screen covers this wait. Computing the review and loading its covers are one continuous step with the existing label "Crunching your year…" / "Dein Jahr wird ausgewertet …" and the existing timing rules (150 ms delay, 600 ms minimum).
- A cover that fails to load doesn't hold up the story; its card shows the cover placeholder as before.
- The wait for covers is limited to 10 seconds. After that the story starts, and covers still missing keep loading in the background.
- While the loading screen is shown over the selection screen, the selection screen ignores input. The wait can now last seconds, and the arrow keys would otherwise still leave the screen or start the review again.
- Covers are requested when the review starts, including those of cards the user never reaches. The privacy statement in the data-import spec is updated accordingly.

Out of scope: a progress indicator or a skip button on the loading screen, offline support, and smaller image versions.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `wrapped-presentation`: covers are loaded before the story starts, with a time limit; the loading screen's second moment includes loading covers and blocks input to the selection screen.
- `data-import`: the external requests reveal the covers of the whole review, not only of the cards shown.

## Impact

- Code: `App.tsx` (start flow), the card catalog (each card with covers names them), `CoverImage` (no lazy loading), `SelectionView` (no input while loading), and a small image preloading helper.
- Network: the same images from the same CDN, requested up front instead of card by card. A user who closes the story early downloads more than before.
- No new dependencies, no new UI texts.
