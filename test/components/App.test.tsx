import { act, fireEvent, render, screen } from "@testing-library/react";

import App from "@/components/App";

import {
  ME,
  createDuel,
  createRawExport,
  createRawGame,
} from "@test/helpers/fixtures";
import { mockPhoneOrientation } from "@test/helpers/phoneOrientation";
import { type StubImage, stubImages } from "@test/helpers/stubImage";

const originalMatchMedia = window.matchMedia;

describe("App", () => {
  afterEach(() => {
    window.matchMedia = originalMatchMedia;
  });

  it("covers the view with the rotate overlay in phone landscape", () => {
    const rotatePhone = mockPhoneOrientation();
    render(<App />);
    const main = screen.getByRole("main");
    expect(screen.queryByText("Rotate your phone")).not.toBeInTheDocument();

    rotatePhone(true);
    expect(screen.getByText("Rotate your phone")).toBeInTheDocument();
    expect(main.closest("[inert]")).toBeInTheDocument();

    rotatePhone(false);
    expect(screen.queryByText("Rotate your phone")).not.toBeInTheDocument();
    // The same element, so the view kept its state.
    expect(screen.getByRole("main")).toBe(main);
    expect(main.closest("[inert]")).not.toBeInTheDocument();
  });

  it("shows the rotate overlay right away when opened in landscape", () => {
    mockPhoneOrientation(true);
    render(<App />);
    expect(screen.getByText("Rotate your phone")).toBeInTheDocument();
  });
});

const LOADING_LABEL = "Crunching your year…";

const rawExport = createRawExport({
  games: [
    createRawGame(10, "Amberfield", {
      urlThumb: "https://cf.geekdo-images.com/thumb.png",
      urlImage: "https://cf.geekdo-images.com/image.png",
    }),
  ],
  // Enough wins in a row for a card with covers.
  plays: Array(5)
    .keys()
    .map((index) => createDuel(10, `2026-02-0${index + 1}`, ME, 2))
    .toArray(),
});

const advance = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms));

const queryStory = () => screen.queryByTestId("story-surface");

let images: StubImage[];

/** Loads the export and starts Hugo's review, up to the pending covers. */
async function startReview() {
  const file = new File([], "BGStatsExport.json");
  file.text = () => Promise.resolve(JSON.stringify(rawExport));
  const { container } = render(<App />);
  fireEvent.change(container.querySelector("input[type=file]")!, {
    target: { files: [file] },
  });
  await advance(1000);
  fireEvent.keyDown(window, { key: "ArrowRight" });
  fireEvent.keyDown(window, { key: "ArrowRight" });
  await advance(1000);
}

describe("starting the review", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    images = stubImages();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("shows the loading screen until the covers have settled", async () => {
    await startReview();
    expect(images.length).toBeGreaterThan(1);
    expect(screen.getByText(LOADING_LABEL)).toBeInTheDocument();
    expect(queryStory()).not.toBeInTheDocument();

    const [failing, ...loading] = images;
    failing.onerror?.();
    loading.forEach((image) => image.onload?.());
    await advance(0);
    expect(screen.queryByText(LOADING_LABEL)).not.toBeInTheDocument();
    expect(queryStory()).toBeInTheDocument();
  });

  it("opens the story over the loading screen", async () => {
    let update: (() => void) | undefined;
    const startViewTransition = vi.fn((callback: () => void) => {
      update = callback;
      return { ready: Promise.resolve() };
    });
    Object.assign(document, { startViewTransition });
    const animate = vi.fn();
    Object.assign(document.documentElement, { animate });

    try {
      await startReview();
      images.forEach((image) => image.onload?.());
      await advance(0);
      // The browser captures the old view before it runs the update.
      expect(startViewTransition).toHaveBeenCalledOnce();
      expect(screen.getByText(LOADING_LABEL)).toBeInTheDocument();
      expect(queryStory()).not.toBeInTheDocument();

      act(() => update?.());
      expect(screen.queryByText(LOADING_LABEL)).not.toBeInTheDocument();
      expect(queryStory()).toBeInTheDocument();
      expect(animate).toHaveBeenCalledExactlyOnceWith(
        expect.arrayContaining([
          { clipPath: expect.stringMatching(/^path\("M[^N]+Z"\)$/) },
        ]),
        expect.objectContaining({
          pseudoElement: "::view-transition-new(root)",
        }),
      );
    } finally {
      Reflect.deleteProperty(document.documentElement, "animate");
      Reflect.deleteProperty(document, "startViewTransition");
    }
  });

  it("starts the story after 10 seconds even if covers are missing", async () => {
    await startReview();
    await advance(8500);
    expect(queryStory()).not.toBeInTheDocument();
    await advance(1000);
    expect(queryStory()).toBeInTheDocument();
  });
});
