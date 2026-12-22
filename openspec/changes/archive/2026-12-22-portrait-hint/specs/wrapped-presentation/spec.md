# Spec Delta

## ADDED Requirements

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
