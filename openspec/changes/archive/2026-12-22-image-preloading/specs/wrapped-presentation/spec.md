# Spec Delta

## ADDED Requirements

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

## MODIFIED Requirements

### Requirement: Loading screen
The same loading screen SHALL be used at two moments:
1. **Parsing**, after the user picks a file and before the year selection.
2. **Preparing the review**, after the user starts it on the selection screen: computing the review and loading its covers, as one continuous step.

At both moments it shows the same indeterminate animation, with a label for the step: "Counting your plays…" / "Partien werden gezählt …" while parsing, and "Crunching your year…" / "Dein Jahr wird ausgewertet …" while preparing the review.

At both moments, the loading screen SHALL only appear if the work takes longer than 150 ms, and once shown it SHALL stay for at least 600 ms, so it never flashes.

#### Scenario: Fast load
- **WHEN** parsing takes 80 ms
- **THEN** no loading screen is shown and the year selection appears directly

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
- **THEN** no loading screen is shown and the story opens directly
