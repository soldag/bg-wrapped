# Proposal

## Why

The app is designed for a portrait column. A phone held in landscape is wide enough for the desktop layout but only about 400 px high, so cards are squeezed until they are cut off or unreadable, while the story keeps advancing.

## What Changes

- On phones held in landscape, a full-screen overlay asks the user to rotate their phone and says that the app only works in portrait mode. It covers every view: start screen, year and player selection, loading screen and story.
- The story is paused while the overlay is visible. Afterwards it is back in the state it was in before: a playing story plays on from where the card stopped, a paused one stays paused.
- The overlay disappears by itself once the phone is upright. It has no dismiss button.
- Tablets and desktop windows never show the overlay, whatever their orientation.
- **Out of scope**: a landscape layout for phones, and locking the screen orientation.

## Capabilities

### New Capabilities
<!-- none -->

### Modified Capabilities
- `wrapped-presentation`: adds requirements for the landscape overlay on phones and for pausing the story while it is visible. Existing requirements stay as they are.

## Impact

- **Code**: the app shell (`App`), the story's pause state (`Story`), the media query hooks, and one new shared component for the overlay.
- **Translations**: two new texts in English and German.
- **Dependencies**: none added.
