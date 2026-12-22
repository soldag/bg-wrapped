# Tasks

## 1. Overlay

- [x] 1.1 Add `src/hooks/useIsPhoneLandscape.ts` with the query from design.md, and move `usePrefersReducedMotion` from `useMediaQuery.ts` to its own file. Verify with a test file per hook that it queries exactly its query and follows changes.
- [x] 1.2 Add `src/components/common/RotateOverlay.tsx` (icon, title and portrait hint, styled like `LoadingOverlay`), run `npm run i18n:extract` and add the German texts "Dreh dein Handy" and "BG Wrapped funktioniert nur im Hochformat." to `src/translations/de.json`. Verify with `npm run i18n:check` and a test that renders both texts in English and German.
- [x] 1.3 Render `RotateOverlay` in `App` while `useIsPhoneLandscape` is true, and wrap the views in the `contents` div that becomes `inert`. Verify with a new `test/components/App.test.tsx`: the overlay appears when the query starts matching and the start screen is inert, both are undone when it stops, and the overlay is there on first render when the query already matches.

## 2. Story pause

- [x] 2.1 Add `useIsPhoneLandscape` to `isPaused` in `Story`. Verify with tests in `Story.test.tsx`: a playing story pauses and then runs again on the same card, a paused story stays paused, a story opened in landscape starts paused, and no icon flashes.

## 3. Integration checks

- [x] 3.1 Run `npm run type-check`, `npm run lint`, `npm test` and `npm run build`. Verify that all pass.
- [x] 3.2 Check in the browser's device emulation, in English and German: the overlay covers the start screen, both selection steps, the loading screen, a story card and the summary at 844×390 px; there is none at 390×844 px, at 1024×768 px with touch, or in a 900×400 px desktop window; a card's progress continues where it stopped after rotating back.
- [x] 3.3 Check on a real phone: rotating while holding a card doesn't leave the story paused, and text sizes are right after rotating back.
