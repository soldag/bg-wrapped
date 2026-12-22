# Design

## Context

- `App.handleStart` computes the stats inside `withLoadingOverlay`, then switches to `StoryView`. `SelectionView` shows the `LoadingOverlay` while `isLoading` is set.
- `CoverImage` renders an `<img loading="lazy">` and picks the URL from the game and a `CoverVariant` (thumbnail or full image, each falling back to the other).
- Stats only hold game ids. Which covers a card shows, and in which variant, is decided in the card and layout components, so nothing outside rendering knows the list today.
- 19 cards show covers: 10 featured-game cards with the full image and 9 cards with thumbnails (rankings, lists, the win streak, In and out).
- BGG's image CDN sends no CORS headers but does send `cache-control: max-age=157680000,public` (checked on 2026-12-22 with a public cover, for the original and thumbnail sizes). An image loaded once is therefore served from the browser cache afterwards.

## Goals / Non-Goals

**Goals:**
- One list of covers per review, derived from the same card sequence the story shows.
- A test that fails when a card shows a cover it didn't declare.

**Non-Goals:**
- Guaranteeing that a cover is already decoded when its card appears. The download is the visible delay; decoding a cached image is short.
- Retrying failed covers beyond the request `CoverImage` makes anyway.

## Decisions

### Cards declare their covers in the catalog

`CardDescriptor` gets an optional `getCovers(stats)` that returns a `CoverVariant` and game ids. `buildCardSequence` puts the result on the `StoryCard` as an optional `covers`, so skipped and owner-only cards drop out by the existing rules. `StoryView/utils/images.ts` turns a card sequence into a deduplicated list of URLs in story order, so early cards load first.

Lists that a card shortens (Shelf of shame, Try before you buy) are shortened in `getCovers` with the same constant, exported from the card file.

Alternatives:
- *Render all cards off-screen and collect their `<img>` elements*: needs no declarations and can't drift, but mounts about 45 animated cards at once, and the layouts that measure themselves get wrong sizes in a detached element.
- *Render to a string with `react-dom/server`*: same benefit, but adds the server renderer to the bundle.
- *Preload the covers of all games in the stats*: requests many covers no card shows, and can't tell which variant is needed.

The cost of declaring is drift, which a test covers: it renders every card that has covers and checks that each `<img>` URL is in the preload list.

### One URL rule for preloading and rendering

The variant fallback moves out of `CoverImage` into `getCoverUrl(game, variant)` in `src/utils/cover.ts`, used by both. A preloaded URL that differs from the rendered one would be a wasted download.

### Preload with `Image` objects

`src/utils/preloadImages.ts` creates one `Image` per URL with `referrerPolicy = "no-referrer"` like `CoverImage`, resolves each on `load` or `error`, and races them all against the time limit. It never rejects, so `handleStart` needs no new error handling. Images still loading at the limit are not cancelled, so they finish in the background.

Alternatives: `fetch` fails without CORS headers. `<link rel="preload">` reports load and error too, but adds DOM elements and logs console warnings for images not used within a few seconds, which is normal here.

### Same loading step as computing

Preloading runs inside the existing `withLoadingOverlay` call, after `computeYearStatsAsync`. That gives one continuous loading screen with the existing timing and no new view state. The label stays, so there are no new translations.

### 10-second limit

Full-size originals can be several megabytes each, so on a poor mobile connection waiting for all of them could take minutes with no way out. 10 seconds is enough for a typical review on a normal connection and bounds the worst case. It is a constant next to the start flow. A skip button was rejected as extra UI for a rare case.

### No lazy loading in `CoverImage`

`loading="lazy"` is removed. It would delay an image until the browser has checked its position, even when it is in the cache.

### Selection screen ignores input while loading

The `keydown` handler returns early when `isLoading` is set, and `<main>` gets `inert`, which also covers the focused start button. `LoadingOverlay` is outside `<main>`, so it is still announced.

## Risks / Trade-offs

- [In and out shows only as many tiles as fit the measured height, which isn't known before rendering] → All its games' thumbnails are preloaded, including those behind "+N". Thumbnails are about 10 KB, the card comes late in the story order, and the time limit applies.
- [A new card shows covers without declaring them] → Its covers load when it appears, as today. The test compares rendered and declared covers for each card in its fixture; a new cover card has to be added there.
- [A cache that is disabled or evicted, e.g. in a private window with little storage] → The cover loads again when its card appears, as today.
- [More data used when the story is closed early] → Accepted; it follows from loading everything up front.
