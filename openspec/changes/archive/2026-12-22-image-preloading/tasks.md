# Tasks

## 1. Cover list

- [x] 1.1 Add `getCoverUrl(game, variant)` in `src/utils/cover.ts`, use it in `CoverImage`, and remove `loading="lazy"` there. Verify that the existing `CoverImage` tests pass, with an added test for the fallback in both directions (thumbnail missing, full image missing).
- [x] 1.2 Add the optional `getCovers` to `CardDescriptor` and `covers` to `StoryCard`, and declare the covers of the 10 full-image cards (P7, G3, G6, G7, G8, G11, S5b, K2, K7, K10) and the 9 thumbnail cards (G4, G5, C4, C8, C12, K1, K3, K5a, K6). Export the row limits of K3 and K6 from their card files and reuse them. Verify with a catalog test on made-up data that renders each of these cards and finds every `<img>` URL among the card's declared covers, and that no other card renders an `<img>`.
- [x] 1.3 Add `StoryView/utils/images.ts`, which returns the deduplicated cover URLs of a card sequence in story order. Verify with unit tests: a game in both variants gives two URLs, a repeated game gives one, games without images give none, and a co-player's review has no collection covers.

## 2. Preloading

- [x] 2.1 Add `src/utils/preloadImages.ts`: load the URLs with `Image` objects (`no-referrer`), settle on load or error, and resolve after the time limit at the latest. Verify with unit tests using a stubbed `Image` and fake timers: resolves after the last image, counts errors as finished, resolves at the limit, and resolves at once for an empty list.
- [x] 2.2 In `App.handleStart`, preload the review's covers after computing the stats, inside the same `withLoadingOverlay` call, with a 10-second limit constant. Verify with an `App` test using a stubbed `Image`: the loading screen stays while covers are pending, and the story opens once they settle.
- [x] 2.3 In `SelectionView`, ignore arrow keys and make `<main>` inert while `isLoading` is set. Verify with a component test that neither `onStart` nor `onBack` is called on arrow keys while loading, and that `<main>` is inert.

## 3. Integration check

- [x] 3.1 Run `npm run type-check`, `npm run lint`, `npm test`, `npm run build` and `npm run i18n:check`. Verify that all pass and that `src/translations/` is unchanged.
- [x] 3.2 Check in the browser with network throttling and an export with covers: the loading screen stays until the covers are loaded, no image requests go to the network while stepping through the story, and with image requests blocked the story opens with placeholders.
