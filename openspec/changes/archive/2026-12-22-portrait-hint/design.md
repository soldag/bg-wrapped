# Design

## Context

See proposal.md for the motivation. What shapes the approach:

- `App` renders one of three views inside `IntlProvider`. Each view brings its own `PhoneFrame`; there is no shared layout around them.
- `PhoneFrame` switches to the desktop layout at a width of 40rem (640 px), which most phones exceed in landscape.
- `Story` derives `isPaused` from two independent flags, `isHoldPaused` and `isTogglePaused`. `isPaused` stops the progress bar's CSS animation, which is what times the cards, so a paused card keeps its remaining time.
- `useMediaQuery` already exists, with `usePrefersReducedMotion` as a named query on top of it. Each hook gets its own file, so `usePrefersReducedMotion` moves out of `useMediaQuery.ts`.

## Goals / Non-Goals

**Goals:**
- One definition of "phone in landscape", used by both the overlay and the pause.
- Views stay mounted under the overlay, so no state has to be saved or restored.

**Non-Goals:**
- Pausing anything beyond the card timer. A card's entrance animation finishes under the overlay, as it does with every other kind of pause.
- Blocking hardware keyboards. The views' arrow and space shortcuts still work under the overlay for a keyboard paired with a phone.

## Decisions

### Detect with one media query
`useIsPhoneLandscape()` in its own file under `src/hooks/` wraps `useMediaQuery("(orientation: landscape) and (pointer: coarse) and (max-height: 500px)")`.

- `max-height: 500px` separates phones (up to about 480 px high in landscape) from tablets (from about 740 px).
- `pointer: coarse` excludes low desktop windows.
- On-screen keyboards can flip `orientation` on Android, but the app has no text inputs.

Alternatives: user agent sniffing is unreliable; `screen.orientation` says nothing about the device's size; `screen.orientation.lock()` isn't supported on iOS and needs fullscreen elsewhere.

### Render the overlay once, in `App`
`App` calls the hook and renders a new `RotateOverlay` next to the active view, inside `IntlProvider`. This covers all views, including ones added later. Putting it into `PhoneFrame` would also reach every view, but the story's frame has a transform, which would confine a `fixed` overlay to the card.

`RotateOverlay` lives in `src/components/common/`, is `fixed inset-0` above everything else, and follows `LoadingOverlay`: ink background, paper text, display font, `role="status"`. It shows the Lucide `RotateCwSquare` icon (decorative) above the title and a one-line hint that only portrait mode is supported, and takes no props. The icon is static.

### Make the view below inert
The views are wrapped in a `<div className="contents" inert={isPhoneLandscape}>`. `inert` takes them out of touch, focus and screen readers; `contents` keeps the wrapper out of the layout, as `PhoneFrame` sizes itself against `#root`. `RotateOverlay` sits outside the wrapper.

A native modal `<dialog>` would do both, but Android's back gesture closes it.

### Pause as a third, derived flag
`Story` calls the same hook and adds it to the existing expression: `isPaused = isHoldPaused || isTogglePaused || isPhoneLandscape`. Nothing is written to the toggle state, so the previous state is back as soon as the query stops matching, and the icon flash, which only `togglePause` triggers, stays off.

Calling `pause()` on rotation, as is done for hidden tabs, would need a remembered state to undo it. Hidden tabs keep their behavior: a story whose tab was hidden stays paused, even if this happened under the overlay.

Calling the hook in both places avoids passing a prop through `StoryView`, at the cost of a second listener on the same query.

## Risks / Trade-offs

- [A phone reports a fine primary pointer, e.g. with a mouse connected] → no overlay; the app behaves as it does today.
- [The user can't rotate, e.g. because of a phone mount or orientation lock] → the app is blocked without a way out. Accepted, as cards aren't usable in landscape anyway.
- [Rotating during a press leaves the story held] → the surface captures the pointer, so release and cancel events still reach it. Checked on a real phone, since jsdom can't show it.
- [Text and covers are resized under the overlay] → `useFitText` and `useFittingScale` observe their elements and fit again after rotating back.
